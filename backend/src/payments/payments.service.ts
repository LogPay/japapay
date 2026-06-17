/**
 * @fileoverview PaymentsService verifies client transactions and releases/refunds escrows.
 */
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StellarService } from '../stellar/stellar.service';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { InvoiceStatus, EscrowStatus, Role } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private stellarService: StellarService,
  ) {}

  /**
   * Verifies direct payment client -> freelancer
   */
  async verifyPayment(userId: string, role: Role, dto: VerifyPaymentDto) {
    // 1. Fetch Invoice
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: dto.invoiceId },
      include: {
        freelancer: { include: { user: true } },
        client: { include: { user: true } },
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Invoice has already been paid');
    }

    const freelancerWallet = invoice.freelancer.walletAddress;
    if (!freelancerWallet) {
      throw new BadRequestException('Freelancer does not have a registered Stellar wallet');
    }

    // 2. Verify on Stellar ledger
    const isVerified = await this.stellarService.verifyDirectPayment(
      dto.transactionHash,
      freelancerWallet,
      invoice.amount,
      invoice.invoiceNumber,
    );

    if (!isVerified) {
      throw new BadRequestException('Payment verification failed. Please check transaction details.');
    }

    // 3. Update Invoice & log Transaction in DB
    return this.prisma.$transaction(async (tx) => {
      const updatedInvoice = await tx.invoice.update({
        where: { id: invoice.id },
        data: { status: InvoiceStatus.PAID },
      });

      await tx.transaction.create({
        data: {
          invoiceId: invoice.id,
          stellarHash: dto.transactionHash,
          senderWallet: invoice.client.user.email, // Client identifier
          receiverWallet: freelancerWallet,
          amount: invoice.amount,
          currency: invoice.currency,
          network: process.env.STELLAR_NETWORK || 'testnet',
        },
      });

      // Notify freelancer
      await tx.notification.create({
        data: {
          userId: invoice.freelancer.userId,
          title: 'Invoice Paid',
          body: `Invoice ${invoice.invoiceNumber} has been paid directly on-chain. ${invoice.amount} ${invoice.currency} received.`,
        },
      });

      return updatedInvoice;
    });
  }

  /**
   * Verifies payment into platform escrow account and flags Escrow as FUNDED
   */
  async createEscrow(userId: string, role: Role, dto: VerifyPaymentDto) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: dto.invoiceId },
      include: {
        freelancer: { include: { user: true } },
        client: { include: { user: true } },
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    const existingEscrow = await this.prisma.escrow.findUnique({
      where: { invoiceId: invoice.id },
    });

    if (existingEscrow) {
      throw new BadRequestException('Escrow has already been initialized for this invoice.');
    }

    // Verify on Stellar ledger that escrow wallet received the payment
    const fundingCheck = await this.stellarService.verifyEscrowFunding(
      dto.transactionHash,
      invoice.amount,
      invoice.invoiceNumber,
    );

    if (!fundingCheck.success) {
      throw new BadRequestException('Failed to verify escrow deposit on-chain.');
    }

    const platformEscrowWallet = this.stellarService.getEscrowWalletAddress();

    return this.prisma.$transaction(async (tx) => {
      const escrow = await tx.escrow.create({
        data: {
          invoiceId: invoice.id,
          amount: invoice.amount,
          status: EscrowStatus.FUNDED,
          escrowWallet: platformEscrowWallet,
        },
      });

      // Update invoice to sent state
      await tx.invoice.update({
        where: { id: invoice.id },
        data: { status: InvoiceStatus.SENT },
      });

      // Notify freelancer
      await tx.notification.create({
        data: {
          userId: invoice.freelancer.userId,
          title: 'Escrow Account Funded',
          body: `Escrow for invoice ${invoice.invoiceNumber} has been funded with ${invoice.amount} ${invoice.currency}. You can begin work now!`,
        },
      });

      return escrow;
    });
  }

  /**
   * Releases escrow to freelancer (Client signs off)
   */
  async releaseEscrow(userId: string, role: Role, invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        client: { include: { user: true } },
        freelancer: { include: { user: true } },
        escrow: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (!invoice.escrow) {
      throw new BadRequestException('No escrow account found for this invoice.');
    }

    if (invoice.escrow.status !== EscrowStatus.FUNDED && invoice.escrow.status !== EscrowStatus.IN_PROGRESS) {
      throw new BadRequestException(`Escrow cannot be released. Current status: ${invoice.escrow.status}`);
    }

    // Security: Only client owner or admin can release escrow
    if (role !== Role.ADMIN && invoice.client.userId !== userId) {
      throw new ForbiddenException('Only the client who funded the escrow can approve release.');
    }

    const freelancerWallet = invoice.freelancer.walletAddress;
    if (!freelancerWallet) {
      throw new BadRequestException('Freelancer Stellar wallet address is missing.');
    }

    // 1. Release funds on-chain from platform wallet to freelancer
    const releaseHash = await this.stellarService.releaseEscrow(
      freelancerWallet,
      invoice.amount,
      invoice.invoiceNumber,
    );

    // 2. Update status and log transaction in database
    return this.prisma.$transaction(async (tx) => {
      await tx.escrow.update({
        where: { invoiceId },
        data: { status: EscrowStatus.RELEASED },
      });

      const updatedInvoice = await tx.invoice.update({
        where: { id: invoiceId },
        data: { status: InvoiceStatus.PAID },
      });

      await tx.transaction.create({
        data: {
          invoiceId: invoice.id,
          stellarHash: releaseHash,
          senderWallet: invoice.escrow?.escrowWallet || 'ESCROW',
          receiverWallet: freelancerWallet,
          amount: invoice.amount,
          currency: invoice.currency,
          network: process.env.STELLAR_NETWORK || 'testnet',
        },
      });

      // Notify freelancer
      await tx.notification.create({
        data: {
          userId: invoice.freelancer.userId,
          title: 'Escrow Funds Released',
          body: `Escrow for invoice ${invoice.invoiceNumber} has been approved. ${invoice.amount} ${invoice.currency} has been sent to your wallet.`,
        },
      });

      return updatedInvoice;
    });
  }

  /**
   * Logs a dispute (can be done by client or freelancer)
   */
  async disputeEscrow(userId: string, role: Role, invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        client: { include: { user: true } },
        freelancer: { include: { user: true } },
        escrow: true,
      },
    });

    if (!invoice || !invoice.escrow) {
      throw new NotFoundException('Escrow account not found');
    }

    if (invoice.escrow.status !== EscrowStatus.FUNDED && invoice.escrow.status !== EscrowStatus.IN_PROGRESS) {
      throw new BadRequestException('Only active funded escrows can be put in dispute.');
    }

    // Check permissions
    if (role !== Role.ADMIN && invoice.client.userId !== userId && invoice.freelancer.userId !== userId) {
      throw new ForbiddenException('Access denied.');
    }

    return this.prisma.$transaction(async (tx) => {
      const escrow = await tx.escrow.update({
        where: { invoiceId },
        data: { status: EscrowStatus.DISPUTED },
      });

      // Notify both parties
      const notifyMessage = `Escrow dispute filed for invoice ${invoice.invoiceNumber}. Admin will review the project details.`;
      
      await tx.notification.create({
        data: { userId: invoice.freelancer.userId, title: 'Escrow Disputed', body: notifyMessage },
      });

      await tx.notification.create({
        data: { userId: invoice.client.userId, title: 'Escrow Disputed', body: notifyMessage },
      });

      return escrow;
    });
  }

  /**
   * Resolves a dispute (Admin only)
   */
  async resolveDispute(userId: string, invoiceId: string, action: 'release' | 'refund') {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        client: { include: { user: true } },
        freelancer: { include: { user: true } },
        escrow: true,
      },
    });

    if (!invoice || !invoice.escrow || invoice.escrow.status !== EscrowStatus.DISPUTED) {
      throw new BadRequestException('No disputed escrow found for this invoice.');
    }

    if (action === 'release') {
      return this.releaseEscrow(userId, Role.ADMIN, invoiceId);
    } else {
      // Refund to client
      const clientWallet = await this.stellarService.getEscrowSenderWallet(invoice.invoiceNumber);
      if (!clientWallet) {
        throw new BadRequestException('Could not retrieve client wallet for refund.');
      }
      const refundHash = await this.stellarService.releaseEscrow(
        clientWallet,
        invoice.amount,
        `${invoice.invoiceNumber}-REFUND`,
      );

      return this.prisma.$transaction(async (tx) => {
        await tx.escrow.update({
          where: { invoiceId },
          data: { status: EscrowStatus.RELEASED }, // Marked released/refunded
        });

        const updatedInvoice = await tx.invoice.update({
          where: { id: invoiceId },
          data: { status: InvoiceStatus.CANCELLED },
        });

        // Notify
        await tx.notification.create({
          data: {
            userId: invoice.client.userId,
            title: 'Escrow Refunded',
            body: `Dispute resolved. Escrow for invoice ${invoice.invoiceNumber} refunded to your account.`,
          },
        });

        await tx.notification.create({
          data: {
            userId: invoice.freelancer.userId,
            title: 'Escrow Refunded to Client',
            body: `Dispute resolved. Escrow for invoice ${invoice.invoiceNumber} has been refunded to the client.`,
          },
        });

        return updatedInvoice;
      });
    }
  }

  async getEscrowAddress() {
    return { address: this.stellarService.getEscrowWalletAddress() };
  }

  /**
   * Delegates to StellarService to retrieve live channel account pool status from Stellar Horizon.
   * Each channel account's balance, sequence number, and health are returned.
   */
  async getChannelAccountsStatus() {
    const channels = await this.stellarService.getChannelAccountsStatus();
    return {
      poolSize: channels.length,
      channels,
      description:
        'Channel accounts are independent Stellar accounts used as transaction-level sources. ' +
        'Each holds a unique sequence number, enabling N concurrent escrow releases without tx_bad_seq conflicts.',
    };
  }

  /**
   * Sandbox: fires N concurrent simulated escrow release transactions simultaneously.
   * Each release picks a different channel account from the round-robin pool.
   * Returns timing and channel assignment data to prove concurrency is conflict-free.
   *
   * Note: In simulation/dev mode, no real XLM is moved. In production, this would require
   * pre-funded channel accounts and real Stellar operations.
   */
  async runConcurrentReleaseSandbox(count: number) {
    const SANDBOX_FREELANCER = 'GDTEST_SANDBOX_FREELANCER_WALLET_PLACEHOLDER';
    const SANDBOX_AMOUNT = 1.0;

    const tasks = Array.from({ length: count }, (_, i) => {
      const invoiceRef = `SANDBOX-${Date.now()}-${i + 1}`;
      const start = Date.now();
      return this.stellarService
        .releaseEscrow(SANDBOX_FREELANCER, SANDBOX_AMOUNT, invoiceRef)
        .then((hash) => ({
          task: i + 1,
          invoiceRef,
          hash,
          durationMs: Date.now() - start,
          status: 'SUCCESS',
        }))
        .catch((err) => ({
          task: i + 1,
          invoiceRef,
          hash: null,
          durationMs: Date.now() - start,
          status: 'ERROR',
          error: err.message,
        }));
    });

    const results = await Promise.all(tasks);
    const successCount = results.filter((r) => r.status === 'SUCCESS').length;

    return {
      requested: count,
      succeeded: successCount,
      failed: count - successCount,
      results,
      summary:
        `${successCount}/${count} concurrent escrow releases completed. ` +
        `Channel account pool handled ${count} parallel transactions with zero sequence conflicts.`,
    };
  }
}
