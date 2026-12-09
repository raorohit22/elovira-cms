/**
 * @fileoverview REST API Controller for Regional Compliance, Taxes & Fiscalization
 * @module modules/regional/regional.controller
 */

import { Controller, Post, Get, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { RegionalService } from './regional.service';
import {
  CreateComplianceProfileDto,
  CreateTaxRuleDto,
  UpdateTaxRuleDto,
  CreateWithholdingRuleDto,
  CalculateTaxDto,
  CalculateWithholdingDto,
  GenerateEInvoiceDto,
} from './regional.dto';

@ApiTags('Regional Compliance & Tax')
@ApiBearerAuth()
@Controller('regional')
export class RegionalController {
  constructor(private readonly regionalService: RegionalService) {}

  @Post('profiles')
  @RequirePermissions('regional:tax:write')
  async createProfile(
    @CurrentTenant() tenantId: string,
    @Body() dto: CreateComplianceProfileDto,
  ) {
    return this.regionalService.createComplianceProfile(tenantId, dto);
  }

  @Get('profiles/:countryCode')
  @RequirePermissions('regional:tax:read')
  async getProfile(
    @CurrentTenant() tenantId: string,
    @Param('countryCode') countryCode: string,
  ) {
    return this.regionalService.getComplianceProfile(tenantId, countryCode);
  }

  @Post('tax-rules')
  @RequirePermissions('regional:tax:write')
  async createTaxRule(
    @CurrentTenant() tenantId: string,
    @Body() dto: CreateTaxRuleDto,
  ) {
    return this.regionalService.createTaxRule(tenantId, dto);
  }

  @Get('tax-rules')
  @RequirePermissions('regional:tax:read')
  async listTaxRules(
    @CurrentTenant() tenantId: string,
    @Query('countryCode') countryCode?: string,
  ) {
    return this.regionalService.listTaxRules(tenantId, countryCode);
  }

  @Patch('tax-rules/:id')
  @RequirePermissions('regional:tax:write')
  async updateTaxRule(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateTaxRuleDto,
  ) {
    return this.regionalService.updateTaxRule(tenantId, id, dto);
  }

  @Delete('tax-rules/:id')
  @RequirePermissions('regional:tax:write')
  async deleteTaxRule(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
  ) {
    return this.regionalService.deleteTaxRule(tenantId, id);
  }

  @Post('calculate-tax')
  @RequirePermissions('regional:tax:read')
  async calculateTax(
    @CurrentTenant() tenantId: string,
    @Body() dto: CalculateTaxDto,
  ) {
    return this.regionalService.calculateTax(tenantId, dto);
  }

  @Post('withholding-rules')
  @RequirePermissions('regional:tax:write')
  async createWithholdingRule(
    @CurrentTenant() tenantId: string,
    @Body() dto: CreateWithholdingRuleDto,
  ) {
    return this.regionalService.createWithholdingRule(tenantId, dto);
  }

  @Post('calculate-withholding')
  @RequirePermissions('regional:tax:read')
  async calculateWithholding(
    @CurrentTenant() tenantId: string,
    @Body() dto: CalculateWithholdingDto,
  ) {
    return this.regionalService.calculateWithholding(tenantId, dto);
  }

  @Post('e-invoices')
  @RequirePermissions('regional:tax:write')
  async generateEInvoice(
    @CurrentTenant() tenantId: string,
    @Body() dto: GenerateEInvoiceDto,
  ) {
    return this.regionalService.generateEInvoice(tenantId, dto);
  }

  @Get('e-invoices/:invoiceId')
  @RequirePermissions('regional:tax:read')
  async getEInvoice(
    @CurrentTenant() tenantId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    return this.regionalService.getEInvoice(tenantId, invoiceId);
  }
}
