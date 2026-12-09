/**
 * @fileoverview Financial Accounting, Ledger & Insurance Claims Controller
 * @module apps/clinic/modules/16-billing/finance.controller
 * @description
 * High-performance enterprise endpoints for healthcare financial management:
 * - Dynamic Profit & Loss reporting with revenue, payroll, and COGS statements
 * - Operational expense reporting with departmental category breakdowns
 * - Clinical revenue reporting with tender payment methods
 * - General ledger transaction entries and receipt references
 * - Third-Party Administrator (TPA) insurance claims adjudication
 *
 * @enterprise-standard NestJS OpenAPI / Enterprise REST Standard
 */

import { Body, Controller, Delete, Get, Optional, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { FinancialRepository } from '../../repositories/financial.repository';
import { CreateInsuranceClaimDto, IncomeClaimsRepository, IncomeRecordDto } from './income-claims.repository';

@ApiTags('Clinic: Financial Accounting & Ledger')
@ApiBearerAuth()
@Controller(['clinic/finance', 'finance'])
export class FinanceController {
  constructor(
    private readonly financialRepo: FinancialRepository,
    @Optional() private readonly incomeClaimsRepo?: IncomeClaimsRepository,
  ) {}

  @Get('profit-loss')
  @RequirePermissions('clinic:finance:read')
  @ApiOperation({ summary: 'Get Profit & Loss financial statement and summary KPI metrics' })
  async getProfitLoss(@Query('year') year?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.financialRepo.getProfitAndLoss(tenantId, year || '2026');
  }

  @Get('expense-report')
  @RequirePermissions('clinic:finance:read')
  @ApiOperation({ summary: 'Get operational expense analytics report and claims breakdown' })
  async getExpenseReport() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.financialRepo.getExpenseReport(tenantId);
  }

  @Get('income-report')
  @RequirePermissions('clinic:finance:read')
  @ApiOperation({ summary: 'Get clinical revenue analytics and collection report' })
  async getIncomeReport() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.financialRepo.getIncomeReport(tenantId);
  }

  @Get('income')
  @RequirePermissions('clinic:finance:read')
  @ApiOperation({ summary: 'List clinic income ledger entries' })
  async listIncome() {
    return this.incomeClaimsRepo ? this.incomeClaimsRepo.listIncomeRecords(RequestContext.getTenantId() || 'system') : [];
  }

  @Post('income')
  @RequirePermissions('clinic:finance:write')
  @ApiOperation({ summary: 'Record a clinic income entry' })
  async createIncome(@Body() body: IncomeRecordDto) {
    return this.incomeClaimsRepo?.createIncomeRecord(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('income/:id')
  @RequirePermissions('clinic:finance:write')
  async updateIncome(@Param('id') id: string, @Body() body: Partial<IncomeRecordDto>) {
    return this.incomeClaimsRepo?.updateIncomeRecord(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('income/:id')
  @RequirePermissions('clinic:finance:write')
  async deleteIncome(@Param('id') id: string) {
    return this.incomeClaimsRepo?.deleteIncomeRecord(RequestContext.getTenantId() || 'system', id);
  }

  @Get('transactions')
  @RequirePermissions('clinic:finance:read')
  @ApiOperation({ summary: 'List patient and institutional general ledger transactions' })
  async listTransactions() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.financialRepo.listTransactions(tenantId);
  }

  @Get('insurance-claims')
  @RequirePermissions('clinic:finance:read')
  @ApiOperation({ summary: 'List TPA insurance claims and overview KPIs' })
  async listInsuranceClaims() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.financialRepo.listInsuranceClaims(tenantId);
  }

  @Post('insurance-claims')
  @RequirePermissions('clinic:finance:write')
  @ApiOperation({ summary: 'Submit a new insurance claim & pre-authorization' })
  async createInsuranceClaim(@Body() body: CreateInsuranceClaimDto) {
    return this.incomeClaimsRepo?.createInsuranceClaim(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('insurance-claims/:id')
  @RequirePermissions('clinic:finance:write')
  @ApiOperation({ summary: 'Update insurance claim adjudication status' })
  async updateInsuranceClaim(@Param('id') id: string, @Body() body: { status: string }) {
    return this.incomeClaimsRepo?.updateInsuranceClaimStatus(RequestContext.getTenantId() || 'system', id, body.status);
  }
}
