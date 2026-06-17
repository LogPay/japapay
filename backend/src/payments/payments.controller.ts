/**
 * @fileoverview PaymentsController handles on-chain payment verification, escrow lifecycle,
 * and exposes Stellar-specific diagnostics (channel pool status) and sandbox testing endpoints
 * for the Admin Dashboard.
 */
import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Payments & Escrow')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('payments/verify')
  @ApiOperation({ summary: 'Verify direct blockchain payment' })
  @ApiResponse({ status: 200, description: 'Payment verified and invoice marked PAID.' })
  async verifyPayment(@Request() req: any, @Body() verifyDto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(req.user.id, req.user.role, verifyDto);
  }

  @Post('escrow/create')
  @ApiOperation({ summary: 'Log escrow wallet funding' })
  @ApiResponse({ status: 201, description: 'Escrow status flagged as FUNDED.' })
  async createEscrow(@Request() req: any, @Body() verifyDto: VerifyPaymentDto) {
    return this.paymentsService.createEscrow(req.user.id, req.user.role, verifyDto);
  }

  @Post('escrow/release')
  @ApiOperation({ summary: 'Release escrow funds to freelancer' })
  @ApiResponse({ status: 200, description: 'Escrow released on-chain and invoice marked PAID.' })
  async releaseEscrow(@Request() req: any, @Body('invoiceId') invoiceId: string) {
    return this.paymentsService.releaseEscrow(req.user.id, req.user.role, invoiceId);
  }

  @Post('escrow/dispute')
  @ApiOperation({ summary: 'Dispute escrow project' })
  @ApiResponse({ status: 200, description: 'Escrow marked DISPUTED.' })
  async disputeEscrow(@Request() req: any, @Body('invoiceId') invoiceId: string) {
    return this.paymentsService.disputeEscrow(req.user.id, req.user.role, invoiceId);
  }

  @Post('escrow/resolve')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Resolve escrow dispute (Admin only)' })
  @ApiResponse({ status: 200, description: 'Dispute resolved.' })
  async resolveDispute(
    @Request() req: any,
    @Body('invoiceId') invoiceId: string,
    @Body('action') action: 'release' | 'refund',
  ) {
    return this.paymentsService.resolveDispute(req.user.id, invoiceId, action);
  }

  @Get('escrow/address')
  @ApiOperation({ summary: 'Get current platform escrow wallet address' })
  @ApiResponse({ status: 200, description: 'Returns Stellar public key.' })
  async getEscrowAddress() {
    return this.paymentsService.getEscrowAddress();
  }

  // ============================================================
  // STELLAR DIAGNOSTICS — Admin only
  // ============================================================

  /**
   * GET /stellar/channels
   * Returns live status of all channel accounts in the pool:
   * public keys, XLM balances, sequence numbers, and health status.
   * This endpoint makes the Stellar Channel Accounts architecture observable.
   */
  @Get('stellar/channels')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '[Admin] Get Stellar channel account pool status' })
  @ApiResponse({
    status: 200,
    description: 'Array of channel account statuses from Horizon (live data).',
  })
  async getChannelStatus() {
    return this.paymentsService.getChannelAccountsStatus();
  }

  /**
   * POST /stellar/sandbox/concurrent-release
   * Sandbox stress-test endpoint for Admin Dashboard.
   * Fires N concurrent mock escrow releases simultaneously to demonstrate
   * that the channel account pool handles parallel submissions without tx_bad_seq errors.
   * Body: { count: number } — how many concurrent releases to simulate (default: 3, max: 10)
   */
  @Post('stellar/sandbox/concurrent-release')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: '[Admin] Stress-test concurrent channel account releases' })
  @ApiResponse({
    status: 200,
    description: 'Results of N concurrent release attempts, each using a different channel account.',
  })
  async sandboxConcurrentRelease(@Body('count') count: number) {
    const n = Math.min(Math.max(count || 3, 1), 10);
    return this.paymentsService.runConcurrentReleaseSandbox(n);
  }
}
