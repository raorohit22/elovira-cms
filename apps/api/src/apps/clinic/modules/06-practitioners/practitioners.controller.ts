import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PractitionersService } from './practitioners.service';

@ApiTags('Clinic: 06. Doctor & Practitioner Management')
@ApiBearerAuth()
@Controller('clinic/practitioners')
export class PractitionersController {
  constructor(private readonly practitionersService: PractitionersService) {}

  @Post()
  @RequirePermissions('clinic:admin')
  @ApiOperation({ summary: 'Register a clinic doctor or practitioner' })
  @ApiResponse({ status: 201, description: 'Practitioner registered successfully' })
  async register(
    @Body()
    dto: {
      licenseNumber: string;
      firstName: string;
      lastName: string;
      specialty: string;
      consultationFee?: number;
    },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.registerPractitioner(tenantId, dto);
  }

  @Get()
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List active clinic practitioners and doctors' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.practitionersService.listPractitioners(tenantId);
  }
}
