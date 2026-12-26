import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission } from '../../../../common/decorators/require-permissions.decorator';
import {
  GeographicRepository,
  UpsertCityDto,
  UpsertCountryDto,
  UpsertStateDto,
} from './geographic.repository';

@ApiTags('Clinic: 25b. Geographic Reference Hierarchy')
@ApiBearerAuth()
@Controller('clinic/geographic')
export class GeographicController {
  constructor(private readonly repo: GeographicRepository) {}

  @Get('countries')
  @RequireAnyPermission('masters.geographic.read', 'clinic:branches:read')
  @ApiOperation({ summary: 'List geographic countries (includes platform shared baselines)' })
  listCountries() {
    return this.repo.listCountries(RequestContext.getTenantId() || 'system');
  }

  @Post('countries')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  createCountry(@Body() body: UpsertCountryDto) {
    return this.repo.createCountry(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('countries/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  updateCountry(@Param('id') id: string, @Body() body: Partial<UpsertCountryDto>) {
    return this.repo.updateCountry(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('countries/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  deleteCountry(@Param('id') id: string) {
    return this.repo.deleteCountry(RequestContext.getTenantId() || 'system', id);
  }

  @Get('states')
  @RequireAnyPermission('masters.geographic.read', 'clinic:branches:read')
  listStates() {
    return this.repo.listStates(RequestContext.getTenantId() || 'system');
  }

  @Post('states')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  createState(@Body() body: UpsertStateDto) {
    return this.repo.createState(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('states/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  updateState(@Param('id') id: string, @Body() body: Partial<UpsertStateDto>) {
    return this.repo.updateState(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('states/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  deleteState(@Param('id') id: string) {
    return this.repo.deleteState(RequestContext.getTenantId() || 'system', id);
  }

  @Get('cities')
  @RequireAnyPermission('masters.geographic.read', 'clinic:branches:read')
  listCities() {
    return this.repo.listCities(RequestContext.getTenantId() || 'system');
  }

  @Post('cities')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  createCity(@Body() body: UpsertCityDto) {
    return this.repo.createCity(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('cities/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  updateCity(@Param('id') id: string, @Body() body: Partial<UpsertCityDto>) {
    return this.repo.updateCity(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('cities/:id')
  @RequireAnyPermission('masters.geographic.write', 'clinic:branches:write')
  deleteCity(@Param('id') id: string) {
    return this.repo.deleteCity(RequestContext.getTenantId() || 'system', id);
  }
}
