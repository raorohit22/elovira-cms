/**
 * @fileoverview REST API Controller for Accounting & General Ledger Module (Wave 1.3)
 * @module modules/accounting/accounting.controller
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AccountingService } from './accounting.service';
import { CreateAccountDto } from './dtos/create-account.dto';
import { CreateFiscalYearDto } from './dtos/create-fiscal-year.dto';
import { CreateJournalEntryDto } from './dtos/create-journal-entry.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller(['accounting', 'api/v1/accounting'])
@UseGuards(RbacGuard)
export class AccountingController {
  constructor(private readonly accountingService: AccountingService) {}

  @Get('fiscal-years')
  @RequirePermissions('accounting:read')
  async listFiscalYears() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.listFiscalYears(tenantId);
  }

  @Post('scaffold')
  @RequirePermissions('accounting:write')
  async bootstrapClinicalCoa() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.ensureClinicalScaffold(tenantId);
  }

  @Get('journal-entries')
  @RequirePermissions('accounting:read')
  async listJournalEntries() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.listJournalEntries(tenantId);
  }

  @Post('fiscal-years')
  @RequirePermissions('accounting:write')
  async createFiscalYear(@Body() dto: CreateFiscalYearDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.createFiscalYear(tenantId, dto);
  }

  @Post('fiscal-years/:id/close')
  @RequirePermissions('accounting:write')
  async closeFiscalYear(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.closeFiscalYear(tenantId, id);
  }

  @Post('accounts')
  @RequirePermissions('accounting:write')
  async createAccount(@Body() dto: CreateAccountDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.createAccount(tenantId, dto);
  }

  @Get('accounts')
  @RequirePermissions('accounting:read')
  async listAccounts() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.listAccounts(tenantId);
  }

  @Post('journal-entries')
  @RequirePermissions('accounting:write')
  async createJournalEntry(@Body() dto: CreateJournalEntryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.createAndSubmitJournalEntry(tenantId, dto);
  }

  @Post('journal-entries/:voucherNo/reverse')
  @RequirePermissions('accounting:write')
  async reverseJournalEntry(@Param('voucherNo') voucherNo: string, @Body('remark') remark: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.cancelAndReverseJournalEntry(tenantId, voucherNo, remark || 'Manual cancellation reversal');
  }

  @Get('reports/trial-balance')
  @RequirePermissions('accounting:read')
  async getTrialBalance(@Query('fiscalYearId') fiscalYearId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.accountingService.getTrialBalance(tenantId, fiscalYearId);
  }
}
