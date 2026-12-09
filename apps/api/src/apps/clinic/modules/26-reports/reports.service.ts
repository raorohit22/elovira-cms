import { Injectable, Optional } from '@nestjs/common';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class ReportsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
  ) {}

  async getReports(tenantId: string) {
    const [topDiagnoses, doctorUtilization, revenueByDepartment] = await Promise.all([
      this.operationsRepository?.getTopDiagnoses(tenantId) || [],
      this.operationsRepository?.getDoctorUtilization(tenantId) || [],
      this.operationsRepository?.getRevenueByCategory(tenantId) || [],
    ]);

    return { topDiagnoses, doctorUtilization, revenueByDepartment };
  }

  async getAppointmentReport(tenantId: string) {
    if (!this.operationsRepository) {
      return { items: [], kpis: { total: 0, completed: 0, scheduled: 0, cancelled: 0 } };
    }
    const rows = await this.operationsRepository.getAppointmentReport(tenantId);
    const total = rows.length;
    const completed = rows.filter((r) => r.status === 'COMPLETED').length;
    const scheduled = rows.filter(
      (r) => r.status === 'SCHEDULED' || r.status === 'CONFIRMED' || r.status === 'IN_CONSULTATION',
    ).length;
    const cancelled = rows.filter((r) => r.status === 'CANCELLED').length;

    return { items: rows, kpis: { total, completed, scheduled, cancelled } };
  }

  async getPatientReport(tenantId: string) {
    if (!this.operationsRepository) {
      return { items: [], kpis: { total: 0, active: 0, male: 0, female: 0 } };
    }
    const rows = await this.operationsRepository.getPatientReport(tenantId);
    const total = rows.length;
    const active = rows.filter((r) => r.is_active).length;
    const male = rows.filter((r) => r.gender?.toUpperCase() === 'MALE').length;
    const female = rows.filter((r) => r.gender?.toUpperCase() === 'FEMALE').length;

    return { items: rows, kpis: { total, active, male, female } };
  }
}
