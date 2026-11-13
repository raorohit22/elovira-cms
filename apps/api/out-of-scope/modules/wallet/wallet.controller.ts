/**
 * @fileoverview REST API Controller for Digital Wallets Module (Wave 3.3)
 * @module modules/wallet/wallet.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CreateWalletDto } from './dtos/create-wallet.dto';
import { TransactWalletDto } from './dtos/transact-wallet.dto';
import { RequestPayoutDto } from './dtos/request-payout.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/wallets')
@UseGuards(RbacGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post()
  @RequirePermissions('wallets:write')
  async createWallet(@Body() dto: CreateWalletDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.walletService.createWallet(tenantId, dto);
  }

  @Get(':id')
  @RequirePermissions('wallets:read')
  async getWallet(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.walletService.getWallet(tenantId, id);
  }

  @Post(':id/transactions')
  @RequirePermissions('wallets:write')
  async executeTransaction(@Param('id') id: string, @Body() dto: TransactWalletDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.walletService.executeTransaction(tenantId, id, dto);
  }

  @Post(':id/payouts')
  @RequirePermissions('wallets:write')
  async requestPayout(@Param('id') id: string, @Body() dto: RequestPayoutDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.walletService.requestPayout(tenantId, id, dto);
  }
}
