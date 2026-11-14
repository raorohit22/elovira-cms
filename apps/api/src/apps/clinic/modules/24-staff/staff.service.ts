import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';

@Injectable()
export class StaffService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
  ) {}

  async listStaff(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listEmployees(tenantId);
    }
    return [];
  }

  async listDepartments(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listDepartments(tenantId);
    }
    return [];
  }

  async listDesignations(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listDesignations(tenantId);
    }
    return [];
  }

  async listAttendance(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listAttendance(tenantId);
    }
    return [];
  }

  async listLeaves(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listLeaves(tenantId);
    }
    return [];
  }

  async listPayroll(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listPayroll(tenantId);
    }
    return [];
  }

  async listAssets(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listAssets(tenantId);
    }
    return [];
  }

  async listExpenses(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listExpenses(tenantId);
    }
    return [];
  }
}
