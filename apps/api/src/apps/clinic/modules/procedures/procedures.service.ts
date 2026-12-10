import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class ProceduresService {
  constructor(@Optional() private readonly repository?: ClinicRepository) {}

  async listProcedures(tenantId: string, patientId?: string): Promise<any[]> {
    return [];
  }
}
