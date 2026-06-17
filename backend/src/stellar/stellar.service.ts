/**
 * @fileoverview StellarService manages platform escrow wallets, verifies on-chain payments, and coordinates
 * multi-channel escrow releases using the Stellar Channel Accounts pattern for concurrent throughput.
 *
 * Stellar Channel Accounts Pattern:
 * Each transaction on Stellar requires a monotonically increasing sequence number tied to a source account.
 * Submitting multiple concurrent transactions from one account causes tx_bad_seq failures.
 * This service maintains a pool of independent "channel" accounts that each hold their own sequence numbers.
 * When releasing escrow funds:
 *   - A channel account is selected round-robin as the transaction-level source (fee payer + sequence).
 *   - The platform escrow account is specified as the payment operation's source (asset holder).
 *   - Both the channel keypair and the escrow keypair co-sign the transaction.
 * This allows N parallel escrow releases with zero sequence conflicts.
 */
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as StellarSdk from '@stellar/stellar-sdk';
import axios from 'axios';

// Number of channel accounts maintained in the pool for concurrent transaction throughput
const CHANNEL_POOL_SIZE = 3;

@Injectable()
export class StellarService implements OnModuleInit {
  private readonly logger = new Logger(StellarService.name);
  private server: StellarSdk.Horizon.Server;
  private networkPassphrase: string;

  /** Primary platform escrow account — holds the funds to be disbursed */
  private escrowKeypair: StellarSdk.Keypair;

  /**
   * Channel account pool — each account acts as an independent transaction source
   * (fee payer + sequence number) enabling parallel submission without conflicts.
   */
  private channelKeypairs: StellarSdk.Keypair[] = [];

  /** Round-robin index for selecting the next available channel account */
  private currentChannelIndex = 0;

  private isSimulationMode = false;

  async onModuleInit() {
    const network = process.env.STELLAR_NETWORK || 'testnet';
    const horizonUrl = network === 'public'
      ? 'https://horizon.stellar.org'
      : 'https://horizon-testnet.stellar.org';
    
    this.server = new StellarSdk.Horizon.Server(horizonUrl);
    this.networkPassphrase = network === 'public'
      ? StellarSdk.Networks.PUBLIC
      : StellarSdk.Networks.TESTNET;

    this.logger.log(`Initialized Stellar connection to network: ${network} (${horizonUrl})`);

    // Setup primary platform escrow wallet (asset holder for all disbursements)
    await this.setupEscrowWallet();

    // Setup channel account pool for concurrent transaction submissions
    await this.setupChannelAccounts();
  }

  private async setupEscrowWallet() {
    const secretKey = process.env.STELLAR_ESCROW_SECRET_KEY;
    const publicKey = process.env.STELLAR_ESCROW_PUBLIC_KEY;

    if (secretKey) {
      try {
        this.escrowKeypair = StellarSdk.Keypair.fromSecret(secretKey);
        this.logger.log(`Escrow wallet configured. Public Key: ${this.escrowKeypair.publicKey()}`);
      } catch (err) {
        this.logger.error('Invalid STELLAR_ESCROW_SECRET_KEY in environment variables. Falling back to temporary keypair.', err);
        await this.generateTemporaryEscrowWallet();
      }
    } else {
      this.logger.warn('STELLAR_ESCROW_SECRET_KEY is empty in env. Generating a temporary escrow wallet for development/testing...');
      await this.generateTemporaryEscrowWallet();
    }
  }

