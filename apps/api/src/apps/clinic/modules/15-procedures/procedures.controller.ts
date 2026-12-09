import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { ProceduresService } from './procedures.service';

@ApiTags('Clinic: 15. Minor In-Clinic Procedures')
@ApiBearerAuth()
@Controller('clinic')
export class ProceduresController {
  constructor(private readonly proceduresService: ProceduresService) {}

  @Get('patients/:id/procedures')
  @RequirePermissions('clinic:procedures:read')
  @ApiOperation({ summary: 'List in-clinic procedures performed on patient' })
  async list(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.proceduresService.listProcedures(tenantId, patientId);
  }
}
