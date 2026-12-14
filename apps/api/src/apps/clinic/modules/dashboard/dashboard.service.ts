import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, Optional } from '@nestjs/common';
import type {
  AdminDashboardTelemetry,
  NurseDashboardTelemetry,
  PharmacistDashboardTelemetry,
  ReceptionistDashboardTelemetry,
  UnifiedDashboardPreferences,
  UnifiedDashboardTelemetry,
} from '@elovira/contracts';
import { AuthenticatedUser } from '../../../../common/types/auth.types';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicDashboardRepository } from '../../repositories/clinic-dashboard.repository';
import { RoleTelemetryRepository } from '../../repositories/role-telemetry.repository';
import { UnifiedDashboardRepository } from '../../repositories/unified-dashboard.repository';
import {
  buildDefaultWidgetLayout,
  resolveAuthorizedSections,
  resolveAvailableViews,
} from './dashboard-authorization.helper';
import type {
  SaveDashboardPreferencesDto,
  UnifiedDashboardQueryDto,
} from './dashboard.dto';
import { ClinicDashboardMetrics } from '../../clinic.types';

@Injectable()
export class DashboardService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly adminTelemetryRepo?: ClinicDashboardRepository,
    @Optional() private readonly roleTelemetryRepo?: RoleTelemetryRepository,
    @Optional() private readonly unifiedRepo?: UnifiedDashboardRepository,
  ) {}

  async getMetrics(tenantId: string): Promise<ClinicDashboardMetrics> {
    if (this.repository) {
      return this.repository.getDashboardMetrics(tenantId);
    }
    if (this.memory) {
      let revenue = 0;
      for (const inv of this.memory.invoices.values()) {
        if (inv.tenantId === tenantId) revenue += inv.paidAmount || 0;
      }
      const completed = Array.from(this.memory.encounters.values()).filter(
        (e) => e.tenantId === tenantId && e.status === 'FINALIZED',
      ).length;
      return {
        todayAppointmentsCount: Array.from(this.memory.appointments.values()).filter((a) => a.tenantId === tenantId).length,
        waitingPatientsCount: Array.from(this.memory.queue.values()).filter(
          (q) => q.tenantId === tenantId && q.status === 'WAITING',
        ).length,
        activeConsultationsCount: Array.from(this.memory.encounters.values()).filter(
          (e) => e.tenantId === tenantId && e.status === 'IN_PROGRESS',
        ).length,
        completedConsultationsCount: completed,
        todayRevenueAmount: revenue,
        outstandingInvoicesAmount: 0,
        pendingLabOrdersCount: Array.from(this.memory.labOrders.values()).filter(
          (l) => l.tenantId === tenantId && l.status === 'ORDERED',
        ).length,
        pendingFollowupsCount: Array.from(this.memory.followUps.values()).filter((f) => f.tenantId === tenantId).length,
        timestamp: new Date().toISOString(),
      };
    }
    return {
      todayAppointmentsCount: 0,
      waitingPatientsCount: 0,
      activeConsultationsCount: 0,
      completedConsultationsCount: 0,
      todayRevenueAmount: 0,
      outstandingInvoicesAmount: 0,
      pendingLabOrdersCount: 0,
      pendingFollowupsCount: 0,
      timestamp: new Date().toISOString(),
    };
  }

  async getAdminTelemetry(tenantId: string): Promise<AdminDashboardTelemetry> {
    if (this.adminTelemetryRepo) {
      return this.adminTelemetryRepo.getAdminTelemetry(tenantId);
    }
    const base = await this.getMetrics(tenantId);
    const emptySeries = { categories: [], total: [], completed: [], cancelled: [] };
    return {
      ...base,
      kpis: {
        doctors: { value: 0, trendPercent: 0, sparkline: [0, 0, 0, 0, 0, 0, 0] },
        patients: { value: 0, trendPercent: 0, sparkline: [0, 0, 0, 0, 0, 0, 0] },
        appointments: { value: base.todayAppointmentsCount, trendPercent: 0, sparkline: [0, 0, 0, 0, 0, 0, 0] },
        revenue: { value: base.todayRevenueAmount, trendPercent: 0, sparkline: [0, 0, 0, 0, 0, 0, 0] },
      },
      appointmentSeries: { Weekly: emptySeries, Monthly: emptySeries, Yearly: emptySeries },
      popularDoctors: [],
      topDepartments: [],
      doctorsSchedule: { availableCount: 0, unavailableCount: 0, leaveCount: 0, doctors: [] },
      incomeByTreatment: [],
      allAppointments: [],
      topPatients: [],
      recentTransactions: [],
    };
  }

  async getReceptionistTelemetry(tenantId: string): Promise<ReceptionistDashboardTelemetry> {
    if (this.roleTelemetryRepo) {
      return this.roleTelemetryRepo.getReceptionistTelemetry(tenantId);
    }
    return {
      kpis: { todayAppointments: 0, checkedInCount: 0, waitingQueueCount: 0, todayCollectedRevenue: 0 },
      dailyFootfall: [],
      channels: [],
      paymentCollection: [],
      todayAppointments: [],
      liveQueue: [],
      appointmentRequests: [],
    };
  }

  async getNurseTelemetry(tenantId: string): Promise<NurseDashboardTelemetry> {
    if (this.roleTelemetryRepo) {
      return this.roleTelemetryRepo.getNurseTelemetry(tenantId);
    }
    return {
      kpis: { activePatients: 0, criticalAlerts: 0, pendingPrescriptions: 0, vitalsRecordedToday: 0 },
      vitalsTrend: [],
      specialtyMix: [],
      weeklyActivity: [],
      liveVitals: [],
      medicationSchedule: [],
      shiftHandover: [],
    };
  }

  async getPharmacistTelemetry(tenantId: string): Promise<PharmacistDashboardTelemetry> {
    if (this.roleTelemetryRepo) {
      return this.roleTelemetryRepo.getPharmacistTelemetry(tenantId);
    }
    return {
      kpis: { totalMedicines: 0, pendingPrescriptions: 0, lowStockCount: 0, expiringSoonCount: 0 },
      dispenseTrend: [],
      stockByCategory: [],
      recentPrescriptions: [],
      expiryAlerts: [],
      lowStockItems: [],
      topDispensed: [],
      suppliers: [],
    };
  }

  async getUnifiedTelemetry(
    user: AuthenticatedUser,
    query: UnifiedDashboardQueryDto,
  ): Promise<UnifiedDashboardTelemetry> {
    if (this.unifiedRepo) {
      return this.unifiedRepo.getUnifiedTelemetry(user, query);
    }
    const authorizedSections = resolveAuthorizedSections(user);
    return {
      generatedAt: new Date().toISOString(),
      appliedFilters: {
        from: query.from || new Date().toISOString(),
        to: query.to || new Date().toISOString(),
        branchId: query.branchId || null,
        departmentId: query.departmentId || null,
      },
      authorizedSections,
      availableViews: resolveAvailableViews(authorizedSections),
      scopeContext: {
        isSuperAdmin: Boolean(user.isSuperAdmin),
        tenantId: user.tenantId || 'system',
        allowedBranches: [...(user.allowedBranches || ['*'])],
        allowedDepartments: [...(user.allowedDepartments || ['*'])],
      },
    };
  }

  async getPreferences(user: AuthenticatedUser, view?: string): Promise<UnifiedDashboardPreferences> {
    if (this.unifiedRepo) {
      return this.unifiedRepo.getPreferences(user, view);
    }
    const authorizedSections = resolveAuthorizedSections(user);
    return {
      viewId: 'overview',
      isCustom: false,
      layout: buildDefaultWidgetLayout(user, authorizedSections),
      filters: { preset: '30d' },
      updatedAt: null,
    };
  }

  async savePreferences(
    user: AuthenticatedUser,
    dto: SaveDashboardPreferencesDto,
  ): Promise<UnifiedDashboardPreferences> {
    if (this.unifiedRepo) {
      return this.unifiedRepo.savePreferences(user, dto);
    }
    const authorizedSections = resolveAuthorizedSections(user);
    return {
      viewId: dto.viewId || 'overview',
      isCustom: true,
      layout: buildDefaultWidgetLayout(user, authorizedSections),
      filters: dto.filters || { preset: '30d' },
      updatedAt: new Date().toISOString(),
    };
  }

  async resetPreferences(user: AuthenticatedUser, view?: string): Promise<UnifiedDashboardPreferences> {
    if (this.unifiedRepo) {
      return this.unifiedRepo.resetPreferences(user, view);
    }
    const authorizedSections = resolveAuthorizedSections(user);
    return {
      viewId: 'overview',
      isCustom: false,
      layout: buildDefaultWidgetLayout(user, authorizedSections),
      filters: { preset: '30d' },
      updatedAt: null,
    };
  }
}
