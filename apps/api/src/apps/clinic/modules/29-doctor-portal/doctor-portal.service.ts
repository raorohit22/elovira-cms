/**
 * @fileoverview Doctor Portal Operations & Clinical Workstation Service (Module 29)
 * @module apps/clinic/modules/29-doctor-portal/doctor-portal.service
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

import { Injectable, Logger, Optional } from '@nestjs/common';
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

  async getDashboard(tenantId: string, doctorId?: string): Promise<DoctorDashboardDto> {
    return this.repository.getDoctorDashboard(tenantId, doctorId);
  }

  async getAppointments(tenantId: string, doctorId?: string, status?: string, search?: string): Promise<DoctorAppointmentItemDto[]> {
    return this.repository.getDoctorAppointments(tenantId, doctorId, status, search);
  }

  async updateAppointmentStatus(tenantId: string, appointmentId: string, status: string): Promise<{ success: boolean }> {
    const ok = await this.repository.updateAppointmentStatus(tenantId, appointmentId, status);
    return { success: ok };
  }

  async getPrescriptions(tenantId: string, doctorId?: string, search?: string): Promise<DoctorPrescriptionItemDto[]> {
    return this.repository.getDoctorPrescriptions(tenantId, doctorId, search);
  }

  async getSchedule(tenantId: string, doctorId?: string) {
    return this.repository.getDoctorSchedule(tenantId, doctorId);
  }

  async saveSchedule(tenantId: string, doctorId: string | undefined, payload: { clinic?: string; slotDuration?: string; days: Array<{ day: string; enabled: boolean; startTime: string; endTime: string }> }) {
    const ok = await this.repository.saveDoctorSchedule(tenantId, doctorId, payload);
    return { success: ok, message: 'Doctor schedule successfully saved' };
  }

  async getRequests(tenantId: string, doctorId?: string) {
    return this.repository.getAppointmentRequests(tenantId, doctorId);
  }

  async triageRequest(tenantId: string, appointmentId: string, action: 'ACCEPT' | 'DECLINE') {
    const ok = await this.repository.triageAppointmentRequest(tenantId, appointmentId, action);
    return { success: ok, message: `Request successfully ${action.toLowerCase()}ed` };
  }

  async getReviews(tenantId: string, doctorId?: string) {
    return this.repository.getDoctorReviews(tenantId, doctorId);
  }

  async replyToReview(tenantId: string, reviewId: string, replyText: string) {
    const ok = await this.repository.replyToReview(tenantId, reviewId, replyText);
    return { success: ok, message: 'Review reply recorded successfully' };
  }

  async getLeaves(tenantId: string, doctorId?: string): Promise<{ balances: { medical: number; casual: number; annual: number; other: number }; leaves: DoctorLeaveRecordDto[] }> {
    return this.repository.getDoctorLeaves(tenantId, doctorId);
  }

  async applyLeave(tenantId: string, dto: { leaveType: string; from: string; to: string; days?: number; reason: string }) {
    return this.repository.applyDoctorLeave(tenantId, dto);
  }
}
