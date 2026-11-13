/**
 * @fileoverview Domain-Neutral Core Business Primitives Controller
 * @module modules/primitives/primitives.controller
 * @description
 * RESTful API endpoints exposing universal enterprise primitives:
 * Addresses, Contacts, Multi-Currency Conversion, and Scientific Unit of Measure (UOM) conversions.
 */

import { Controller, Post, Get, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PrimitivesService } from './primitives.service';
import { CreateAddressDto } from './dtos/create-address.dto';
import { CreateContactDto } from './dtos/create-contact.dto';
import { ConvertCurrencyDto } from './dtos/convert-currency.dto';
import { ConvertUomDto } from './dtos/convert-uom.dto';
import { UomCategory } from './primitives.types';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Business Primitives (Address, Contact, Currency, UOM)')
@Controller('primitives')
export class PrimitivesController {
  constructor(private readonly primitivesService: PrimitivesService) {}

  // ==========================================
  // ADDRESS ENDPOINTS
  // ==========================================

  @Post('addresses')
  @ApiBearerAuth()
  @RequirePermissions('primitives:create')
  @ApiOperation({ summary: 'Register a new physical postal address' })
  async createAddress(
    @Body() dto: CreateAddressDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.primitivesService.createAddress(dto, tenantId || 'system');
  }

  @Get('addresses/:id')
  @ApiBearerAuth()
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'Retrieve an address by identifier' })
  async getAddress(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.primitivesService.getAddress(id, tenantId || 'system');
  }

  @Get('addresses/:id/label')
  @ApiBearerAuth()
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'Get formatted international postal mailing label' })
  async getAddressLabel(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    const label = await this.primitivesService.formatAddressLabel(id, tenantId || 'system');
    return { label };
  }

  // ==========================================
  // CONTACT ENDPOINTS
  // ==========================================

  @Post('contacts')
  @ApiBearerAuth()
  @RequirePermissions('primitives:create')
  @ApiOperation({ summary: 'Register a new stakeholder contact' })
  async createContact(
    @Body() dto: CreateContactDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.primitivesService.createContact(dto, tenantId || 'system');
  }

  @Get('contacts/:id')
  @ApiBearerAuth()
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'Retrieve a contact by identifier' })
  async getContact(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.primitivesService.getContact(id, tenantId || 'system');
  }

  @Post('contacts/:id/verify/:channel')
  @ApiBearerAuth()
  @RequirePermissions('primitives:manage')
  @ApiOperation({ summary: 'Mark contact channel (email or phone) as verified' })
  async verifyContact(
    @Param('id') id: string,
    @Param('channel') channel: 'email' | 'phone',
    @CurrentTenant() tenantId: string,
  ) {
    return this.primitivesService.verifyContact(id, channel, tenantId || 'system');
  }

  // ==========================================
  // CURRENCY CONVERSION ENDPOINTS
  // ==========================================

  @Post('currency/convert')
  @ApiBearerAuth()
  @RequirePermissions('primitives:convert')
  @ApiOperation({ summary: 'Convert money between two ISO 4217 currencies' })
  async convertCurrency(@Body() dto: ConvertCurrencyDto) {
    return this.primitivesService.convertCurrency(dto);
  }

  // ==========================================
  // UNIT OF MEASURE (UOM) ENDPOINTS
  // ==========================================

  @Post('uom/convert')
  @ApiBearerAuth()
  @RequirePermissions('primitives:convert')
  @ApiOperation({ summary: 'Convert scientific/business measurement across units of measure' })
  async convertUom(@Body() dto: ConvertUomDto) {
    return this.primitivesService.convertUom(dto);
  }

  @Get('uom')
  @ApiBearerAuth()
  @RequirePermissions('primitives:read')
  @ApiQuery({ name: 'category', required: false, enum: ['mass', 'length', 'volume', 'quantity', 'time'] })
  @ApiOperation({ summary: 'List all supported units of measure with ratios' })
  async listUoms(@Query('category') category?: UomCategory) {
    return this.primitivesService.listUoms(category);
  }
}
