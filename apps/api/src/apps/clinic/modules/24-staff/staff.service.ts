import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class StaffService {
  constructor(@Optional() private readonly repository?: ClinicRepository) {}

  async listStaff(tenantId: string): Promise<any[]> {
    return [];
  }
}
