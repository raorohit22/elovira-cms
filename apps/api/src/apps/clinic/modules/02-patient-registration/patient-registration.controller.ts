import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PatientRegistrationService } from './patient-registration.service';
import { CreatePatientDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 02. Patient Registration')
@ApiBearerAuth()
@Controller('clinic/patients')
export class PatientRegistrationController {
  constructor(private readonly registrationService: PatientRegistrationService) {}

  @Post()
  @RequirePermissions('clinic:patients:write')
  @ApiOperation({ summary: 'Register a new patient with MRN generation & duplicate detection' })
  @ApiResponse({ status: 201, description: 'Patient registered successfully' })
  @ApiResponse({ status: 409, description: 'Duplicate patient detected with same phone & name' })
  async register(@Body() dto: CreatePatientDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.registrationService.registerPatient(tenantId, dto);
  }
}
