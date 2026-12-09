import { Controller, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { FollowUpService } from './follow-up.service';
import { CreateFollowUpDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 23. Follow-Up Management')
@ApiBearerAuth()
@Controller('clinic')
export class FollowUpController {
  constructor(private readonly followUpService: FollowUpService) {}

  @Post('encounters/:id/follow-up')
  @RequirePermissions('clinic:followup:write')
  @ApiOperation({ summary: 'Schedule a recommended follow-up recall date' })
  @ApiResponse({ status: 201, description: 'Follow-up scheduled successfully' })
  async create(@Param('id') encounterId: string, @Body() dto: CreateFollowUpDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.followUpService.createFollowUp(tenantId, encounterId, dto);
  }
}
