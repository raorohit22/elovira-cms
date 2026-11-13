import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PharmacyService } from './pharmacy.service';

@ApiTags('Clinic: 14. Pharmacy & Medication Stock')
@ApiBearerAuth()
@Controller('clinic/pharmacy')
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get('stock')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Get current pharmacy stock balances and batches' })
  async getStock() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.getStock(tenantId);
  }

  @Post('dispense')
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Dispense medication for a prescription line item' })
  async dispense(@Body() body: { prescriptionItemId: string; quantity: number }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.pharmacyService.dispense(tenantId, body.prescriptionItemId, body.quantity) };
  }
}
