/**
 * @fileoverview REST API Controller for Regional Compliance, Taxes & Fiscalization
 * @module modules/regional/regional.controller
 */

import { Controller, Post, Get, Body, Param, Query, Headers, BadRequestException } from '@nestjs/common';
import { RegionalService } from './regional.service';
import {
  CreateComplianceProfileDto,
  CreateTaxRuleDto,
  CreateWithholdingRuleDto,
  CalculateTaxDto,
  CalculateWithholdingDto,
  GenerateEInvoiceDto,
} from './regional.dto';

@Controller('regional')
export class RegionalController {
  constructor(private readonly regionalService: RegionalService) {}

  @Post('profiles')
  async createProfile(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: CreateComplianceProfileDto,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.createComplianceProfile(tenantId, dto);
  }

  @Get('profiles/:countryCode')
  async getProfile(
    @Headers('x-tenant-id') tenantId: string,
    @Param('countryCode') countryCode: string,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.getComplianceProfile(tenantId, countryCode);
  }

  @Post('tax-rules')
  async createTaxRule(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: CreateTaxRuleDto,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.createTaxRule(tenantId, dto);
  }

  @Get('tax-rules')
  async listTaxRules(
    @Headers('x-tenant-id') tenantId: string,
    @Query('countryCode') countryCode?: string,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.listTaxRules(tenantId, countryCode);
  }

  @Post('calculate-tax')
  async calculateTax(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: CalculateTaxDto,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.calculateTax(tenantId, dto);
  }

  @Post('withholding-rules')
  async createWithholdingRule(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: CreateWithholdingRuleDto,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.createWithholdingRule(tenantId, dto);
  }

  @Post('calculate-withholding')
  async calculateWithholding(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: CalculateWithholdingDto,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.calculateWithholding(tenantId, dto);
  }

  @Post('e-invoices')
  async generateEInvoice(
    @Headers('x-tenant-id') tenantId: string,
    @Body() dto: GenerateEInvoiceDto,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.generateEInvoice(tenantId, dto);
  }

  @Get('e-invoices/:invoiceId')
  async getEInvoice(
    @Headers('x-tenant-id') tenantId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    if (!tenantId) throw new BadRequestException('Tenant ID is required');
    return this.regionalService.getEInvoice(tenantId, invoiceId);
  }
}
