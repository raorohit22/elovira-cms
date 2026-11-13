import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class MedicalHistoryService {
  constructor(@Optional() private readonly repository?: ClinicRepository) {}

  async getHistory(tenantId: string, patientId: string): Promise<any> {
    return { patientId, history: [], allergies: [] };
  }
}
