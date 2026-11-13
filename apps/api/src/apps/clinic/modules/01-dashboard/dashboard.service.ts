import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicDashboardMetrics } from '../../clinic.types';

@Injectable()
export class DashboardService {
  constructor(@Optional() private readonly repository?: ClinicRepository, @Optional() private readonly memory?: ClinicMemoryStore) {}

  async getMetrics(tenantId: string): Promise<ClinicDashboardMetrics> {
    if (this.repository) {
      return this.repository.getDashboardMetrics(tenantId);
    }
    if (this.memory) {
      let revenue = 0;
      for (const inv of this.memory.invoices.values()) {
        if (inv.tenantId === tenantId) revenue += inv.paidAmount || 0;
      }
      const completed = Array.from(this.memory.encounters.values()).filter((e: any) => e.tenantId === tenantId && e.status === 'FINALIZED').length;
      return {
        todayAppointmentsCount: Array.from(this.memory.appointments.values()).filter((a: any) => a.tenantId === tenantId).length,
        waitingPatientsCount: Array.from(this.memory.queue.values()).filter((q: any) => q.tenantId === tenantId && q.status === 'WAITING').length,
        activeConsultationsCount: Array.from(this.memory.encounters.values()).filter((e: any) => e.tenantId === tenantId && e.status === 'IN_PROGRESS').length,
        completedConsultationsCount: completed,
        todayRevenueAmount: revenue,
        outstandingInvoicesAmount: 0,
        pendingLabOrdersCount: Array.from(this.memory.labOrders.values()).filter((l: any) => l.tenantId === tenantId && l.status === 'ORDERED').length,
        pendingFollowupsCount: Array.from(this.memory.followUps.values()).filter((f: any) => f.tenantId === tenantId).length,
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
}
