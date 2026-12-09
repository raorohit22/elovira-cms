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

import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { FinancialRepository } from '../../repositories/financial.repository';

@ApiTags('Clinic: Financial Accounting & Ledger')
@ApiBearerAuth()
@Controller(['clinic/finance', 'finance'])
export class FinanceController {
  constructor(private readonly financialRepo: FinancialRepository) {}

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
}
