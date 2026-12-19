/**
 * @fileoverview Enterprise Security Center, IP Access Control & Activity Forensics REST Controller
 * @module modules/security-ops/controllers/security-center.controller
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Optional,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireAnyPermission, RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import { AuditService } from '../../audit/audit.service';
import { CsvExporterService } from '../../documents/engine/csv-exporter.service';
import { buildContentDisposition } from '../../documents/engine/content-disposition.helper';
import { recordDocumentAudit } from '../../documents/services/document-audit.helper';
import {
  AccountActionReasonDto,
  CreateAccessPolicyDto,
  CreateEnterpriseIpRuleDto,
  InvestigateEventDto,
  PreviewIpImpactDto,
  SuspendUserDto,
  UnblockIpRuleDto,
  UpdateDetectionRuleDto,
  UpdateEnterpriseIpRuleDto,
  UpdateGlobalSecuritySettingsDto,
} from '../dtos/security-center.dto';
import { SecurityCenterService } from '../services/security-center.service';

@ApiTags('Security Center & IP Access Control')
@ApiBearerAuth()
@Controller('security')
export class SecurityCenterController {
  private readonly csvFallback = new CsvExporterService();

  constructor(
    private readonly securityCenter: SecurityCenterService,
    @Optional() private readonly csvExporter?: CsvExporterService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  @Get('dashboard')
  @RequirePermissions('security.dashboard.read')
  @ApiOperation({ summary: 'Get security dashboard telemetry, top IPs, active blocks, and suspicious events' })
  getDashboard(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.securityCenter.getDashboard(tenantId || user.tenantId || 'system');
  }

  @Get('users')
  @RequirePermissions('security.users.read')
  @ApiOperation({ summary: 'List clinic staff and user accounts with current IP, sessions, devices, and risk flags' })
  listUsers(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('branchId') branchId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.securityCenter.listUsers(tenantId || user.tenantId || 'system', {
      search,
      status,
      branchId,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 25,
    });
  }

  @Get('users/:id/security-profile')
  @RequirePermissions('security.users.read')
  @ApiOperation({ summary: 'Inspect comprehensive user security profile, IP history, active sessions, devices & restrictions' })
  getUserProfile(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.securityCenter.getUserSecurityProfile(tenantId || user.tenantId || 'system', id);
  }

  @Get('users/:id/activity')
  @RequirePermissions('security.activity.read')
  @ApiOperation({ summary: 'Get filterable authentication and IP activity timeline for a specific user' })
  getUserActivity(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Query('ipAddress') ipAddress?: string,
    @Query('eventType') eventType?: string,
    @Query('status') status?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.securityCenter.listActivity(tenantId || user.tenantId || 'system', {
      userId: id,
      ipAddress,
      eventType,
      status,
      from,
      to,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 25,
    });
  }

  @Get('users/:id/ip-history')
  @RequirePermissions('security.activity.read')
  @ApiOperation({ summary: 'List aggregated IP addresses observed for a user' })
  async getUserIpHistory(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    const profile = await this.securityCenter.getUserSecurityProfile(tenantId || user.tenantId || 'system', id);
    return profile.ipHistory;
  }

  @Get('users/:id/devices')
  @RequirePermissions('security.devices.read')
  @ApiOperation({ summary: 'List browsers and devices registered for a user' })
  getUserDevices(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.securityCenter.listDevices(tenantId || user.tenantId || 'system', id);
  }

  @Get('activity')
  @RequirePermissions('security.activity.read')
  @ApiOperation({ summary: 'Search global tenant login, session, IP, and security event timeline' })
  listGlobalActivity(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('userId') userId?: string,
    @Query('ipAddress') ipAddress?: string,
    @Query('eventType') eventType?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.securityCenter.listActivity(tenantId || user.tenantId || 'system', {
      userId,
      ipAddress,
      eventType,
      status,
      search,
      branchId,
      from,
      to,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 25,
    });
  }

  @Get('ip-rules')
  @RequirePermissions('security.ip.read')
  @ApiOperation({ summary: 'List active, scheduled, expired, and unblocked IP/CIDR rules' })
  listIpRules(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('includeInactive') includeInactive?: string,
  ) {
    return this.securityCenter.listIpRules(tenantId || user.tenantId || 'system', includeInactive === 'true');
  }

  @Post('ip-rules/preview-impact')
  @RequirePermissions('security.ip.read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Preview affected clinic users sharing an IP/CIDR and verify admin lockout safety' })
  previewImpact(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: PreviewIpImpactDto) {
    return this.securityCenter.previewIpImpact(tenantId || user.tenantId || 'system', dto);
  }

  @Post('ip-rules')
  @RequireAnyPermission('security.ip.block', 'security.ip.manage', 'security.network.manage')
  @ApiOperation({ summary: 'Create single IP, CIDR range, or allowlist rule with duration and scope controls' })
  createIpRule(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CreateEnterpriseIpRuleDto) {
    return this.securityCenter.createIpRule(tenantId || user.tenantId || 'system', user.id, dto);
  }

  @Patch('ip-rules/:id')
  @RequirePermissions('security.ip.manage')
  @ApiOperation({ summary: 'Update or approve an IP/CIDR access rule' })
  updateIpRule(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateEnterpriseIpRuleDto,
  ) {
    return this.securityCenter.updateIpRule(tenantId || user.tenantId || 'system', user.id, id, dto);
  }

  @Post('ip-rules/:id/unblock')
  @RequireAnyPermission('security.ip.unblock', 'security.ip.manage')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Unblock or cancel a scheduled IP block while preserving audit trail' })
  unblockIpRule(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UnblockIpRuleDto,
  ) {
    return this.securityCenter.unblockIpRule(tenantId || user.tenantId || 'system', user.id, id, dto);
  }

  @Delete('ip-rules/:id')
  @RequirePermissions('security.ip.manage')
  @ApiOperation({ summary: 'Permanently delete an IP rule record' })
  async deleteIpRule(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    await this.securityCenter.deleteIpRule(tenantId || user.tenantId || 'system', user.id, id);
    return { success: true };
  }

  @Get('networks')
  @RequirePermissions('security.network.read')
  @ApiOperation({ summary: 'List registered trusted clinic and branch CIDR networks' })
  listTrustedNetworks(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.securityCenter.listIpRules(tenantId || user.tenantId || 'system', true, 'trusted_network');
  }

  @Post('networks')
  @RequirePermissions('security.network.manage')
  @ApiOperation({ summary: 'Register a trusted clinic or office CIDR network' })
  createTrustedNetwork(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CreateEnterpriseIpRuleDto) {
    return this.securityCenter.createIpRule(tenantId || user.tenantId || 'system', user.id, {
      ...dto,
      action: 'allow',
      ruleMode: 'trusted_network',
    });
  }

  @Get('policies')
  @RequirePermissions('security.policy.read')
  @ApiOperation({ summary: 'Get global security settings and conditional access policies' })
  async getPolicies(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    const tid = tenantId || user.tenantId || 'system';
    const [globalSettings, rules] = await Promise.all([
      this.securityCenter.getGlobalSettings(tid),
      this.securityCenter.listPolicies(tid),
    ]);
    return { globalSettings, rules };
  }

  @Put('policies/global')
  @RequirePermissions('security.policy.manage')
  @ApiOperation({ summary: 'Configure organization-wide allowlist enforcement, lockout protection, and log retention' })
  updateGlobalPolicy(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateGlobalSecuritySettingsDto,
  ) {
    return this.securityCenter.updateGlobalSettings(tenantId || user.tenantId || 'system', user.id, dto);
  }

  @Post('policies')
  @RequirePermissions('security.policy.manage')
  @ApiOperation({ summary: 'Create a conditional network/role/branch/time access policy' })
  createPolicy(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAccessPolicyDto) {
    return this.securityCenter.createPolicy(tenantId || user.tenantId || 'system', user.id, dto);
  }

  @Patch('policies/:id')
  @RequirePermissions('security.policy.manage')
  @ApiOperation({ summary: 'Update a conditional access policy' })
  updatePolicy(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: Partial<CreateAccessPolicyDto>,
  ) {
    return this.securityCenter.updatePolicy(tenantId || user.tenantId || 'system', user.id, id, dto);
  }

  @Delete('policies/:id')
  @RequirePermissions('security.policy.manage')
  @ApiOperation({ summary: 'Delete a conditional access policy' })
  async deletePolicy(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    await this.securityCenter.deletePolicy(tenantId || user.tenantId || 'system', user.id, id);
    return { success: true };
  }

  @Get('devices')
  @RequirePermissions('security.devices.read')
  @ApiOperation({ summary: 'List registered browsers and devices across organization staff' })
  listDevices(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Query('userId') userId?: string) {
    return this.securityCenter.listDevices(tenantId || user.tenantId || 'system', userId);
  }

  @Post('devices/:id/trust')
  @RequirePermissions('security.devices.manage')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark a registered browser/device as trusted' })
  trustDevice(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.securityCenter.setDeviceTrust(tenantId || user.tenantId || 'system', user.id, id, true);
  }

  @Post('devices/:id/untrust')
  @RequirePermissions('security.devices.manage')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark a registered browser/device as untrusted' })
  untrustDevice(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.securityCenter.setDeviceTrust(tenantId || user.tenantId || 'system', user.id, id, false);
  }

  @Delete('devices/:id')
  @RequirePermissions('security.devices.manage')
  @ApiOperation({ summary: 'Remove a registered device entry' })
  async removeDevice(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    await this.securityCenter.deleteDevice(tenantId || user.tenantId || 'system', user.id, id);
    return { success: true };
  }

  @Get('events')
  @RequirePermissions('security.events.read')
  @ApiOperation({ summary: 'List detected suspicious security events and alerts' })
  listEvents(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('severity') severity?: string,
    @Query('status') status?: string,
  ) {
    return this.securityCenter.listEvents(tenantId || user.tenantId || 'system', { severity, status });
  }

  @Patch('events/:id/investigate')
  @RequirePermissions('security.investigation.manage')
  @ApiOperation({ summary: 'Update investigation triage status and findings for a security event' })
  investigateEvent(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: InvestigateEventDto,
  ) {
    return this.securityCenter.investigateEvent(tenantId || user.tenantId || 'system', user.id, id, dto);
  }

  @Get('detection-rules')
  @RequirePermissions('security.events.read')
  @ApiOperation({ summary: 'List configurable suspicious login/IP detection rules' })
  listDetectionRules(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.securityCenter.listDetectionRules(tenantId || user.tenantId || 'system');
  }

  @Put('detection-rules/:key')
  @RequirePermissions('security.investigation.manage')
  @ApiOperation({ summary: 'Configure threshold, window, severity, or optional auto-block for a detection rule' })
  updateDetectionRule(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('key') key: string,
    @Body() dto: UpdateDetectionRuleDto,
  ) {
    return this.securityCenter.updateDetectionRule(tenantId || user.tenantId || 'system', user.id, key, dto);
  }

  @Post('users/:id/suspend')
  @RequirePermissions('security.accounts.suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Temporarily suspend or permanently deactivate a user account and revoke active sessions' })
  suspendUser(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: SuspendUserDto,
  ) {
    return this.securityCenter.suspendUser(tenantId || user.tenantId || 'system', user.id, id, dto);
  }

  @Post('users/:id/restore')
  @RequirePermissions('security.accounts.restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restore a suspended or locked user account to active access' })
  restoreUser(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: AccountActionReasonDto,
  ) {
    return this.securityCenter.restoreUser(tenantId || user.tenantId || 'system', user.id, id, dto.reason);
  }

  @Post('users/:id/unlock')
  @RequirePermissions('security.accounts.restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Clear failed-login lockout counters for a user account' })
  unlockUser(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: AccountActionReasonDto,
  ) {
    return this.securityCenter.unlockUser(tenantId || user.tenantId || 'system', user.id, id, dto.reason);
  }

  @Post('users/:id/force-password-reset')
  @RequirePermissions('security.accounts.suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Require user to rotate password on their next API interaction' })
  forcePasswordReset(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: AccountActionReasonDto,
  ) {
    return this.securityCenter.forcePasswordReset(tenantId || user.tenantId || 'system', user.id, id, dto.reason);
  }

  @Post('users/:id/revoke-sessions')
  @RequirePermissions('security.sessions.revoke')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Terminate all active sessions for a specific user' })
  revokeAllUserSessions(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: AccountActionReasonDto,
  ) {
    return this.securityCenter.revokeAllUserSessions(tenantId || user.tenantId || 'system', user.id, id, dto.reason);
  }

  @Delete('sessions/:sid')
  @RequirePermissions('security.sessions.revoke')
  @ApiOperation({ summary: 'Terminate a single active user session by session ID' })
  revokeSingleSession(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('sid') sid: string,
    @Query('reason') reason = 'Terminated by security administrator',
  ) {
    return this.securityCenter.revokeSingleSession(tenantId || user.tenantId || 'system', user.id, sid, reason);
  }

  @Get('audit')
  @RequirePermissions('security.audit.read')
  @ApiOperation({ summary: 'Inspect persisted security and IAM audit log records' })
  listSecurityAudit(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.securityCenter.listSecurityAuditLogs(tenantId || user.tenantId || 'system');
  }

  @Get('audit/export')
  @RequirePermissions('security.audit.read')
  @ApiOperation({ summary: 'Export persisted security audit log records as hardened RFC 4180 CSV' })
  async exportSecurityAudit(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const resolvedTenant = tenantId || user.tenantId || 'system';
    const logs = await this.securityCenter.listSecurityAuditLogs(resolvedTenant);
    const exporter = this.csvExporter || this.csvFallback;
    const buffer = exporter.generateCsvBuffer(
      [
        { key: 'id', header: 'ID', type: 'text' },
        { key: 'timestamp', header: 'Timestamp', type: 'datetime' },
        { key: 'actorId', header: 'Actor ID', type: 'text' },
        { key: 'action', header: 'Action', type: 'text' },
        { key: 'resource', header: 'Resource', type: 'text' },
        { key: 'resourceId', header: 'Resource ID', type: 'text' },
        { key: 'ipAddress', header: 'IP Address', type: 'text' },
        { key: 'userAgent', header: 'User Agent', type: 'text' },
      ],
      logs.map((l) => ({
        id: l.id,
        timestamp: l.createdAt.toISOString(),
        actorId: l.actorId,
        action: l.action,
        resource: l.resource,
        resourceId: l.resourceId || '',
        ipAddress: l.ipAddress || '',
        userAgent: l.userAgent || '',
      })),
      { includeBom: true },
    );

    await recordDocumentAudit(this.auditService, {
      tenantId: resolvedTenant,
      actorId: user?.id || 'system',
      action: 'DOCUMENT_EXPORTED_CSV',
      documentType: 'security_audit_report',
      format: 'csv',
      rowCount: logs.length,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', 'elovira-security-audit.csv'));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  }
}
