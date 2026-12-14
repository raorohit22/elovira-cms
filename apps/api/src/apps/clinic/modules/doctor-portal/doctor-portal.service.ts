/**
 * @fileoverview Doctor Portal Operations & Clinical Workstation Service (Module 29)
 * @module apps/clinic/modules/doctor-portal/doctor-portal.service
 * @description
 * Implements business logic for:
 * - Provider dashboard analytics, upcoming patient callout, and trend telemetry
 * - Daily appointment schedule, status progression, and cancellation management
 * - Electronic prescription generation and pharmacy dispensing records
 * - Weekly consultation hours and break period availability planning
 * - Appointment request triage (Accept/Decline)
 * - Patient satisfaction reviews and doctor response communications
 *
 * @enterprise-standard Clean Architecture Service Layer
 */

import { ForbiddenException, Injectable, Logger, Optional } from '@nestjs/common';
import { RequestContext } from '../../../../common/context/request-context';
import { hasAnyPermission } from '../../../../common/utils/permission-matcher';
import {
  DoctorPortalRepository,
  DoctorDashboardDto,
  DoctorAppointmentItemDto,
  DoctorPrescriptionItemDto,
  DoctorReviewItemDto,
  DoctorLeaveRecordDto,
} from '../../repositories/doctor-portal.repository';

@Injectable()
export class DoctorPortalService {
  private readonly logger = new Logger(DoctorPortalService.name);

  constructor(@Optional() private readonly repository?: DoctorPortalRepository) {}

  private hasOversightAccess(): boolean {
    const user = RequestContext.getUser();
    if (!user) return true;
    return Boolean(
      user.isSuperAdmin
      || hasAnyPermission(user.permissions || [], [
        '*',
        'clinic:*',
        'clinic:practitioners:read',
        'clinic:dashboard:read',
      ]),
    );
  }

  /** Enforces server-side practitioner scoping so doctors cannot view or mutate peers' portals. */
  private async resolveAuthorizedDoctorId(
    tenantId: string,
    requestedDoctorId?: string,
  ): Promise<string | undefined> {
    const user = RequestContext.getUser();
    if (!user || this.hasOversightAccess()) {
      return requestedDoctorId;
    }

    const ownPractitionerId = await this.repository?.findPractitionerIdByUser(tenantId, user.id);
    if (!ownPractitionerId) {
      throw new ForbiddenException('Access denied: no linked practitioner record for this account');
    }
    if (requestedDoctorId && requestedDoctorId !== ownPractitionerId) {
      throw new ForbiddenException('Access denied: practitioners may only access their own portal records');
    }
    return ownPractitionerId;
  }

  async getDashboard(tenantId: string, doctorId?: string): Promise<DoctorDashboardDto> {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getDoctorDashboard(tenantId, authorizedId);
  }

  async getAppointments(tenantId: string, doctorId?: string, status?: string, search?: string): Promise<DoctorAppointmentItemDto[]> {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getDoctorAppointments(tenantId, authorizedId, status, search);
  }

  async updateAppointmentStatus(tenantId: string, appointmentId: string, status: string): Promise<{ success: boolean }> {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId);
    if (authorizedId && !(await this.repository!.isAppointmentOwnedByPractitioner(tenantId, appointmentId, authorizedId))) {
      throw new ForbiddenException('Access denied: appointment is assigned to another practitioner');
    }
    const ok = await this.repository!.updateAppointmentStatus(tenantId, appointmentId, status);
    return { success: ok };
  }

  async getPrescriptions(tenantId: string, doctorId?: string, search?: string): Promise<DoctorPrescriptionItemDto[]> {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getDoctorPrescriptions(tenantId, authorizedId, search);
  }

  async getSchedule(tenantId: string, doctorId?: string) {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getDoctorSchedule(tenantId, authorizedId);
  }

  async saveSchedule(tenantId: string, doctorId: string | undefined, payload: { clinic?: string; slotDuration?: string; days: Array<{ day: string; enabled: boolean; startTime: string; endTime: string }> }) {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    const ok = await this.repository!.saveDoctorSchedule(tenantId, authorizedId, payload);
    return { success: ok, message: 'Doctor schedule successfully saved' };
  }

  async getRequests(tenantId: string, doctorId?: string) {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getAppointmentRequests(tenantId, authorizedId);
  }

  async triageRequest(tenantId: string, appointmentId: string, action: 'ACCEPT' | 'DECLINE') {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId);
    if (authorizedId && !(await this.repository!.isAppointmentOwnedByPractitioner(tenantId, appointmentId, authorizedId))) {
      throw new ForbiddenException('Access denied: appointment request belongs to another practitioner');
    }
    const ok = await this.repository!.triageAppointmentRequest(tenantId, appointmentId, action);
    return { success: ok, message: `Request successfully ${action.toLowerCase()}ed` };
  }

  async getReviews(tenantId: string, doctorId?: string) {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getDoctorReviews(tenantId, authorizedId);
  }

  async replyToReview(tenantId: string, reviewId: string, replyText: string) {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId);
    if (authorizedId && !(await this.repository!.isReviewOwnedByPractitioner(tenantId, reviewId, authorizedId))) {
      throw new ForbiddenException('Access denied: review belongs to another practitioner');
    }
    const ok = await this.repository!.replyToReview(tenantId, reviewId, replyText);
    return { success: ok, message: 'Review reply recorded successfully' };
  }

  async getLeaves(tenantId: string, doctorId?: string): Promise<{ balances: { medical: number; casual: number; annual: number; other: number }; leaves: DoctorLeaveRecordDto[] }> {
    const authorizedId = await this.resolveAuthorizedDoctorId(tenantId, doctorId);
    return this.repository!.getDoctorLeaves(tenantId, authorizedId);
  }

  async applyLeave(tenantId: string, dto: { leaveType: string; from: string; to: string; days?: number; reason: string }) {
    return this.repository!.applyDoctorLeave(tenantId, dto);
  }
}
