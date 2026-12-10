import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import {
  RequireAnyPermission,
  RequirePermissions,
} from '../../../../common/decorators/require-permissions.decorator';
import { PackageInclusionItem } from './packages.repository';
import { PackagesService } from './packages.service';

@ApiTags('Clinic: 30. Service Packages & Health Plans')
@ApiBearerAuth()
@Controller(['clinic/packages', 'packages'])
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Get()
  @RequireAnyPermission('clinic:packages:read', 'own:packages:read')
  @ApiOperation({ summary: 'List clinic service packages and health checkup bundles' })
  async listPackages() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.listPackages(tenantId);
  }

  @Post()
  @RequirePermissions('clinic:packages:write')
  @ApiOperation({ summary: 'Create a clinical health checkup or discounted service package' })
  async createPackage(
    @Body()
    body: {
      name: string;
      code?: string;
      category: string;
      specialty?: string;
      description?: string;
      branchId?: string;
      validityDays?: number;
      basePrice: number;
      packagePrice: number;
      taxRate?: number;
      inclusions?: PackageInclusionItem[];
    },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.createPackage(tenantId, body);
  }

  @Patch(':id')
  @RequirePermissions('clinic:packages:write')
  @ApiOperation({ summary: 'Update a clinic service package' })
  async updatePackage(
    @Param('id') id: string,
    @Body() body: { name?: string; category?: string; specialty?: string; packagePrice?: number; taxRate?: number; status?: string; inclusions?: PackageInclusionItem[] },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.updatePackage(tenantId, id, body);
  }

  @Delete(':id')
  @RequirePermissions('clinic:packages:write')
  @ApiOperation({ summary: 'Archive a clinic service package' })
  async deletePackage(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.deletePackage(tenantId, id);
  }

  @Post(':id/enroll')
  @RequirePermissions('clinic:packages:write')
  @ApiOperation({ summary: 'Enroll a patient into a service package and issue an invoice' })
  async enroll(@Param('id') packageId: string, @Body() body: { patientId: string }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.enrollPatient(tenantId, packageId, body.patientId);
  }

  @Get('enrollments')
  @RequireAnyPermission('clinic:packages:read', 'own:packages:read')
  @ApiOperation({ summary: 'List package enrollments optionally filtered by patient' })
  async listEnrollments(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.listEnrollments(tenantId, patientId);
  }

  @Post('enrollments/:enrollmentId/redeem')
  @RequirePermissions('clinic:packages:write')
  @ApiOperation({ summary: 'Redeem an entitlement unit from an enrolled service package' })
  async redeem(
    @Param('enrollmentId') enrollmentId: string,
    @Body() body: { itemCode: string; quantity?: number; encounterId?: string; practitionerId?: string; notes?: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.packagesService.redeemEntitlement(tenantId, enrollmentId, body);
  }
}