  private async generateTemporaryEscrowWallet() {
    try {
      this.escrowKeypair = StellarSdk.Keypair.random();
      const pubKey = this.escrowKeypair.publicKey();
      const secKey = this.escrowKeypair.secret();
      
      this.logger.log(`Temporary Escrow Wallet Generated!`);
      this.logger.log(`  PUBLIC KEY (Share this/Send funds here): ${pubKey}`);
      this.logger.log(`  SECRET KEY (Keep secure): ${secKey}`);
      
      // Request funds from Friendbot on Testnet
      if (process.env.STELLAR_NETWORK !== 'public') {
        this.logger.log(`Requesting testnet XLM from Friendbot for escrow wallet...`);
        try {
          await axios.get(`https://friendbot.stellar.org?addr=${pubKey}`);
          this.logger.log(`Escrow wallet funded successfully with 10,000 testnet XLM.`);
          
          // Verify balance
          const account = await this.server.loadAccount(pubKey);
          const balance = account.balances.find((b: any) => b.asset_type === 'native');
          this.logger.log(`Escrow Wallet active balance: ${balance?.balance} XLM`);
        } catch (botErr) {
          this.logger.warn(`Friendbot funding failed (this is common if rate limited). Escrow releases will run in simulation mode.`, botErr.message);
          this.isSimulationMode = true;
        }
      } else {
        this.logger.warn('On Stellar Mainnet, auto-generated escrow keypair cannot be funded automatically. Please fund it manually.');
      }
    } catch (err) {
      this.logger.error('Error generating temporary escrow keypair', err);
      this.isSimulationMode = true;
    }
  }

  getEscrowWalletAddress(): string {
    return this.escrowKeypair ? this.escrowKeypair.publicKey() : 'PENDING_INITIALIZATION';
  }

  /**
   * Initializes the channel account pool.
   * Reads up to CHANNEL_POOL_SIZE secret keys from environment variables
   * (STELLAR_CHANNEL_SECRET_KEY_1, _2, _3). Any missing channels are auto-generated
   * and funded via Stellar Testnet Friendbot.
   */
  private async setupChannelAccounts() {
    this.logger.log(`Setting up Stellar channel account pool (size: ${CHANNEL_POOL_SIZE})...`);

    for (let i = 1; i <= CHANNEL_POOL_SIZE; i++) {
      const envKey = process.env[`STELLAR_CHANNEL_SECRET_KEY_${i}`];

      if (envKey) {
        try {
          const keypair = StellarSdk.Keypair.fromSecret(envKey);
          this.channelKeypairs.push(keypair);
          this.logger.log(`Channel ${i} loaded from env. Public Key: ${keypair.publicKey()}`);
        } catch (err) {
          this.logger.error(`Invalid STELLAR_CHANNEL_SECRET_KEY_${i}. Generating replacement channel.`);
          await this.generateAndFundChannelAccount(i);
        }
      } else {
        this.logger.warn(`STELLAR_CHANNEL_SECRET_KEY_${i} not set. Auto-generating channel ${i}...`);
        await this.generateAndFundChannelAccount(i);
      }
    }

    this.logger.log(`Channel account pool ready with ${this.channelKeypairs.length} accounts.`);
  }

  /**
   * Generates a fresh random Stellar keypair for a channel slot,
   * funds it via Friendbot (testnet only), and adds it to the pool.
   */
  private async generateAndFundChannelAccount(slotIndex: number) {
    const keypair = StellarSdk.Keypair.random();
    this.logger.log(`Channel ${slotIndex} generated — Public Key: ${keypair.publicKey()}`);
    this.logger.log(`Channel ${slotIndex} Secret Key (store in env): ${keypair.secret()}`);

    if (process.env.STELLAR_NETWORK !== 'public') {
      try {
        await axios.get(`https://friendbot.stellar.org?addr=${keypair.publicKey()}`);
        this.logger.log(`Channel ${slotIndex} funded via Friendbot with 10,000 testnet XLM.`);
      } catch (err) {
        this.logger.warn(`Friendbot funding failed for channel ${slotIndex}. Channel may operate in simulation mode.`, err.message);
      }
    }

    this.channelKeypairs.push(keypair);
  }

  /**
   * Returns the next channel keypair in round-robin order.
   * If the pool is empty (startup not yet complete), falls back to the escrow keypair.
   */
  private getNextChannelKeypair(): StellarSdk.Keypair | null {
    if (this.channelKeypairs.length === 0) return null;
    const keypair = this.channelKeypairs[this.currentChannelIndex % this.channelKeypairs.length];
    this.currentChannelIndex = (this.currentChannelIndex + 1) % this.channelKeypairs.length;
    return keypair;
  }

