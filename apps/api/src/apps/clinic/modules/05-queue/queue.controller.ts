import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { QueueService } from './queue.service';
import { CheckInQueueDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 05. Queue & Token Management')
@ApiBearerAuth()
@Controller(['clinic/queue', 'queue'])
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Post('check-in')
  @RequirePermissions('queue:write', 'clinic:admin')
  @ApiOperation({ summary: 'Check in patient at reception and allocate sequential queue token' })
  @ApiResponse({ status: 201, description: 'Queue token generated successfully' })
  async checkIn(@Body() dto: CheckInQueueDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.queueService.checkInToQueue(tenantId, dto);
  }

  @Get()
  @RequirePermissions('queue:read', 'clinic:read')
  @ApiOperation({ summary: 'Get active queue list for waiting room or specific doctor' })
  async list(@Query('practitionerId') practitionerId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.queueService.listQueue(tenantId, practitionerId);
  }

  @Get('stats')
  @RequirePermissions('queue:read', 'clinic:read')
  @ApiOperation({ summary: 'Get live waiting room queue statistics' })
  async getStats() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.queueService.getQueueStats(tenantId);
  }

  @Post(':id/call')
  @RequirePermissions('queue:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Call next patient from waiting queue to consultation room' })
  async callNext(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.queueService.callNextPatient(tenantId, id) };
  }
}
