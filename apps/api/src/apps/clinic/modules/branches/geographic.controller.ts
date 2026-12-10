import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { GeographicRepository } from './geographic.repository';

@ApiTags('Clinic: 25b. Geographic Reference Hierarchy')
@ApiBearerAuth()
@Controller('clinic/geographic')
export class GeographicController {
  constructor(private readonly repo: GeographicRepository) {}

  @Get('countries')
  @RequirePermissions('clinic:branches:read')
  @ApiOperation({ summary: 'List geographic countries' })
  listCountries() {
    return this.repo.listCountries(RequestContext.getTenantId() || 'system');
  }

  @Post('countries')
  @RequirePermissions('clinic:branches:write')
  createCountry(@Body() body: { code: string; name: string; flagCode?: string; status?: string }) {
    return this.repo.createCountry(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('countries/:id')
  @RequirePermissions('clinic:branches:write')
  updateCountry(@Param('id') id: string, @Body() body: { name?: string; status?: string }) {
    return this.repo.updateCountry(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('countries/:id')
  @RequirePermissions('clinic:branches:write')
  deleteCountry(@Param('id') id: string) {
    return this.repo.deleteCountry(RequestContext.getTenantId() || 'system', id);
  }

  @Get('states')
  @RequirePermissions('clinic:branches:read')
  listStates() {
    return this.repo.listStates(RequestContext.getTenantId() || 'system');
  }

  @Post('states')
  @RequirePermissions('clinic:branches:write')
  createState(@Body() body: { countryCode: string; name: string; status?: string }) {
    return this.repo.createState(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('states/:id')
  @RequirePermissions('clinic:branches:write')
  updateState(@Param('id') id: string, @Body() body: { countryCode?: string; name?: string; status?: string }) {
    return this.repo.updateState(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('states/:id')
  @RequirePermissions('clinic:branches:write')
  deleteState(@Param('id') id: string) {
    return this.repo.deleteState(RequestContext.getTenantId() || 'system', id);
  }

  @Get('cities')
  @RequirePermissions('clinic:branches:read')
  listCities() {
    return this.repo.listCities(RequestContext.getTenantId() || 'system');
  }

  @Post('cities')
  @RequirePermissions('clinic:branches:write')
  createCity(@Body() body: { countryCode: string; stateName: string; name: string; status?: string }) {
    return this.repo.createCity(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('cities/:id')
  @RequirePermissions('clinic:branches:write')
  updateCity(@Param('id') id: string, @Body() body: { countryCode?: string; stateName?: string; name?: string; status?: string }) {
    return this.repo.updateCity(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('cities/:id')
  @RequirePermissions('clinic:branches:write')
  deleteCity(@Param('id') id: string) {
    return this.repo.deleteCity(RequestContext.getTenantId() || 'system', id);
  }
}
