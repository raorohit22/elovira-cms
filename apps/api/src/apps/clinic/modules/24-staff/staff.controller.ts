import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { StaffService } from './staff.service';

@ApiTags('Clinic: 24. Staff & Access')
@ApiBearerAuth()
@Controller('clinic/staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @RequirePermissions('clinic:admin')
  @ApiOperation({ summary: 'List clinic medical and administrative staff members' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listStaff(tenantId);
  }
}
