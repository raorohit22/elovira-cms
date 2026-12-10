import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission, RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PractitionersService } from './practitioners.service';
import { CreatePractitionerDto, UpdatePractitionerDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 06. Doctor & Practitioner Management')
@ApiBearerAuth()
@Controller('clinic/practitioners')
export class PractitionersController {
  constructor(private readonly practitionersService: PractitionersService) {}

  @Post()
  @RequirePermissions('clinic:practitioners:write')
  @ApiOperation({ summary: 'Register a clinic doctor or practitioner' })
  @ApiResponse({ status: 201, description: 'Practitioner registered successfully' })
  async register(@Body() dto: CreatePractitionerDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.registerPractitioner(tenantId, dto);
  }

  @Get()
  @RequireAnyPermission('clinic:practitioners:read', 'clinic:appointments:read', 'clinic:encounters:read')
  @ApiOperation({ summary: 'List active clinic practitioners and doctors' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.listPractitioners(tenantId);
  }

  @Get(':id')
  @RequireAnyPermission('clinic:practitioners:read', 'clinic:appointments:read', 'clinic:encounters:read')
  @ApiOperation({ summary: 'Retrieve practitioner profile by ID' })
  @ApiResponse({ status: 200, description: 'Practitioner retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Practitioner not found' })
  async getById(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.getPractitioner(tenantId, id);
  }

  @Patch(':id')
  @RequirePermissions('clinic:practitioners:write')
  @ApiOperation({ summary: 'Update practitioner profile and consultation fee' })
  async update(@Param('id') id: string, @Body() dto: UpdatePractitionerDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.updatePractitioner(tenantId, id, dto);
  }

  @Delete(':id')
  @RequirePermissions('clinic:practitioners:write')
  @ApiOperation({ summary: 'Soft-archive a practitioner (is_active = false)' })
  async remove(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.deletePractitioner(tenantId, id);
  }
}
