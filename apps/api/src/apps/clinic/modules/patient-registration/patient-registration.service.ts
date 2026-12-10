import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, ConflictException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { PatientRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { SearchService } from '../../../../modules/search/search.service';
import { CreatePatientDto } from '../../dtos/clinic.dtos';

@Injectable()
export class PatientRegistrationService {
  private readonly logger = new Logger(PatientRegistrationService.name);
  private readonly memoryPatients = new Map<string, PatientRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly numberingService?: NumberingService,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly searchService?: SearchService,
  ) {}

  async registerPatient(tenantId: string, dto: CreatePatientDto): Promise<PatientRecord> {
    const phoneClean = dto.phone.trim();
    const fName = dto.firstName.trim();
    const lName = dto.lastName.trim();

    if (this.repository) {
      const candidates = await this.repository.searchPatients(tenantId, phoneClean);
      const dup = candidates.find(
        (c) =>
          c.phone === phoneClean &&
          c.firstName.toLowerCase() === fName.toLowerCase() &&
          c.lastName.toLowerCase() === lName.toLowerCase(),
      );
      if (dup) {
        throw new ConflictException(
          `Patient '${fName} ${lName}' with phone '${phoneClean}' is already registered (MRN: ${dup.mrn})`,
        );
      }
    } else {
      for (const p of (this.memory ? this.memory.patients : this.memoryPatients).values()) {
        if (
          p.tenantId === tenantId &&
          p.phone === phoneClean &&
          p.firstName.toLowerCase() === fName.toLowerCase() &&
          p.lastName.toLowerCase() === lName.toLowerCase()
        ) {
          throw new ConflictException(
            `Patient '${fName} ${lName}' with phone '${phoneClean}' is already registered (MRN: ${p.mrn})`,
          );
        }
      }
    }

    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
    let mrn: string;
    if (this.numberingService) {
      mrn = await this.numberingService.generateNextNumber(tenantId, 'MRN');
    } else {
      const year = new Date().getFullYear();
      const hex = crypto.randomBytes(3).toString('hex').toUpperCase();
      mrn = `MRN-${year}-${hex}`;
    }
    const id = `pat_${crypto.randomBytes(8).toString('hex')}`;

    const record: PatientRecord = {
      id,
      tenantId,
      mrn,
      firstName: fName,
      lastName: lName,
      dateOfBirth: dto.dateOfBirth,
      gender: dto.gender,
      bloodGroup: dto.bloodGroup,
      phone: phoneClean,
      email: dto.email?.trim(),
      address: dto.address?.trim(),
      city: dto.city?.trim(),
      emergencyContactName: dto.emergencyContactName?.trim(),
      emergencyContactPhone: dto.emergencyContactPhone?.trim(),
      emergencyContactRelation: dto.emergencyContactRelation?.trim(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.create(record, tenantId);
    } else {
      (this.memory ? this.memory.patients : this.memoryPatients).set(id, record);
    }

    if (this.searchService) {
      await this.searchService.indexDocument(tenantId, {
        id: record.id,
        entityType: 'Patient',
        title: `${record.firstName} ${record.lastName} (${record.mrn})`,
        body: `${record.phone} ${record.email || ''} ${record.city || ''} ${record.bloodGroup || ''}`,
        tags: ['patient', record.bloodGroup || 'unknown', record.gender],
        attributes: { mrn: record.mrn, phone: record.phone, patientId: record.id },
      });
    }
    if (this.eventBus) {
      await this.eventBus.publish(
        'clinic.patient.registered',
        { patientId: record.id, mrn: record.mrn, name: `${record.firstName} ${record.lastName}`, phone: record.phone },
        tenantId,
      );
    }
    this.logger.log(`[PatientRegistrationService] Registered patient ${record.firstName} ${record.lastName} (${record.mrn})`);
    return record;
  }
}
