/**
 * @fileoverview Bulk Import & Dry-Run Controller
 * @module modules/data-exchange/controllers/bulk-import.controller
 */

import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BulkImportValidatorService } from '../services/bulk-import-validator.service';
import { BulkImportDryRunDto } from '../dto/bulk-import-dry-run.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Bulk Import & Dry-Run Validation')
@ApiBearerAuth()
@Controller('data-exchange/import')
export class BulkImportController {
  constructor(private readonly validatorService: BulkImportValidatorService) {}

  @Post('verify')
  @RequirePermissions('data_exchange:write')
  @ApiOperation({ summary: 'Perform dry-run simulation or transactional bulk import with detailed error logs' })
  verifyAndImport(@CurrentTenant() tenantId: string, @Body() dto: BulkImportDryRunDto) {
    return this.validatorService.processImport(
      tenantId,
      dto.entityType,
      dto.columnMapping,
      dto.rows,
      dto.dryRunOnly,
    );
  }
}