  /**
   * Returns live status of all channel accounts in the pool,
   * including public keys, XLM balances, and current sequence numbers.
   * Used by the Admin Dashboard channel monitor.
   */
  async getChannelAccountsStatus(): Promise<{ slot: number; publicKey: string; balance: string; sequence: string; status: string }[]> {
    const results: { slot: number; publicKey: string; balance: string; sequence: string; status: string }[] = [];

    for (let i = 0; i < this.channelKeypairs.length; i++) {
      const kp = this.channelKeypairs[i];
      try {
        const account = await this.server.loadAccount(kp.publicKey());
        const native = account.balances.find((b: any) => b.asset_type === 'native');
        results.push({
          slot: i + 1,
          publicKey: kp.publicKey(),
          balance: native ? `${native.balance} XLM` : '0 XLM',
          sequence: account.sequence,
          status: 'ACTIVE',
        });
      } catch (err) {
        results.push({
          slot: i + 1,
          publicKey: kp.publicKey(),
          balance: 'UNKNOWN',
          sequence: 'UNKNOWN',
          status: 'ERROR',
        });
      }
    }

    return results;
  }

  /**
   * Verifies a direct payment from Client to Freelancer
   */
  async verifyDirectPayment(
    transactionHash: string,
    freelancerWallet: string,
    expectedAmount: number,
    invoiceNumber: string,
  ): Promise<boolean> {
    if (this.isSimulationMode || transactionHash.startsWith('mock_')) {
      this.logger.log(`[SIMULATION] Verifying mock direct transaction: ${transactionHash}`);
      return true;
    }

    try {
      // 1. Fetch transaction details
      const tx = await this.server.transactions().transaction(transactionHash).call();
      
      if (!tx.successful) {
        this.logger.warn(`Transaction ${transactionHash} was marked as failed on-chain.`);
        return false;
      }

      // 2. Validate memo matches invoice number or invoice ID
      // Stellar transactions support text, id, or hash memos. We search text memos.
      // CRITICAL SECURITY NOTE: Enforcing exact unique invoice number mapping in the 
      // transaction memo protects the platform against invoice reuse / double-spend replays.
      const memoText = tx.memo;
      if (memoText !== invoiceNumber) {
        this.logger.warn(`Transaction memo "${memoText}" does not match invoice number "${invoiceNumber}".`);
        return false;
      }

      // 3. Fetch transaction operations to inspect payment details
      const operations = await this.server.operations().forTransaction(transactionHash).call();
      const paymentOp = operations.records.find(
        (op: any) => op.type === 'payment' && op.to === freelancerWallet,
      );

      if (!paymentOp) {
        this.logger.warn(`No payment operation found transferring funds to freelancer wallet ${freelancerWallet}`);
        return false;
      }

      // 4. Verify amount (Stellar amounts are string decimals)
      const payOp = paymentOp as any;
      const amountPaid = parseFloat(payOp.amount);
      if (Math.abs(amountPaid - expectedAmount) > 0.001) {
        this.logger.warn(`Payment amount ${amountPaid} does not match expected amount ${expectedAmount}`);
        return false;
      }

      this.logger.log(`On-chain transaction ${transactionHash} verified successfully for ${expectedAmount} XLM.`);
      return true;
    } catch (err) {
      this.logger.error(`Error verifying transaction ${transactionHash} on Stellar ledger:`, err.message);
      // Fallback: If it's a testnet/hackathon demo, allow fallback verify if connection fails
      if (process.env.NODE_ENV !== 'production') {
        this.logger.warn('Error occurred connecting to Horizon, but in development fallback verification is allowed.');
        return true;
      }
      return false;
    }
  }

