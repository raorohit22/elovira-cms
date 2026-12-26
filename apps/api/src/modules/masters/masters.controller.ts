/**
 * @fileoverview Centralized Enterprise Master Data Management (MDM) Controller
 * @module modules/masters/masters.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { MasterLifecycleStatus } from '@elovira/contracts';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequireAnyPermission, RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { buildContentDisposition } from '../documents/engine/content-disposition.helper';
import {
  BulkMasterStatusDto,
  ImportMasterCsvDto,
  UpsertCancellationReasonDto,
  UpsertExpenseCategoryDto,
  UpsertInsuranceProviderDto,
  UpsertLabReferenceRangeDto,
  UpsertPaymentMethodDto,
  UpsertPincodeDto,
  UpsertProcedureCatalogDto,
  UpsertReferenceMasterItemDto,
  UpsertUomDto,
} from './dto/masters.dto';
import { MastersExchangeService } from './masters-exchange.service';
import { MastersService } from './masters.service';

@ApiTags('Enterprise Master Data Management (MDM)')
@ApiBearerAuth()
@Controller('masters')
export class MastersController {
  constructor(
    private readonly mastersService: MastersService,
    private readonly exchangeService: MastersExchangeService,
  ) {}

  @Get('registry')
  @RequireAnyPermission(
    'masters.registry.read',
    'masters.geographic.read',
    'masters.healthcare.read',
    'masters.clinical.read',
    'masters.medical_catalog.read',
    'masters.laboratory.read',
    'masters.financial.read',
    'masters.services.read',
    'clinic:branches:read',
    'clinic:tariffs:read',
    'clinic:lab:read',
    'clinic:pharmacy:read',
    'clinic:finance:read',
    'clinic:staff:read',
    'clinic:terminology:read',
    'clinic:patients:read',
    'clinic:appointments:read',
    'clinic:encounters:read',
    'reference-data:read',
  )
  @ApiOperation({ summary: 'Retrieve permission-filtered MDM categories, master definitions, and live record counts' })
  async getRegistry(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.mastersService.getRegistryForUser(tenantId || 'system', user);
  }

  @Get('search')
  @RequireAnyPermission(
    'masters.registry.read',
    'clinic:dashboard:read',
    'clinic:branches:read',
    'clinic:tariffs:read',
    'clinic:lab:read',
    'clinic:pharmacy:read',
    'reference-data:read',
  )
  @ApiOperation({ summary: 'Search accessible master entities by keyword' })
  async search(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('q') query = '',
  ) {
    return this.mastersService.searchRegistry(tenantId || 'system', query, user);
  }

  @Get('lookups/:tableKey')
  @RequireAnyPermission(
    'masters.registry.read',
    'clinic:patients:read',
    'clinic:practitioners:read',
    'clinic:appointments:read',
    'clinic:encounters:read',
    'clinic:lab:read',
    'clinic:pharmacy:read',
    'clinic:tariffs:read',
    'clinic:staff:read',
    'clinic:finance:read',
    'reference-data:read',
  )
  @ApiOperation({ summary: 'Retrieve standardized master lookup options (supports shared baselines & parent filtering)' })
  async listLookup(
    @CurrentTenant() tenantId: string,
    @Param('tableKey') tableKey: string,
    @Query('activeOnly') activeOnly?: string,
    @Query('parentCode') parentCode?: string,
  ) {
    return this.mastersService.listLookup(tenantId || 'system', tableKey, activeOnly === 'true', parentCode);
  }

  @Post('lookups/:tableKey')
  @RequireAnyPermission('reference-data:write', 'masters.registry.manage', 'masters.clinical.write', 'masters.medical_catalog.write', 'masters.laboratory.write', 'masters.services.write', 'masters.healthcare.write')
  async upsertLookup(
    @CurrentTenant() tenantId: string,
    @Param('tableKey') tableKey: string,
    @Body() dto: UpsertReferenceMasterItemDto,
  ) {
    return this.mastersService.upsertLookup(tenantId || 'system', tableKey, dto);
  }

  @Patch('lookups/:tableKey/:idOrCode')
  @RequireAnyPermission('reference-data:write', 'masters.registry.manage', 'masters.clinical.write', 'masters.medical_catalog.write', 'masters.laboratory.write', 'masters.services.write', 'masters.healthcare.write')
  async updateLookup(
    @CurrentTenant() tenantId: string,
    @Param('tableKey') tableKey: string,
    @Param('idOrCode') idOrCode: string,
    @Body() dto: Partial<UpsertReferenceMasterItemDto>,
  ) {
    return this.mastersService.updateLookup(tenantId || 'system', tableKey, idOrCode, dto);
  }

  @Patch('lookups/:tableKey/:idOrCode/status')
  @RequireAnyPermission('reference-data:write', 'masters.record.archive', 'masters.registry.manage', 'masters.clinical.write', 'masters.medical_catalog.write', 'masters.laboratory.write', 'masters.services.write')
  async setLookupStatus(
    @CurrentTenant() tenantId: string,
    @Param('tableKey') tableKey: string,
    @Param('idOrCode') idOrCode: string,
    @Body('status') status: MasterLifecycleStatus,
  ) {
    return this.mastersService.setLookupStatus(tenantId || 'system', tableKey, idOrCode, status);
  }

  @Delete('lookups/:tableKey/:idOrCode')
  @RequireAnyPermission('reference-data:write', 'masters.registry.manage', 'masters.clinical.write', 'masters.medical_catalog.write', 'masters.laboratory.write', 'masters.services.write')
  async deleteLookup(
    @CurrentTenant() tenantId: string,
    @Param('tableKey') tableKey: string,
    @Param('idOrCode') idOrCode: string,
  ) {
    return this.mastersService.deleteLookup(tenantId || 'system', tableKey, idOrCode);
  }

  @Post(':masterKey/bulk-status')
  @RequireAnyPermission('masters.record.archive', 'masters.registry.manage', 'reference-data:write')
  @ApiOperation({ summary: 'Bulk activate, deactivate, or archive eligible reference masters' })
  async bulkStatus(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('masterKey') masterKey: string,
    @Body() dto: BulkMasterStatusDto,
  ) {
    const entry = this.mastersService.resolveEntry(masterKey);
    this.exchangeService.assertEntryPermission(entry, entry.permissions.archive, user);
    return this.exchangeService.bulkSetStatus(tenantId || 'system', entry, dto, user.id);
  }

  @Get(':masterKey/export')
  @RequireAnyPermission('masters.data.export', 'masters.registry.read', 'reference-data:read', 'clinic:branches:read', 'clinic:lab:read', 'clinic:pharmacy:read', 'clinic:finance:read', 'clinic:tariffs:read')
  @ApiOperation({ summary: 'Download RFC-4180 CSV export for a master catalog' })
  async exportCsv(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('masterKey') masterKey: string,
    @Res() res: Response,
  ) {
    const entry = this.mastersService.resolveEntry(masterKey);
    this.exchangeService.assertEntryPermission(entry, entry.permissions.read, user);
    const { filename, csv } = await this.exchangeService.exportMasterCsv(tenantId || 'system', entry);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(csv);
  }

  @Post(':masterKey/import')
  @RequireAnyPermission('masters.data.import', 'masters.registry.manage', 'reference-data:write')
  @ApiOperation({ summary: 'Validate (dry-run) or import CSV rows into a master catalog' })
  async importCsv(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('masterKey') masterKey: string,
    @Body() dto: ImportMasterCsvDto,
  ) {
    const entry = this.mastersService.resolveEntry(masterKey);
    this.exchangeService.assertEntryPermission(entry, entry.permissions.importExport, user);
    return this.exchangeService.importMasterCsv(tenantId || 'system', entry, dto.csvContent, dto.dryRun !== false, user.id);
  }

  // ============================================================================
  // NORMALIZED DOMAIN MASTER ENDPOINTS
  // ============================================================================

  @Get('domain/pincodes')
  @RequireAnyPermission('masters.geographic.read', 'clinic:branches:read')
  listPincodes(@CurrentTenant() tenantId: string) {
    return this.mastersService.listPincodes(tenantId || 'system');
  }

  @Post('domain/pincodes')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  createPincode(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertPincodeDto) {
    return this.mastersService.savePincode(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/pincodes/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  updatePincode(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertPincodeDto) {
    return this.mastersService.savePincode(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/pincodes/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  deletePincode(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deletePincode(tenantId || 'system', id, user.id);
  }

  @Get('domain/procedures')
  @RequireAnyPermission('masters.clinical.read', 'clinic:procedures:read', 'clinic:encounters:read')
  listProcedures(@CurrentTenant() tenantId: string) {
    return this.mastersService.listProcedures(tenantId || 'system');
  }

  @Post('domain/procedures')
  @RequireAnyPermission('masters.clinical.write', 'clinic:tariffs:write')
  createProcedure(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertProcedureCatalogDto) {
    return this.mastersService.saveProcedure(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/procedures/:id')
  @RequireAnyPermission('masters.clinical.write', 'clinic:tariffs:write')
  updateProcedure(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertProcedureCatalogDto) {
    return this.mastersService.saveProcedure(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/procedures/:id')
  @RequireAnyPermission('masters.clinical.write', 'clinic:tariffs:write')
  deleteProcedure(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deleteProcedure(tenantId || 'system', id, user.id);
  }

  @Get('domain/uoms')
  @RequireAnyPermission('masters.medical_catalog.read', 'catalog:read', 'clinic:pharmacy:read', 'clinic:lab:read')
  listUoms(@CurrentTenant() tenantId: string) {
    return this.mastersService.listUoms(tenantId || 'system');
  }

  @Post('domain/uoms')
  @RequireAnyPermission('masters.medical_catalog.write', 'catalog:write', 'clinic:pharmacy:write')
  createUom(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertUomDto) {
    return this.mastersService.saveUom(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/uoms/:id')
  @RequireAnyPermission('masters.medical_catalog.write', 'catalog:write', 'clinic:pharmacy:write')
  updateUom(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertUomDto) {
    return this.mastersService.saveUom(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/uoms/:id')
  @RequireAnyPermission('masters.medical_catalog.write', 'catalog:write', 'clinic:pharmacy:write')
  deleteUom(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deleteUom(tenantId || 'system', id, user.id);
  }

  @Get('domain/reference-ranges')
  @RequireAnyPermission('masters.laboratory.read', 'clinic:lab:read')
  listReferenceRanges(@CurrentTenant() tenantId: string, @Query('labTestId') labTestId?: string) {
    return this.mastersService.listReferenceRanges(tenantId || 'system', labTestId);
  }

  @Post('domain/reference-ranges')
  @RequireAnyPermission('masters.laboratory.write', 'clinic:lab:write')
  createReferenceRange(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertLabReferenceRangeDto) {
    return this.mastersService.saveReferenceRange(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/reference-ranges/:id')
  @RequireAnyPermission('masters.laboratory.write', 'clinic:lab:write')
  updateReferenceRange(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertLabReferenceRangeDto) {
    return this.mastersService.saveReferenceRange(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/reference-ranges/:id')
  @RequireAnyPermission('masters.laboratory.write', 'clinic:lab:write')
  deleteReferenceRange(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deleteReferenceRange(tenantId || 'system', id, user.id);
  }

  @Get('domain/payment-methods')
  @RequireAnyPermission('masters.financial.read', 'clinic:finance:read', 'clinic:invoices:read', 'settings:read')
  listPaymentMethods(@CurrentTenant() tenantId: string) {
    return this.mastersService.listPaymentMethods(tenantId || 'system');
  }

  @Post('domain/payment-methods')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write', 'settings:write')
  createPaymentMethod(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertPaymentMethodDto) {
    return this.mastersService.savePaymentMethod(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/payment-methods/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write', 'settings:write')
  updatePaymentMethod(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertPaymentMethodDto) {
    return this.mastersService.savePaymentMethod(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/payment-methods/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write', 'settings:write')
  deletePaymentMethod(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deletePaymentMethod(tenantId || 'system', id, user.id);
  }

  @Get('domain/expense-categories')
  @RequireAnyPermission('masters.financial.read', 'clinic:finance:read', 'clinic:staff:read')
  listExpenseCategories(@CurrentTenant() tenantId: string) {
    return this.mastersService.listExpenseCategories(tenantId || 'system');
  }

  @Post('domain/expense-categories')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write', 'clinic:staff:write')
  createExpenseCategory(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertExpenseCategoryDto) {
    return this.mastersService.saveExpenseCategory(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/expense-categories/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write', 'clinic:staff:write')
  updateExpenseCategory(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertExpenseCategoryDto) {
    return this.mastersService.saveExpenseCategory(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/expense-categories/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write', 'clinic:staff:write')
  deleteExpenseCategory(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deleteExpenseCategory(tenantId || 'system', id, user.id);
  }

  @Get('domain/insurance-providers')
  @RequireAnyPermission('masters.financial.read', 'clinic:finance:read', 'clinic:invoices:read')
  listInsuranceProviders(@CurrentTenant() tenantId: string) {
    return this.mastersService.listInsuranceProviders(tenantId || 'system');
  }

  @Post('domain/insurance-providers')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write')
  createInsuranceProvider(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertInsuranceProviderDto) {
    return this.mastersService.saveInsuranceProvider(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/insurance-providers/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write')
  updateInsuranceProvider(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertInsuranceProviderDto) {
    return this.mastersService.saveInsuranceProvider(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/insurance-providers/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:finance:write')
  deleteInsuranceProvider(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deleteInsuranceProvider(tenantId || 'system', id, user.id);
  }

  @Get('domain/cancellation-reasons')
  @RequireAnyPermission('masters.services.read', 'clinic:appointments:read', 'settings:read')
  listCancellationReasons(@CurrentTenant() tenantId: string) {
    return this.mastersService.listCancellationReasons(tenantId || 'system');
  }

  @Post('domain/cancellation-reasons')
  @RequireAnyPermission('masters.services.write', 'clinic:appointments:write', 'settings:write')
  createCancellationReason(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertCancellationReasonDto) {
    return this.mastersService.saveCancellationReason(tenantId || 'system', dto, user.id);
  }

  @Patch('domain/cancellation-reasons/:id')
  @RequireAnyPermission('masters.services.write', 'clinic:appointments:write', 'settings:write')
  updateCancellationReason(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpsertCancellationReasonDto) {
    return this.mastersService.saveCancellationReason(tenantId || 'system', dto, user.id, id);
  }

  @Delete('domain/cancellation-reasons/:id')
  @RequireAnyPermission('masters.services.write', 'clinic:appointments:write', 'settings:write')
  deleteCancellationReason(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.mastersService.deleteCancellationReason(tenantId || 'system', id, user.id);
  }
}
