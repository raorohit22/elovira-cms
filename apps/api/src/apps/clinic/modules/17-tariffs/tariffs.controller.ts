import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { TariffsService } from './tariffs.service';

@ApiTags('Clinic: 17. Service Catalogue & Tariffs')
@ApiBearerAuth()
@Controller(['clinic/tariffs', 'clinic/services', 'tariffs'])
export class TariffsController {
  constructor(private readonly tariffsService: TariffsService) {}

  @Get()
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List clinic tariffs and consultation service fees' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.listTariffs(tenantId);
  }

  @Get('specializations')
  @RequirePermissions('clinic:read')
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
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List medical specializations with active physician count' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.tariffsService.listSpecializations(tenantId);
  }
}
