import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission } from '../../../../common/decorators/require-permissions.decorator';
import { NotificationsService } from './notifications.service';

@ApiTags('Clinic: 20. Communication & Notifications')
@ApiBearerAuth()
@Controller('clinic/notifications')
export class NotificationsController {
  constructor(private readonly notifService: NotificationsService) {}

  @Post('send')
  @RequireAnyPermission('clinic:notifications:write', 'notifications:write')
  @ApiOperation({ summary: 'Send automated appointment reminder or alert' })
  async send(@Body() body: { appointmentId: string; channel: string }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.notifService.sendReminder(tenantId, body.appointmentId, body.channel) };
  }
}
