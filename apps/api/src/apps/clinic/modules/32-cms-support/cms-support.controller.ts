/**
 * @fileoverview Support Desk Controller (Module 32)
 * @module apps/clinic/modules/32-cms-support/cms-support.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { SupportRepository } from './support.repository';

@ApiTags('Clinic: 32. Support & Announcements')
@ApiBearerAuth()
@Controller('clinic/support')
export class SupportController {
  constructor(private readonly supportRepo: SupportRepository) {}

  @Get('announcements')
  @RequirePermissions('clinic:dashboard:read')
  listAnnouncements() {
    return this.supportRepo.listAnnouncements(RequestContext.getTenantId() || 'system');
  }

  @Post('announcements')
  @RequirePermissions('clinic:support:write')
  createAnnouncement(@Body() body: { title: string; content: string; type?: string; status?: string }) {
    return this.supportRepo.createAnnouncement(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('announcements/:id')
  @RequirePermissions('clinic:support:write')
  updateAnnouncement(@Param('id') id: string, @Body() body: { title?: string; content?: string; type?: string; status?: string }) {
    return this.supportRepo.updateAnnouncement(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('announcements/:id')
  @RequirePermissions('clinic:support:write')
  deleteAnnouncement(@Param('id') id: string) {
    return this.supportRepo.deleteAnnouncement(RequestContext.getTenantId() || 'system', id);
  }

  @Get('contact-messages')
  @RequirePermissions('clinic:dashboard:read')
  listContactMessages() {
    return this.supportRepo.listContactMessages(RequestContext.getTenantId() || 'system');
  }

  @Post('contact-messages')
  @RequirePermissions('clinic:support:write')
  createContactMessage(@Body() body: { name: string; phone?: string; email: string; message: string; avatar?: string }) {
    return this.supportRepo.createContactMessage(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('contact-messages/:id')
  @RequirePermissions('clinic:support:write')
  updateContactMessage(@Param('id') id: string, @Body() body: { name?: string; phone?: string; email?: string; message?: string; avatar?: string }) {
    return this.supportRepo.updateContactMessage(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('contact-messages/:id')
  @RequirePermissions('clinic:support:write')
  deleteContactMessage(@Param('id') id: string) {
    return this.supportRepo.deleteContactMessage(RequestContext.getTenantId() || 'system', id);
  }

  @Get('newsletters')
  @RequirePermissions('clinic:dashboard:read')
  listNewsletters() {
    return this.supportRepo.listNewsletters(RequestContext.getTenantId() || 'system');
  }

  @Post('newsletters')
  @RequirePermissions('clinic:support:write')
  createNewsletter(@Body() body: { email: string; status?: string }) {
    return this.supportRepo.createNewsletter(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('newsletters/:id')
  @RequirePermissions('clinic:support:write')
  updateNewsletter(@Param('id') id: string, @Body() body: { email?: string; status?: string }) {
    return this.supportRepo.updateNewsletter(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('newsletters/:id')
  @RequirePermissions('clinic:support:write')
  deleteNewsletter(@Param('id') id: string) {
    return this.supportRepo.deleteNewsletter(RequestContext.getTenantId() || 'system', id);
  }

  @Get('tickets')
  @RequirePermissions('clinic:dashboard:read')
  listTickets() {
    return this.supportRepo.listTickets(RequestContext.getTenantId() || 'system');
  }

  @Post('tickets')
  @RequirePermissions('clinic:support:write')
  createTicket(@Body() body: Record<string, unknown>) {
    return this.supportRepo.createTicket(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('tickets/:id')
  @RequirePermissions('clinic:support:write')
  updateTicket(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.supportRepo.updateTicket(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('tickets/:id')
  @RequirePermissions('clinic:support:write')
  deleteTicket(@Param('id') id: string) {
    return this.supportRepo.deleteTicket(RequestContext.getTenantId() || 'system', id);
  }
}
