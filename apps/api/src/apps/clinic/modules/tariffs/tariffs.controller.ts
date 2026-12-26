import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission } from '../../../../common/decorators/require-permissions.decorator';
import { TariffsService } from './tariffs.service';

@ApiTags('Clinic: 17. Service Catalogue & Tariffs')
@ApiBearerAuth()
@Controller(['clinic/tariffs', 'clinic/services', 'tariffs'])
export class TariffsController {
  constructor(private readonly tariffsService: TariffsService) {}

  @Get()
  @RequireAnyPermission('masters.services.read', 'clinic:tariffs:read')
  @ApiOperation({ summary: 'List clinic tariffs and consultation service fees' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.listTariffs(tenantId);
  }

  @Post()
  @RequireAnyPermission('masters.services.write', 'clinic:tariffs:write')
  @ApiOperation({ summary: 'Create a clinic service or procedure tariff' })
  async create(
    @Body() body: { name: string; code?: string; category: string; description?: string; price: number; isActive?: boolean },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.createTariff(tenantId, body);
  }

  @Patch(':id')
  @RequireAnyPermission('masters.services.write', 'clinic:tariffs:write')
  @ApiOperation({ summary: 'Update a clinic service tariff' })
  async update(
    @Param('id') id: string,
    @Body() body: { name?: string; category?: string; description?: string; price?: number; isActive?: boolean },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.updateTariff(tenantId, id, body);
  }

  @Delete(':id')
  @RequireAnyPermission('masters.services.write', 'clinic:tariffs:write')
  @ApiOperation({ summary: 'Delete a clinic service tariff' })
  async remove(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.deleteTariff(tenantId, id);
  }

  @Get('specializations')
  @RequireAnyPermission('masters.healthcare.read', 'clinic:tariffs:read')
  @ApiOperation({ summary: 'List medical specializations with active physician count' })
  async specializations() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.listSpecializations(tenantId);
  }
}

@ApiTags('Clinic: Specializations')
@ApiBearerAuth()
@Controller('clinic/specializations')
export class SpecializationsController {
  constructor(private readonly tariffsService: TariffsService) {}

  @Get()
  @RequireAnyPermission('masters.healthcare.read', 'clinic:tariffs:read')
  @ApiOperation({ summary: 'List medical specializations with active physician count' })
  async list() {
    return this.tariffsService.listSpecializations(RequestContext.getTenantId() || 'system');
  }

  @Post()
  @RequireAnyPermission('masters.healthcare.write', 'clinic:tariffs:write')
  @ApiOperation({ summary: 'Create medical specialization' })
  async create(@Body() body: { code?: string; name: string; description?: string; image?: string; status?: string }) {
    return this.tariffsService.createSpecialization(RequestContext.getTenantId() || 'system', body);
  }

  @Patch(':id')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:tariffs:write')
  @ApiOperation({ summary: 'Update medical specialization' })
  async update(@Param('id') id: string, @Body() body: { code?: string; name?: string; description?: string; image?: string; status?: string }) {
    return this.tariffsService.updateSpecialization(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete(':id')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:tariffs:write')
  @ApiOperation({ summary: 'Delete medical specialization' })
  async remove(@Param('id') id: string) {
    return this.tariffsService.deleteSpecialization(RequestContext.getTenantId() || 'system', id);
  }
}
