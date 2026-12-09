/**
 * @fileoverview Extended Clinic CRUD DTOs (Patient Update, Practitioner CRUD, Appointment Update, Encounter Update, Medical History)
 * @module modules/clinic/dtos/clinic-crud.dtos
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsDateString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  PatientGender,
  AppointmentStatus,
  AllergenType,
  AllergySeverity,
  AllergyStatus,
} from '../clinic.types';

export class UpdatePatientDto {
  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: '1985-06-15' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: ['MALE', 'FEMALE', 'OTHER', 'UNKNOWN'] })
  @IsOptional()
  @IsEnum(['MALE', 'FEMALE', 'OTHER', 'UNKNOWN'])
  gender?: PatientGender;

  @ApiPropertyOptional({ example: 'O+' })
  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @ApiPropertyOptional({ example: '+1-555-0199' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'john.doe@example.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  emergencyContactRelation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreatePractitionerDto {
  @ApiProperty({ example: 'MD-CAR-10293' })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({ example: 'Marcus' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Smith' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'Cardiology' })
  @IsString()
  @IsNotEmpty()
  specialty: string;

  @ApiPropertyOptional({ example: '+1-555-0122' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'dr.smith@elovira.dev' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 150 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  consultationFee?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  defaultBranchId?: string;
}

export class UpdatePractitionerDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialty?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  consultationFee?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  defaultBranchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAppointmentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  practitionerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  appointmentType?: string;

  @ApiPropertyOptional({ example: '2026-10-19T10:00:00Z' })
  @IsOptional()
  @IsDateString()
  startTime?: string;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @IsNumber()
  @Min(5)
  durationMinutes?: number;

  @ApiPropertyOptional({ enum: ['SCHEDULED', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW'] })
  @IsOptional()
  @IsEnum(['SCHEDULED', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW'])
  status?: AppointmentStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateEncounterDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  historyOfPresentIllness?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  examinationNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assessmentNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clinicalPlan?: string;
}

export class UpsertMedicalHistoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pastMedical?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pastSurgical?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  familyHistory?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  socialHistory?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  smokingStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  alcoholUse?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  chronicConditions?: string;
}

export class CreateAllergyDto {
  @ApiProperty({ example: 'Penicillin' })
  @IsString()
  @IsNotEmpty()
  allergen: string;

  @ApiPropertyOptional({ enum: ['DRUG', 'FOOD', 'ENVIRONMENT', 'OTHER'], default: 'DRUG' })
  @IsOptional()
  @IsEnum(['DRUG', 'FOOD', 'ENVIRONMENT', 'OTHER'])
  allergenType?: AllergenType;

  @ApiPropertyOptional({ enum: ['MILD', 'MODERATE', 'SEVERE'], default: 'MODERATE' })
  @IsOptional()
  @IsEnum(['MILD', 'MODERATE', 'SEVERE'])
  severity?: AllergySeverity;

  @ApiProperty({ example: 'Urticaria and hives' })
  @IsString()
  @IsNotEmpty()
  reaction: string;

  @ApiPropertyOptional({ example: '2026-05-01' })
  @IsOptional()
  @IsDateString()
  diagnosedDate?: string;
}

export class UpdateAllergyStatusDto {
  @ApiProperty({ enum: ['ACTIVE', 'INACTIVE', 'RESOLVED'] })
  @IsEnum(['ACTIVE', 'INACTIVE', 'RESOLVED'])
  status: AllergyStatus;
}
