import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class TariffsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
  ) {}

  async listTariffs(tenantId: string, category?: string) {
    return this.operationsRepository ? this.operationsRepository.listTariffs(tenantId, category) : [];
  }

  async createTariff(
    tenantId: string,
    dto: { name: string; code?: string; category: string; description?: string; price: number; isActive?: boolean },
  ) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    return this.operationsRepository.createTariff(tenantId, dto);
  }

  async updateTariff(
    tenantId: string,
    id: string,
    dto: { name?: string; category?: string; description?: string; price?: number; isActive?: boolean },
  ) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    const updated = await this.operationsRepository.updateTariff(tenantId, id, dto);
    if (!updated) throw new NotFoundException(`Service tariff '${id}' not found`);
    return updated;
  }

  async deleteTariff(tenantId: string, id: string) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    const ok = await this.operationsRepository.deleteTariff(tenantId, id);
    if (!ok) throw new NotFoundException(`Service tariff '${id}' not found`);
    return { deleted: true, id };
  }

  async listSpecializations(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listSpecializations(tenantId) : [];
  }
}