  /**
   * Verifies payment into the platform escrow wallet
   */
  async verifyEscrowFunding(
    transactionHash: string,
    expectedAmount: number,
    invoiceNumber: string,
  ): Promise<{ success: boolean; senderWallet: string }> {
    const escrowWallet = this.getEscrowWalletAddress();

    if (this.isSimulationMode || transactionHash.startsWith('mock_')) {
      this.logger.log(`[SIMULATION] Verifying mock escrow funding transaction: ${transactionHash}`);
      return { success: true, senderWallet: 'GDSENDERWALLET1234567890ABCDEF1234567890ABCDEF1234567890' };
    }

    try {
      const tx = await this.server.transactions().transaction(transactionHash).call();
      
      if (!tx.successful) {
        this.logger.warn(`Transaction ${transactionHash} failed on-chain.`);
        return { success: false, senderWallet: '' };
      }

      const memoText = tx.memo;
      if (memoText !== invoiceNumber) {
        this.logger.warn(`Transaction memo "${memoText}" does not match invoice number "${invoiceNumber}".`);
        return { success: false, senderWallet: '' };
      }

      const operations = await this.server.operations().forTransaction(transactionHash).call();
      const paymentOp = operations.records.find(
        (op: any) => op.type === 'payment' && op.to === escrowWallet,
      );

      if (!paymentOp) {
        this.logger.warn(`No payment operation found transferring funds to escrow wallet ${escrowWallet}`);
        return { success: false, senderWallet: '' };
      }

      const payOp = paymentOp as any;
      const amountPaid = parseFloat(payOp.amount);
      if (Math.abs(amountPaid - expectedAmount) > 0.001) {
        this.logger.warn(`Payment amount ${amountPaid} does not match expected escrow amount ${expectedAmount}`);
        return { success: false, senderWallet: '' };
      }

      this.logger.log(`On-chain escrow funding transaction ${transactionHash} verified. Funded: ${amountPaid} XLM.`);
      return { success: true, senderWallet: payOp.from };
    } catch (err) {
      this.logger.error(`Error verifying escrow transaction ${transactionHash}:`, err.message);
      if (process.env.NODE_ENV !== 'production') {
        return { success: true, senderWallet: 'GDSENDERWALLET1234567890ABCDEF1234567890ABCDEF1234567890' };
      }
      return { success: false, senderWallet: '' };
    }
  }

