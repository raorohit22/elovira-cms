/**
 * @fileoverview Workspace Productivity, Messaging & Nursing Operations Controller (Module 33)
 * @module apps/clinic/modules/33-workspace/workspace.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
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
  @RequirePermissions('iam:me:read')
  listChatContacts() {
    return this.workspaceRepo.listChatContacts(RequestContext.getTenantId() || 'system');
  }

  @Get('messages')
  @RequirePermissions('iam:me:read')
  listMessages(@Query('portalScope') portalScope?: string, @Query('peerId') peerId?: string) {
    return this.workspaceRepo.listMessages(RequestContext.getTenantId() || 'system', portalScope, peerId);
  }

  @Post('messages')
  @RequirePermissions('iam:me:read')
  sendMessage(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.sendMessage(RequestContext.getTenantId() || 'system', body);
  }

  @Get('emails')
  @RequirePermissions('clinic:dashboard:read')
  listEmails() {
    return this.workspaceRepo.listEmails(RequestContext.getTenantId() || 'system');
  }

  @Post('emails')
  @RequirePermissions('clinic:dashboard:read')
  createEmail(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createEmail(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('emails/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateEmail(@Param('id') id: string, @Body() body: { unread?: boolean; starred?: boolean; folder?: string }) {
    return this.workspaceRepo.updateEmail(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('emails/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteEmail(@Param('id') id: string) {
    return this.workspaceRepo.deleteEmail(RequestContext.getTenantId() || 'system', id);
  }

  @Get('notes')
  @RequirePermissions('clinic:dashboard:read')
  listNotes() {
    return this.workspaceRepo.listNotes(RequestContext.getTenantId() || 'system');
  }

  @Post('notes')
  @RequirePermissions('clinic:dashboard:read')
  createNote(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createNote(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('notes/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateNote(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.workspaceRepo.updateNote(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('notes/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteNote(@Param('id') id: string) {
    return this.workspaceRepo.deleteNote(RequestContext.getTenantId() || 'system', id);
  }

  @Get('kanban')
  @RequirePermissions('clinic:dashboard:read')
  listKanban() {
    return this.workspaceRepo.listWorkspaceTasks(RequestContext.getTenantId() || 'system', 'KANBAN');
  }

  @Post('kanban')
  @RequirePermissions('clinic:dashboard:read')
  createKanban(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createWorkspaceTask(RequestContext.getTenantId() || 'system', 'KANBAN', body);
  }

  @Patch('kanban/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateKanban(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.workspaceRepo.updateWorkspaceTask(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('kanban/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteKanban(@Param('id') id: string) {
    return this.workspaceRepo.deleteWorkspaceTask(RequestContext.getTenantId() || 'system', id);
  }

  @Get('todos')
  @RequirePermissions('clinic:dashboard:read')
  listTodos() {
    return this.workspaceRepo.listWorkspaceTasks(RequestContext.getTenantId() || 'system', 'TODO');
  }

  @Post('todos')
  @RequirePermissions('clinic:dashboard:read')
  createTodo(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createWorkspaceTask(RequestContext.getTenantId() || 'system', 'TODO', body);
  }

  @Patch('todos/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateTodo(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.workspaceRepo.updateWorkspaceTask(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('todos/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteTodo(@Param('id') id: string) {
    return this.workspaceRepo.deleteWorkspaceTask(RequestContext.getTenantId() || 'system', id);
  }

  @Get('calendar')
  @RequirePermissions('clinic:dashboard:read')
  listCalendar() {
    return this.workspaceRepo.listCalendarEvents(RequestContext.getTenantId() || 'system');
  }

  @Post('calendar')
  @RequirePermissions('clinic:dashboard:read')
  createCalendar(@Body() body: Record<string, unknown>) {
    return this.workspaceRepo.createCalendarEvent(RequestContext.getTenantId() || 'system', body);
  }

  @Delete('calendar/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteCalendar(@Param('id') id: string) {
    return this.workspaceRepo.deleteCalendarEvent(RequestContext.getTenantId() || 'system', id);
  }

  @Get('contacts')
  @RequirePermissions('clinic:dashboard:read')
  listContacts() {
    return this.workspaceRepo.listContacts(RequestContext.getTenantId() || 'system');
  }

  @Post('contacts')
  @RequirePermissions('clinic:dashboard:read')
  createContact(@Body() body: { name: string; email: string; phone?: string; role?: string; avatar?: string; status?: string }) {
    return this.workspaceRepo.createContact(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('contacts/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateContact(@Param('id') id: string, @Body() body: { name?: string; email?: string; phone?: string; role?: string; status?: string }) {
    return this.workspaceRepo.updateContact(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('contacts/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteContact(@Param('id') id: string) {
    return this.workspaceRepo.deleteContact(RequestContext.getTenantId() || 'system', id);
  }

  @Get('nursing/notes')
  @RequirePermissions('clinic:dashboard:read')
  listNursingNotes() {
    return this.nursingRepo.listNursingNotes(RequestContext.getTenantId() || 'system');
  }

  @Post('nursing/notes')
  @RequirePermissions('clinic:dashboard:read')
  createNursingNote(@Body() body: Record<string, unknown>) {
    return this.nursingRepo.createNursingNote(RequestContext.getTenantId() || 'system', body);
  }

  @Delete('nursing/notes/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteNursingNote(@Param('id') id: string) {
    return this.nursingRepo.deleteNursingNote(RequestContext.getTenantId() || 'system', id);
  }

  @Get('nursing/alerts')
  @RequirePermissions('clinic:dashboard:read')
  listCriticalAlerts() {
    return this.nursingRepo.listCriticalAlerts(RequestContext.getTenantId() || 'system');
  }

  @Patch('nursing/alerts/:id/acknowledge')
  @RequirePermissions('clinic:dashboard:read')
  acknowledgeAlert(@Param('id') id: string, @Body() body: { actorName?: string }) {
    return this.nursingRepo.acknowledgeAlert(RequestContext.getTenantId() || 'system', id, body.actorName || 'Nursing Staff');
  }
}
