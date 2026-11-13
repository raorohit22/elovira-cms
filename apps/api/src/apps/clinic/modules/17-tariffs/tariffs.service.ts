import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class TariffsService {
  constructor(@Optional() private readonly repository?: ClinicRepository) {}

  async listTariffs(tenantId: string): Promise<any[]> {
    return [];
  }
}