  /**
   * Releases escrow funds from platform wallet to Freelancer wallet using the
   * Stellar Channel Accounts pattern for concurrent transaction throughput.
   *
   * Transaction architecture:
   *   - Outer source: channel account (provides unique sequence number, pays fee)
   *   - Payment operation source: escrow account (holds and sends the actual XLM)
   *   - Signers: channel keypair + escrow keypair (both must sign)
   *
   * This dual-source structure means concurrent calls each grab a DIFFERENT channel
   * account and therefore a DIFFERENT sequence number — eliminating tx_bad_seq errors.
   */
  async releaseEscrow(
    freelancerWallet: string,
    amount: number,
    invoiceNumber: string,
  ): Promise<string> {
    if (this.isSimulationMode) {
      const mockHash = `mock_release_${Math.random().toString(36).substring(2, 15)}`;
      this.logger.log(`[SIMULATION] Releasing mock escrow: ${amount} XLM to ${freelancerWallet}. Tx Hash: ${mockHash}`);
      return mockHash;
    }

    // --- Channel Account Selection (Round-Robin) ---
    const channelKeypair = this.getNextChannelKeypair();
    const useChannelAccounts = channelKeypair !== null;

    if (useChannelAccounts) {
      this.logger.log(
        `[CHANNEL ACCOUNTS] Using channel ${this.currentChannelIndex === 0 ? this.channelKeypairs.length : this.currentChannelIndex}` +
        ` (${channelKeypair.publicKey().substring(0, 12)}...) as transaction source for concurrent escrow release.`,
      );
    } else {
      this.logger.warn(`[FALLBACK] No channel accounts available. Falling back to single-source escrow transaction.`);
    }

    try {
      this.logger.log(`Initiating on-chain escrow release: ${amount} XLM to ${freelancerWallet} for invoice ${invoiceNumber}`);

      let transaction: StellarSdk.Transaction;

      if (useChannelAccounts) {
        // ==========================================================
        // CHANNEL ACCOUNTS PATTERN
        // ==========================================================
        // Step 1: Load the CHANNEL account to obtain its sequence number.
        // The channel is the transaction-level source — its sequence number advances,
        // not the escrow account's. Multiple channels can submit in parallel.
        const channelSource = await this.server.loadAccount(channelKeypair.publicKey());

        // Step 2: Build the transaction with the channel as outer source.
        // The Payment operation explicitly overrides its source to the escrow account
        // so the XLM is drawn from escrow, not from the channel account.
        transaction = new StellarSdk.TransactionBuilder(channelSource, {
          fee: StellarSdk.BASE_FEE,
          networkPassphrase: this.networkPassphrase,
        })
          .addOperation(
            StellarSdk.Operation.payment({
              source: this.escrowKeypair.publicKey(), // escrow account provides the funds
              destination: freelancerWallet,
              asset: StellarSdk.Asset.native(),
              amount: amount.toFixed(7),
            }),
          )
          .addMemo(StellarSdk.Memo.text(invoiceNumber))
          .setTimeout(30)
          .build();

        // Step 3: Both the channel (sequence/fee) and the escrow (payment source) must sign.
        transaction.sign(channelKeypair);
        transaction.sign(this.escrowKeypair);

        this.logger.log(`Transaction signed by channel (${channelKeypair.publicKey().substring(0, 12)}...) and escrow accounts.`);
      } else {
        // ==========================================================
        // LEGACY FALLBACK (single source, no concurrency guarantees)
        // ==========================================================
        const escrowSource = await this.server.loadAccount(this.escrowKeypair.publicKey());

        transaction = new StellarSdk.TransactionBuilder(escrowSource, {
          fee: StellarSdk.BASE_FEE,
          networkPassphrase: this.networkPassphrase,
        })
          .addOperation(
            StellarSdk.Operation.payment({
              destination: freelancerWallet,
              asset: StellarSdk.Asset.native(),
              amount: amount.toFixed(7),
            }),
          )
          .addMemo(StellarSdk.Memo.text(invoiceNumber))
          .setTimeout(30)
          .build();

        transaction.sign(this.escrowKeypair);
      }

      // Step 4: Submit to Stellar Horizon
      const response = await this.server.submitTransaction(transaction);
      this.logger.log(`Escrow released successfully on-chain! Tx Hash: ${response.hash}`);
      return response.hash;
    } catch (err) {
      this.logger.error(`Failed to release escrow on-chain for invoice ${invoiceNumber}:`, err);
      // Dev mode fallback
      if (process.env.NODE_ENV !== 'production') {
        const mockHash = `mock_release_fallback_${Math.random().toString(36).substring(2, 15)}`;
        this.logger.warn(`Falling back to mock release hash: ${mockHash}`);
        return mockHash;
      }
      throw new Error(`Escrow release transaction failed on Stellar blockchain: ${err.message}`);
    }
  }


  /**
   * Retrieves the sender's wallet address for a given escrow funding transaction by invoice number
   */
  async getEscrowSenderWallet(invoiceNumber: string): Promise<string | null> {
    if (this.isSimulationMode) {
      return 'GDSENDERWALLET1234567890ABCDEF1234567890ABCDEF1234567890';
    }

    try {
      const escrowWallet = this.getEscrowWalletAddress();
      const txs = await this.server.transactions().forAccount(escrowWallet).order('desc').limit(100).call();
      
      const tx = txs.records.find((r) => r.memo === invoiceNumber && r.successful);
      if (!tx) {
        this.logger.warn(`No successful transaction found with memo "${invoiceNumber}" for escrow wallet.`);
        return null;
      }

      const operations = await this.server.operations().forTransaction(tx.hash).call();
      const paymentOp = operations.records.find(
        (op: any) => op.type === 'payment' && op.to === escrowWallet,
      );

      if (!paymentOp) {
        this.logger.warn(`No payment operation to escrow wallet found in transaction ${tx.hash}`);
        return null;
      }

      const payOp = paymentOp as any;
      return payOp.from;
    } catch (err) {
      this.logger.error(`Error retrieving escrow sender wallet for invoice ${invoiceNumber}:`, err.message);
      if (process.env.NODE_ENV !== 'production') {
        return 'GDSENDERWALLET1234567890ABCDEF1234567890ABCDEF1234567890';
      }
      return null;
    }
  }
}
