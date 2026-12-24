/**
 * @fileoverview Enterprise Notification Center, Preferences & Governance Controller
 * @module modules/notifications/notifications.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { NotificationDeliveryStatus } from '@elovira/contracts';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  RequireAnyPermission,
  RequirePermissions,
  SelfService,
} from '../../common/decorators/require-permissions.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';
import { CreateNotificationTemplateDto } from './dtos/create-template.dto';
import { SendNotificationDto } from './dtos/send-notification.dto';
import {
  BulkNotificationActionDto,
  InboxQueryDto,
  UpdateNotificationRuleDto,
  UpdatePreferencesDto,
  UpdateRetentionPolicyDto,
} from './dtos/inbox-query.dto';
import { NotificationsService } from './notifications.service';
import { NotificationRealtimeGateway } from './gateways/notification-realtime.gateway';
import { NotificationPreferencesService } from './services/notification-preferences.service';
import { NotificationRulesService } from './services/notification-rules.service';
import { OmnichannelDispatcherService } from './services/omnichannel-dispatcher.service';

@ApiTags('Notifications & Communication (Module 12)')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly preferencesService: NotificationPreferencesService,
    private readonly rulesService: NotificationRulesService,
    private readonly omnichannelService: OmnichannelDispatcherService,
    private readonly realtimeGateway: NotificationRealtimeGateway,
  ) {}

  // ==========================================
  // TEMPLATES & MANUAL SEND
  // ==========================================

  @Post('templates')
  @RequirePermissions('notifications:manage')
  @ApiOperation({ summary: 'Register a reusable notification template' })
  async createTemplate(@Body() dto: CreateNotificationTemplateDto, @CurrentTenant() tenantId: string) {
    return this.notificationsService.createTemplate(dto, tenantId || 'system');
  }

  @Get('templates')
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'List notification templates for current tenant' })
  async listTemplates(
    @CurrentTenant() tenantId: string,
    @Query('channel') channel?: 'email' | 'sms' | 'in_app' | 'push' | 'webhook',
  ) {
    return this.notificationsService.listTemplates(tenantId || 'system', channel);
  }

  @Patch('templates/:id')
  @RequirePermissions('notifications:manage')
  @ApiOperation({ summary: 'Update a notification template' })
  async updateTemplate(
    @Param('id') id: string,
    @Body() body: { name?: string; subjectTemplate?: string; bodyTemplate?: string; variables?: string[]; isActive?: boolean },
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.updateTemplate(id, body, tenantId || 'system');
  }

  @Delete('templates/:id')
  @RequirePermissions('notifications:manage')
  @ApiOperation({ summary: 'Delete a notification template' })
  async deleteTemplate(@Param('id') id: string, @CurrentTenant() tenantId: string) {
    return this.notificationsService.deleteTemplate(id, tenantId || 'system');
  }

  @Post('send')
  @RequireAnyPermission('notifications:write', 'notifications:send')
  @ApiOperation({ summary: 'Dispatch a notification to a user' })
  async sendNotification(@Body() dto: SendNotificationDto, @CurrentTenant() tenantId: string) {
    return this.notificationsService.sendNotification(dto, tenantId || 'system');
  }

  // ==========================================
  // USER INBOX & LIFECYCLE
  // ==========================================

  @Get('inbox')
  @SelfService()
  @ApiOperation({ summary: 'Query paginated Notification Center inbox for signed-in user' })
  async getInbox(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Query() query: InboxQueryDto,
  ) {
    const mapped = {
      ...query,
      tab: query.unreadOnly === 'true' || query.unreadOnly === '1' ? ('unread' as const) : query.tab,
    };
    return this.notificationsService.queryInbox(user.id, tenantId || 'system', mapped);
  }

  @Get('unread-count')
  @SelfService()
  @ApiOperation({ summary: 'Get unread, mention, important, and archived summary counts for signed-in user' })
  async getUnreadSummary(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    return this.notificationsService.getUnreadSummary(user.id, tenantId || 'system');
  }

  @Post('bulk')
  @SelfService()
  @ApiOperation({ summary: 'Execute bulk mark_read, mark_unread, archive, or dismiss on owned notifications' })
  async bulkAction(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Body() dto: BulkNotificationActionDto,
  ) {
    return this.notificationsService.bulkAction(user.id, tenantId || 'system', dto);
  }

  @Put('inbox/read-all')
  @SelfService()
  @ApiOperation({ summary: 'Mark all notifications as read in current user inbox' })
  async markAllAsRead(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    return this.notificationsService.markAllAsRead(user.id, tenantId || 'system');
  }

  @Post('realtime-ticket')
  @SelfService()
  @ApiOperation({ summary: 'Issue a short-lived single-use WebSocket ticket for /ws/notifications' })
  async issueRealtimeTicket(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    return this.realtimeGateway.issueConnectionTicket(user, tenantId || user.tenantId || 'system', user.branchId);
  }

  // ==========================================
  // USER PREFERENCES & QUIET HOURS
  // ==========================================

  @Get('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Retrieve current user notification category toggles, Quiet Hours, and active gateway states' })
  async getPreferences(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    return this.preferencesService.getUserPreferences(tenantId || 'system', user.id);
  }

  @Put('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Update current user notification preferences and Quiet Hours settings' })
  async updatePreferences(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Body() dto: UpdatePreferencesDto,
  ) {
    return this.preferencesService.updateUserPreferences(tenantId || 'system', user.id, dto);
  }

  // ==========================================
  // ADMIN GOVERNANCE: RULES, RETENTION & DELIVERIES
  // ==========================================

  @Get('rules')
  @RequireAnyPermission('notifications:rules:read', 'notifications:read')
  @ApiOperation({ summary: 'List notification event rules for tenant' })
  async listRules(@CurrentTenant() tenantId: string) {
    return this.rulesService.listRules(tenantId || 'system');
  }

  @Patch('rules/:eventKey')
  @RequireAnyPermission('notifications:rules:manage', 'notifications:manage')
  @ApiOperation({ summary: 'Update notification event rule toggles, priority, roles, cooldown, or retention' })
  async updateRule(
    @Param('eventKey') eventKey: string,
    @Body() dto: UpdateNotificationRuleDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.rulesService.updateRule(tenantId || 'system', eventKey, dto);
  }

  @Get('retention')
  @RequireAnyPermission('notifications:rules:read', 'notifications:read')
  @ApiOperation({ summary: 'Inspect tenant notification retention policy' })
  async getRetention(@CurrentTenant() tenantId: string) {
    return this.rulesService.getRetentionPolicy(tenantId || 'system');
  }

  @Put('retention')
  @RequireAnyPermission('notifications:rules:manage', 'notifications:manage')
  @ApiOperation({ summary: 'Update tenant notification retention policy' })
  async updateRetention(@Body() dto: UpdateRetentionPolicyDto, @CurrentTenant() tenantId: string) {
    return this.rulesService.updateRetentionPolicy(tenantId || 'system', dto);
  }

  @Get('deliveries')
  @RequireAnyPermission('notifications:rules:read', 'notifications:read')
  @ApiOperation({ summary: 'Inspect outbound notification delivery logs with status and channel filtering' })
  async listDeliveries(
    @CurrentTenant() tenantId: string,
    @Query('status') status?: NotificationDeliveryStatus | 'all',
    @Query('channel') channel?: string,
    @Query('limit') limit?: string,
  ) {
    return this.omnichannelService.listDeliveryLogs(tenantId || 'system', Number(limit) || 50, {
      status,
      channel,
    });
  }

  @Post('deliveries/:logId/retry')
  @RequireAnyPermission('notifications:delivery:retry', 'notifications:manage')
  @ApiOperation({ summary: 'Retry a failed external email/SMS/WhatsApp notification delivery' })
  async retryDelivery(@Param('logId') logId: string, @CurrentTenant() tenantId: string) {
    return this.omnichannelService.retryFailedDelivery(tenantId || 'system', logId);
  }

  // ==========================================
  // SINGLE NOTIFICATION LIFECYCLE (:id MUST STAY LAST)
  // ==========================================

  @Get(':id')
  @SelfService()
  @ApiOperation({ summary: 'Get a single notification belonging to signed-in user' })
  async getNotification(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.getNotificationById(id, user.id, tenantId || 'system');
  }

  @Put(':id/read')
  @SelfService()
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.markAsRead(id, user.id, tenantId || 'system');
  }

  @Put(':id/unread')
  @SelfService()
  @ApiOperation({ summary: 'Mark a notification as unread' })
  async markAsUnread(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.markAsUnread(id, user.id, tenantId || 'system');
  }

  @Put(':id/archive')
  @SelfService()
  @ApiOperation({ summary: 'Archive a notification without deleting its audit history' })
  async archiveNotification(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.archiveNotification(id, user.id, tenantId || 'system');
  }

  @Delete(':id')
  @SelfService()
  @ApiOperation({ summary: 'Dismiss a notification from active inbox feeds' })
  async deleteNotification(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.deleteNotification(id, user.id, tenantId || 'system');
  }
}
