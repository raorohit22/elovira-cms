/**
 * @fileoverview Workspace Productivity, Messaging & Nursing Operations Controller (Module 33)
 * @module apps/clinic/modules/workspace/workspace.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions, SelfService } from '../../../../common/decorators/require-permissions.decorator';
import { hasAnyPermission } from '../../../../common/utils/permission-matcher';
import { NursingOpsRepository } from './nursing-ops.repository';
import { WorkspaceRepository } from './workspace.repository';

@ApiTags('Clinic: 33. Workspace & Clinical Communications')
@ApiBearerAuth()
@Controller('clinic/workspace')
export class WorkspaceController {
  constructor(
    private readonly workspaceRepo: WorkspaceRepository,
    private readonly nursingRepo: NursingOpsRepository,
  ) {}

  @Get('chat-contacts')
  @SelfService()
  listChatContacts() {
    const user = RequestContext.getUser();
    const canReadEmails = Boolean(
      user?.isSuperAdmin || hasAnyPermission(user?.permissions || [], ['*', 'users:read', 'users:*']),
    );
    return this.workspaceRepo.listChatContacts(
      RequestContext.getTenantId() || 'system',
      Boolean(user?.isSuperAdmin),
      canReadEmails,
    );
  }

  @Get('messages')
  @SelfService()
  listMessages(@Query('portalScope') portalScope?: string, @Query('peerId') peerId?: string) {
    return this.workspaceRepo.listMessages(
      RequestContext.getTenantId() || 'system',
      portalScope,
      peerId,
      RequestContext.getUser()?.id,
    );
  }

  @Post('messages')
  @SelfService()
  sendMessage(@Body() body: Record<string, unknown>) {
    const user = RequestContext.getUser();
    const enforcedPayload: Record<string, unknown> = user
      ? {
          ...body,
          senderId: user.id,
          senderName: user.email,
        }
      : body;
    return this.workspaceRepo.sendMessage(RequestContext.getTenantId() || 'system', enforcedPayload);
  }

  @Get('emails')
  @RequirePermissions('clinic:dashboard:read')
  listEmails() {
    return this.workspaceRepo.listEmails(RequestContext.getTenantId() || 'system');
  }

  @Post('emails')
  @RequirePermissions('clinic:workspace:write')
  createEmail(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createEmail(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('emails/:id')
  @RequirePermissions('clinic:workspace:write')
  updateEmail(@Param('id') id: string, @Body() body: { unread?: boolean; starred?: boolean; folder?: string }) {
    return this.workspaceRepo.updateEmail(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('emails/:id')
  @RequirePermissions('clinic:workspace:write')
  deleteEmail(@Param('id') id: string) {
    return this.workspaceRepo.deleteEmail(RequestContext.getTenantId() || 'system', id);
  }

  @Get('notes')
  @RequirePermissions('clinic:dashboard:read')
  listNotes() {
    const user = RequestContext.getUser();
    return this.workspaceRepo.listNotes(
      RequestContext.getTenantId() || 'system',
      user?.isSuperAdmin ? undefined : user?.id,
    );
  }

  @Post('notes')
  @RequirePermissions('clinic:workspace:write')
  createNote(@Body() body: Record<string, unknown>) {
    const user = RequestContext.getUser();
    return this.workspaceRepo.createNote(RequestContext.getTenantId() || 'system', body, user?.id);
  }

  @Patch('notes/:id')
  @RequirePermissions('clinic:workspace:write')
  updateNote(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    const user = RequestContext.getUser();
    return this.workspaceRepo.updateNote(
      RequestContext.getTenantId() || 'system',
      id,
      body,
      user?.isSuperAdmin ? undefined : user?.id,
    );
  }

  @Delete('notes/:id')
  @RequirePermissions('clinic:workspace:write')
  deleteNote(@Param('id') id: string) {
    const user = RequestContext.getUser();
    return this.workspaceRepo.deleteNote(
      RequestContext.getTenantId() || 'system',
      id,
      user?.isSuperAdmin ? undefined : user?.id,
    );
  }

  @Get('kanban')
  @RequirePermissions('clinic:dashboard:read')
  listKanban() {
    return this.workspaceRepo.listWorkspaceTasks(RequestContext.getTenantId() || 'system', 'KANBAN');
  }

  @Post('kanban')
  @RequirePermissions('clinic:workspace:write')
  createKanban(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createWorkspaceTask(RequestContext.getTenantId() || 'system', 'KANBAN', body);
  }

  @Patch('kanban/:id')
  @RequirePermissions('clinic:workspace:write')
  updateKanban(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.workspaceRepo.updateWorkspaceTask(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('kanban/:id')
  @RequirePermissions('clinic:workspace:write')
  deleteKanban(@Param('id') id: string) {
    return this.workspaceRepo.deleteWorkspaceTask(RequestContext.getTenantId() || 'system', id);
  }

  @Get('todos')
  @RequirePermissions('clinic:dashboard:read')
  listTodos() {
    return this.workspaceRepo.listWorkspaceTasks(RequestContext.getTenantId() || 'system', 'TODO');
  }

  @Post('todos')
  @RequirePermissions('clinic:workspace:write')
  createTodo(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createWorkspaceTask(RequestContext.getTenantId() || 'system', 'TODO', body);
  }

  @Patch('todos/:id')
  @RequirePermissions('clinic:workspace:write')
  updateTodo(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.workspaceRepo.updateWorkspaceTask(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('todos/:id')
  @RequirePermissions('clinic:workspace:write')
  deleteTodo(@Param('id') id: string) {
    return this.workspaceRepo.deleteWorkspaceTask(RequestContext.getTenantId() || 'system', id);
  }

  @Get('calendar')
  @RequirePermissions('clinic:dashboard:read')
  listCalendar() {
    return this.workspaceRepo.listCalendarEvents(RequestContext.getTenantId() || 'system');
  }

  @Post('calendar')
  @RequirePermissions('clinic:workspace:write')
  createCalendar(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createCalendarEvent(RequestContext.getTenantId() || 'system', body);
  }

  @Delete('calendar/:id')
  @RequirePermissions('clinic:workspace:write')
  deleteCalendar(@Param('id') id: string) {
    return this.workspaceRepo.deleteCalendarEvent(RequestContext.getTenantId() || 'system', id);
  }

  @Get('contacts')
  @RequirePermissions('clinic:dashboard:read')
  listContacts() {
    return this.workspaceRepo.listContacts(RequestContext.getTenantId() || 'system');
  }

  @Post('contacts')
  @RequirePermissions('clinic:workspace:write')
  createContact(@Body() body: { name: string; email: string; phone?: string; role?: string; avatar?: string; status?: string }) {
    return this.workspaceRepo.createContact(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('contacts/:id')
  @RequirePermissions('clinic:workspace:write')
  updateContact(@Param('id') id: string, @Body() body: { name?: string; email?: string; phone?: string; role?: string; status?: string }) {
    return this.workspaceRepo.updateContact(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('contacts/:id')
  @RequirePermissions('clinic:workspace:write')
  deleteContact(@Param('id') id: string) {
    return this.workspaceRepo.deleteContact(RequestContext.getTenantId() || 'system', id);
  }

  @Get('nursing/notes')
  @RequirePermissions('clinic:vitals:read')
  listNursingNotes() {
    return this.nursingRepo.listNursingNotes(RequestContext.getTenantId() || 'system');
  }

  @Post('nursing/notes')
  @RequirePermissions('clinic:vitals:write')
  createNursingNote(@Body() body: Record<string, unknown>) {
    return this.nursingRepo.createNursingNote(RequestContext.getTenantId() || 'system', body);
  }

  @Delete('nursing/notes/:id')
  @RequirePermissions('clinic:vitals:write')
  deleteNursingNote(@Param('id') id: string) {
    return this.nursingRepo.deleteNursingNote(RequestContext.getTenantId() || 'system', id);
  }

  @Get('nursing/alerts')
  @RequirePermissions('clinic:vitals:read')
  listCriticalAlerts() {
    return this.nursingRepo.listCriticalAlerts(RequestContext.getTenantId() || 'system');
  }

  @Patch('nursing/alerts/:id/acknowledge')
  @RequirePermissions('clinic:vitals:write')
  acknowledgeAlert(@Param('id') id: string, @Body() body: { actorName?: string }) {
    return this.nursingRepo.acknowledgeAlert(RequestContext.getTenantId() || 'system', id, body.actorName || 'Nursing Staff');
  }
}
