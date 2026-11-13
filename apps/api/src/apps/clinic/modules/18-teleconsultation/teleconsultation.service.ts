import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';

@Injectable()
export class TeleconsultationService {
  constructor(@Optional() private readonly repository?: ClinicRepository) {}

  async createSession(tenantId: string, appointmentId: string): Promise<any> {
    return {
      roomId: `room_${Date.now()}`,
      joinUrl: `https://clinic.telemed.io/room/${Date.now()}`,
      status: 'READY',
    };
  }
}
