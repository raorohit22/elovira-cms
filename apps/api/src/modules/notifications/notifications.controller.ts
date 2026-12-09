/**
 * @fileoverview Notification & Communication Controller (Module 12)
 * @module modules/notifications/notifications.controller
 * @description
 * RESTful API endpoints for managing notification templates, dispatching notifications,
 * and managing user notification inboxes.
 */

import { Controller, Post, Get, Put, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateNotificationTemplateDto } from './dtos/create-template.dto';
import { SendNotificationDto } from './dtos/send-notification.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Notifications & Communication (Module 12)')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('templates')
  @ApiBearerAuth()
  @RequirePermissions('notifications:manage')
  @ApiOperation({ summary: 'Register a reusable notification template' })
  async createTemplate(
    @Body() dto: CreateNotificationTemplateDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.createTemplate(dto, tenantId || 'system');
  }

  @Get('templates')
  @ApiBearerAuth()
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'List notification templates for current tenant' })
  async listTemplates(
    @CurrentTenant() tenantId: string,
    @Query('channel') channel?: 'email' | 'sms' | 'in_app' | 'push' | 'webhook',
  ) {
    return this.notificationsService.listTemplates(tenantId || 'system', channel);
  }

  @Patch('templates/:id')
  @ApiBearerAuth()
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
  @ApiBearerAuth()
  @RequirePermissions('notifications:manage')
  @ApiOperation({ summary: 'Delete a notification template' })
  async deleteTemplate(@Param('id') id: string, @CurrentTenant() tenantId: string) {
    return this.notificationsService.deleteTemplate(id, tenantId || 'system');
  }

  @Post('send')
  @ApiBearerAuth()
  @RequirePermissions('notifications:send')
  @ApiOperation({ summary: 'Dispatch a notification to a user' })
  async sendNotification(
    @Body() dto: SendNotificationDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.sendNotification(dto, tenantId || 'system');
  }

  @Get('inbox')
  @ApiBearerAuth()
  @RequirePermissions('notifications:read')
  @ApiQuery({ name: 'unreadOnly', required: false, type: Boolean })
  @ApiOperation({ summary: 'List notifications in current user inbox' })
  async getInbox(
    @CurrentUser() user: AuthenticatedUser,
    @Query('unreadOnly') unreadOnly: string,
    @CurrentTenant() tenantId: string,
  ) {
    const isUnreadOnly = unreadOnly === 'true' || unreadOnly === '1';
    return this.notificationsService.listUserNotifications(user.id, tenantId || 'system', isUnreadOnly);
  }

  @Put(':id/read')
  @ApiBearerAuth()
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.markAsRead(id, user.id, tenantId || 'system');
  }

  @Put('inbox/read-all')
  @ApiBearerAuth()
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'Mark all notifications as read in current user inbox' })
  async markAllAsRead(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.markAllAsRead(user.id, tenantId || 'system');
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'Dismiss/delete a notification from user inbox' })
  async deleteNotification(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.notificationsService.deleteNotification(id, user.id, tenantId || 'system');
  }
}
