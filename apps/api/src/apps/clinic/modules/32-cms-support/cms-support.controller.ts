/**
 * @fileoverview CMS Content & Support Desk Controllers (Module 32)
 * @module apps/clinic/modules/32-cms-support/cms-support.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CmsRepository } from './cms.repository';
import { SupportRepository } from './support.repository';

@ApiTags('Clinic: 32. CMS & Content Studio')
@ApiBearerAuth()
@Controller('clinic/cms')
export class CmsController {
  constructor(private readonly cmsRepo: CmsRepository) {}

  @Get('blogs')
  @RequirePermissions('clinic:dashboard:read')
  listBlogs() {
    return this.cmsRepo.listBlogs(RequestContext.getTenantId() || 'system');
  }

  @Get('blogs/:id')
  @RequirePermissions('clinic:dashboard:read')
  getBlog(@Param('id') id: string) {
    return this.cmsRepo.getBlog(RequestContext.getTenantId() || 'system', id);
  }

  @Post('blogs')
  @RequirePermissions('clinic:dashboard:read')
  createBlog(@Body() body: Record<string, unknown>) {
    return this.cmsRepo.createBlog(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('blogs/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateBlog(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.cmsRepo.updateBlog(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('blogs/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteBlog(@Param('id') id: string) {
    return this.cmsRepo.deleteBlog(RequestContext.getTenantId() || 'system', id);
  }

  @Get('blog-categories')
  @RequirePermissions('clinic:dashboard:read')
  listBlogCategories() {
    return this.cmsRepo.listBlogCategories(RequestContext.getTenantId() || 'system');
  }

  @Post('blog-categories')
  @RequirePermissions('clinic:dashboard:read')
  createBlogCategory(@Body() body: { name: string; description?: string; status?: string }) {
    return this.cmsRepo.createBlogCategory(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('blog-categories/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateBlogCategory(@Param('id') id: string, @Body() body: { name?: string; description?: string; status?: string }) {
    return this.cmsRepo.updateBlogCategory(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('blog-categories/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteBlogCategory(@Param('id') id: string) {
    return this.cmsRepo.deleteBlogCategory(RequestContext.getTenantId() || 'system', id);
  }

  @Get('blog-comments')
  @RequirePermissions('clinic:dashboard:read')
  listBlogComments() {
    return this.cmsRepo.listBlogComments(RequestContext.getTenantId() || 'system');
  }

  @Patch('blog-comments/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateBlogComment(@Param('id') id: string, @Body() body: { status: string }) {
    return this.cmsRepo.updateBlogCommentStatus(RequestContext.getTenantId() || 'system', id, body.status);
  }

  @Delete('blog-comments/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteBlogComment(@Param('id') id: string) {
    return this.cmsRepo.deleteBlogComment(RequestContext.getTenantId() || 'system', id);
  }

  @Get('faqs')
  @RequirePermissions('clinic:dashboard:read')
  listFaqs() {
    return this.cmsRepo.listFaqs(RequestContext.getTenantId() || 'system');
  }

  @Post('faqs')
  @RequirePermissions('clinic:dashboard:read')
  createFaq(@Body() body: { question: string; answer: string; category?: string; status?: string }) {
    return this.cmsRepo.createFaq(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('faqs/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateFaq(@Param('id') id: string, @Body() body: { question?: string; answer?: string; category?: string; status?: string }) {
    return this.cmsRepo.updateFaq(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('faqs/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteFaq(@Param('id') id: string) {
    return this.cmsRepo.deleteFaq(RequestContext.getTenantId() || 'system', id);
  }

  @Get('pages')
  @RequirePermissions('clinic:dashboard:read')
  listPages() {
    return this.cmsRepo.listPages(RequestContext.getTenantId() || 'system');
  }

  @Post('pages')
  @RequirePermissions('clinic:dashboard:read')
  createPage(@Body() body: Record<string, unknown>) {
    return this.cmsRepo.createPage(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('pages/:id')
  @RequirePermissions('clinic:dashboard:read')
  updatePage(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.cmsRepo.updatePage(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('pages/:id')
  @RequirePermissions('clinic:dashboard:read')
  deletePage(@Param('id') id: string) {
    return this.cmsRepo.deletePage(RequestContext.getTenantId() || 'system', id);
  }

  @Get('testimonials')
  @RequirePermissions('clinic:dashboard:read')
  listTestimonials() {
    return this.cmsRepo.listTestimonials(RequestContext.getTenantId() || 'system');
  }

  @Post('testimonials')
  @RequirePermissions('clinic:dashboard:read')
  createTestimonial(@Body() body: Record<string, unknown>) {
    return this.cmsRepo.createTestimonial(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('testimonials/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateTestimonial(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.cmsRepo.updateTestimonial(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('testimonials/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteTestimonial(@Param('id') id: string) {
    return this.cmsRepo.deleteTestimonial(RequestContext.getTenantId() || 'system', id);
  }

  @Get('gallery')
  @RequirePermissions('clinic:dashboard:read')
  listGallery() {
    return this.cmsRepo.listGallery(RequestContext.getTenantId() || 'system');
  }

  @Post('gallery')
  @RequirePermissions('clinic:dashboard:read')
  createGalleryItem(@Body() body: { title: string; category: string; src: string }) {
    return this.cmsRepo.createGalleryItem(RequestContext.getTenantId() || 'system', body);
  }

  @Delete('gallery/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteGalleryItem(@Param('id') id: string) {
    return this.cmsRepo.deleteGalleryItem(RequestContext.getTenantId() || 'system', id);
  }

  @Get('pricing')
  @RequirePermissions('clinic:dashboard:read')
  listPricingPlans() {
    return this.cmsRepo.listPricingPlans(RequestContext.getTenantId() || 'system');
  }
}

@ApiTags('Clinic: 32b. Support & Announcements')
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
  @RequirePermissions('clinic:dashboard:read')
  createAnnouncement(@Body() body: { title: string; content: string; type?: string; status?: string }) {
    return this.supportRepo.createAnnouncement(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('announcements/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateAnnouncement(@Param('id') id: string, @Body() body: { title?: string; content?: string; type?: string; status?: string }) {
    return this.supportRepo.updateAnnouncement(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('announcements/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteAnnouncement(@Param('id') id: string) {
    return this.supportRepo.deleteAnnouncement(RequestContext.getTenantId() || 'system', id);
  }

  @Get('contact-messages')
  @RequirePermissions('clinic:dashboard:read')
  listContactMessages() {
    return this.supportRepo.listContactMessages(RequestContext.getTenantId() || 'system');
  }

  @Post('contact-messages')
  @RequirePermissions('clinic:dashboard:read')
  createContactMessage(@Body() body: { name: string; phone?: string; email: string; message: string; avatar?: string }) {
    return this.supportRepo.createContactMessage(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('contact-messages/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateContactMessage(@Param('id') id: string, @Body() body: { name?: string; phone?: string; email?: string; message?: string; avatar?: string }) {
    return this.supportRepo.updateContactMessage(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('contact-messages/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteContactMessage(@Param('id') id: string) {
    return this.supportRepo.deleteContactMessage(RequestContext.getTenantId() || 'system', id);
  }

  @Get('newsletters')
  @RequirePermissions('clinic:dashboard:read')
  listNewsletters() {
    return this.supportRepo.listNewsletters(RequestContext.getTenantId() || 'system');
  }

  @Post('newsletters')
  @RequirePermissions('clinic:dashboard:read')
  createNewsletter(@Body() body: { email: string; status?: string }) {
    return this.supportRepo.createNewsletter(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('newsletters/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateNewsletter(@Param('id') id: string, @Body() body: { email?: string; status?: string }) {
    return this.supportRepo.updateNewsletter(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('newsletters/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteNewsletter(@Param('id') id: string) {
    return this.supportRepo.deleteNewsletter(RequestContext.getTenantId() || 'system', id);
  }

  @Get('tickets')
  @RequirePermissions('clinic:dashboard:read')
  listTickets() {
    return this.supportRepo.listTickets(RequestContext.getTenantId() || 'system');
  }

  @Post('tickets')
  @RequirePermissions('clinic:dashboard:read')
  createTicket(@Body() body: Record<string, unknown>) {
    return this.supportRepo.createTicket(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('tickets/:id')
  @RequirePermissions('clinic:dashboard:read')
  updateTicket(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.supportRepo.updateTicket(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('tickets/:id')
  @RequirePermissions('clinic:dashboard:read')
  deleteTicket(@Param('id') id: string) {
    return this.supportRepo.deleteTicket(RequestContext.getTenantId() || 'system', id);
  }
}
