/**
 * @fileoverview Submittable & Amendable Document Ledger Controller
 * @module modules/documents/ledger/ledger.controller
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LedgerService } from './ledger.service';
import { CreateLedgerDocDto } from './dto/create-ledger-doc.dto';
import { CancelLedgerDocDto } from './dto/cancel-ledger-doc.dto';
import { AmendLedgerDocDto } from './dto/amend-ledger-doc.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Document Ledger & Submissions')
@ApiBearerAuth()
@Controller('documents/ledger')
export class LedgerController {
  constructor(private readonly ledgerService: LedgerService) {}

  @Post()
  @RequirePermissions('documents:write')
  @ApiOperation({ summary: 'Create an unsubmitted draft ledger document (docstatus 0)' })
  createDraft(@CurrentTenant() tenantId: string, @Body() dto: CreateLedgerDocDto) {
    return this.ledgerService.createDraft(tenantId, dto.entityType, dto.payload);
  }

  @Post(':id/submit')
  @RequirePermissions('documents:submit')
  @ApiOperation({ summary: 'Submit document, permanently freezing it against mutation (docstatus 1)' })
  submit(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.ledgerService.submit(tenantId, id);
  }

  @Post(':id/cancel')
  @RequirePermissions('documents:cancel')
  @ApiOperation({ summary: 'Cancel submitted document with regulatory reason (docstatus 2)' })
  cancel(@CurrentTenant() tenantId: string, @Param('id') id: string, @Body() dto: CancelLedgerDocDto) {
    return this.ledgerService.cancel(tenantId, id, dto.reason);
  }

  @Post(':id/amend')
  @RequirePermissions('documents:amend')
  @ApiOperation({ summary: 'Amend cancelled document, creating linked successor draft' })
  amend(@CurrentTenant() tenantId: string, @Param('id') id: string, @Body() dto: AmendLedgerDocDto) {
    return this.ledgerService.amend(tenantId, id, dto.updatedPayload);
  }

  @Get(':id/lineage')
  @RequirePermissions('documents:read')
  @ApiOperation({ summary: 'Retrieve full immutable audit lineage chain for document' })
  getLineage(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.ledgerService.getLineage(tenantId, id);
  }

  @Get(':id')
  @RequirePermissions('documents:read')
  @ApiOperation({ summary: 'Retrieve ledger document by ID' })
  getById(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.ledgerService.getById(tenantId, id);
  }
}
