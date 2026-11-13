/**
 * @fileoverview REST API Controller for Bank Reconciliation & Financial Reporting
 * @module modules/banking/banking.controller
 */

import { Controller, Post, Get, Param, Body, Query, UseGuards } from '@nestjs/common';
import { BankingService } from './banking.service';
import { CreateBankAccountDto } from './dtos/create-bank-account.dto';
import { ImportBankStatementDto } from './dtos/import-bank-statement.dto';
import { ReconcileStatementDto } from './dtos/reconcile-statement.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/banking')
@UseGuards(RbacGuard)
export class BankingController {
  constructor(private readonly bankingService: BankingService) {}

  @Post('accounts')
  @RequirePermissions('banking:create')
  async createAccount(@Body() dto: CreateBankAccountDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.bankingService.createBankAccount(tenantId, dto);
  }

  @Get('accounts')
  @RequirePermissions('banking:read')
  async listAccounts() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.bankingService.listAccounts(tenantId);
  }

  @Post('statements/import')
  @RequirePermissions('banking:create')
  async importStatement(@Body() dto: ImportBankStatementDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.bankingService.importStatement(tenantId, dto);
  }

  @Post('statements/:id/reconcile')
  @RequirePermissions('banking:update')
  async reconcileStatement(@Param('id') id: string, @Body() dto: ReconcileStatementDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.bankingService.reconcileStatement(tenantId, id, dto);
  }

  @Get('reports/balance-sheet')
  @RequirePermissions('accounting:read')
  async getBalanceSheet(@Query('fiscalYearId') fiscalYearId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.bankingService.getBalanceSheet(tenantId, fiscalYearId);
  }

  @Get('reports/profit-and-loss')
  @RequirePermissions('accounting:read')
  async getProfitAndLoss(@Query('fiscalYearId') fiscalYearId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.bankingService.getProfitAndLoss(tenantId, fiscalYearId);
  }
}
