import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class ReportsService {
  constructor(@Optional() private readonly repository?: ClinicRepository) {}

  async getReports(tenantId: string): Promise<any> {
    return {
      topDiagnoses: [],
      doctorUtilization: [],
      revenueByDepartment: [],
    };
  }
}
