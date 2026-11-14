import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';

@Injectable()
export class TariffsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
  ) {}

  async listTariffs(tenantId: string, category?: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listTariffs(tenantId, category);
    }
    return [];
  }

  async listSpecializations(tenantId: string): Promise<any[]> {
    if (this.operationsRepository) {
      return this.operationsRepository.listSpecializations(tenantId);
    }
    return [];
  }
}
