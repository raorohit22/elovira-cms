import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';

@Injectable()
export class ReportsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
  ) {}

  async getReports(tenantId: string): Promise<any> {
    const topDiagnoses = await this.operationsRepository?.getTopDiagnoses(tenantId) || [];
    const appointments = await this.operationsRepository?.getAppointmentReport(tenantId) || [];

    const doctorUtilization = [
      { name: 'Dr. Marcus Smith', specialty: 'Cardiology', appointmentsCount: appointments.filter(a => a.doctor_specialty === 'Cardiology').length },
      { name: 'Dr. Sarah Chen', specialty: 'Internal Medicine', appointmentsCount: appointments.filter(a => a.doctor_specialty === 'Internal Medicine').length },
      { name: 'Dr. Rajesh Patel', specialty: 'Pediatrics', appointmentsCount: appointments.filter(a => a.doctor_specialty === 'Pediatrics').length },
      { name: 'Dr. Emily Williams', specialty: 'Dermatology', appointmentsCount: appointments.filter(a => a.doctor_specialty === 'Dermatology').length },
    ];

    return {
      topDiagnoses,
      doctorUtilization,
      revenueByDepartment: [
        { department: 'Consultation', amount: 410.00 },
        { department: 'Laboratory', amount: 80.00 },
      ],
    };
  }

  async getAppointmentReport(tenantId: string) {
    if (!this.operationsRepository) {
      return { items: [], kpis: { total: 0, completed: 0, scheduled: 0, cancelled: 0 } };
    }
    const rows = await this.operationsRepository.getAppointmentReport(tenantId);
    const total = rows.length;
    const completed = rows.filter((r) => r.status === 'COMPLETED').length;
    const scheduled = rows.filter((r) => r.status === 'SCHEDULED' || r.status === 'CONFIRMED' || r.status === 'IN_CONSULTATION').length;
    const cancelled = rows.filter((r) => r.status === 'CANCELLED').length;

    return {
      items: rows,
      kpis: {
        total,
        completed,
        scheduled,
        cancelled,
      },
    };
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

    return {
      items: rows,
      kpis: {
        total,
        active,
        male,
        female,
      },
    };
  }
}
