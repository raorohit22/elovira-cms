/**
 * @fileoverview Specialty Clinical Domain Types & Pure Scoring Helpers
 * @module apps/clinic/modules/31-specialty-clinical/specialty-clinical.types
 */

export interface AssessmentVitalsInput {
  systolicBp?: number;
  diastolicBp?: number;
  heartRate?: number;
  respiratoryRate?: number;
  temperatureC?: number;
  spo2?: number;
  consciousnessLevel?: 'ALERT' | 'VOICE' | 'PAIN' | 'UNRESPONSIVE';
}

export interface CreateAssessmentInput {
  branchId?: string;
  patientId: string;
  practitionerId: string;
  specialty?: string;
  encounterId?: string;
  appointmentId?: string;
  assessmentType?: string;
  acuityLevel?: string;
  chiefComplaint: string;
  hpi?: string;
  pastMedicalHistory?: string;
  allergies?: string;
  vitals?: AssessmentVitalsInput;
  reviewOfSystems?: Record<string, unknown>;
  physicalExamination?: Record<string, unknown>;
  provisionalDiagnoses?: Array<{ code: string; description: string }>;
  treatmentPlan: string;
  ordersRequested?: string[];
  disposition?: string;
  followUpDate?: string;
  isLocked?: boolean;
  signedBy?: string;
}

export interface CreateAmendmentInput {
  practitionerId: string;
  practitionerName?: string;
  amendmentReason: string;
  addendumText: string;
}

export interface CreateDiabetesProfileInput {
  branchId?: string;
  patientId: string;
  diabetesType: 'TYPE_1' | 'TYPE_2' | 'GESTATIONAL' | 'PREDIABETES';
  diagnosisDate?: string;
  targetHba1cPercentage?: number;
  currentRegimen: string;
  comorbidities?: string[];
  attendingDiabetologistId: string;
  lastFootExamDate?: string;
  lastRetinalExamDate?: string;
  lastMicroalbuminRatioDate?: string;
}

export interface CreateGlycemicLogInput {
  patientId: string;
  profileId?: string;
  measuredAt?: string;
  readingType: 'FASTING' | 'POSTPRANDIAL' | 'RANDOM' | 'BEDTIME';
  glucoseValueMgDl: number;
  insulinDoseUnits?: number;
  carbsGrams?: number;
  notes?: string;
  source?: string;
}

export interface CreateMedicalCampInput {
  branchId?: string;
  campCode?: string;
  name: string;
  campType: string;
  venueAddress: string;
  targetVillageOrWard: string;
  latitude?: number;
  longitude?: number;
  geofenceRadiusMeters?: number;
  startDate: string;
  endDate: string;
  leadPhysicianId: string;
  targetBeneficiaries?: number;
  budgetAllocated?: number;
  sponsoringNgoOrPartner?: string;
  status?: string;
}

export interface CreateCampScreeningInput {
  beneficiaryName: string;
  maskedNationalId?: string;
  ageYears: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  phoneContact: string;
  villageOrDistrict: string;
  chiefComplaints: string;
  vitals: Record<string, unknown>;
  screeningOutcome: string;
  referralUrgency?: 'NONE' | 'ROUTINE' | 'URGENT' | 'EMERGENCY';
  referralHospitalBranchId?: string;
  referralDepartment?: string;
  referralNotes?: string;
  dispensedMedications?: Array<{ name: string; quantity: number }>;
  screenedByPhysicianId: string;
  latitude?: number;
  longitude?: number;
}

export function calculateMewsScore(vitals?: AssessmentVitalsInput): number {
  if (!vitals) return 0;
  let score = 0;

  if (typeof vitals.systolicBp === 'number') {
    if (vitals.systolicBp <= 70) score += 3;
    else if (vitals.systolicBp <= 80 || vitals.systolicBp >= 200) score += 2;
    else if (vitals.systolicBp <= 100) score += 1;
  }
  if (typeof vitals.heartRate === 'number') {
    if (vitals.heartRate <= 40 || vitals.heartRate >= 130) score += 3;
    else if (vitals.heartRate >= 111) score += 2;
    else if (vitals.heartRate <= 50 || vitals.heartRate >= 101) score += 1;
  }
  if (typeof vitals.respiratoryRate === 'number') {
    if (vitals.respiratoryRate < 9 || vitals.respiratoryRate >= 30) score += 3;
    else if (vitals.respiratoryRate >= 21) score += 2;
    else if (vitals.respiratoryRate >= 15) score += 1;
  }
  if (typeof vitals.temperatureC === 'number') {
    if (vitals.temperatureC < 35 || vitals.temperatureC >= 38.5) score += 2;
  }
  if (vitals.consciousnessLevel && vitals.consciousnessLevel !== 'ALERT') {
    score += vitals.consciousnessLevel === 'UNRESPONSIVE' ? 3 : vitals.consciousnessLevel === 'PAIN' ? 2 : 1;
  }
  return score;
}

export function deriveAcuityFromMews(mews: number): string {
  if (mews >= 6) return 'RESUSCITATION_1';
  if (mews >= 4) return 'EMERGENT_2';
  if (mews >= 2) return 'URGENT_3';
  if (mews >= 1) return 'LESS_URGENT_4';
  return 'NON_URGENT_5';
}

export function classifyGlycemicReading(
  readingType: string,
  glucoseMgDl: number,
): { flag: string; recommendation: string } {
  if (glucoseMgDl < 54) {
    return {
      flag: 'HYPOGLYCEMIC',
      recommendation: 'CRITICAL HYPOGLYCEMIA: Administer 15-20g rapid-acting glucose immediately and recheck in 15 min.',
    };
  }
  if (glucoseMgDl < 70) {
    return {
      flag: 'HYPOGLYCEMIC',
      recommendation: 'Low blood glucose (<70 mg/dL): Provide fast-acting carbohydrate and review basal insulin dose.',
    };
  }
  if (glucoseMgDl >= 250) {
    return {
      flag: 'CRITICAL_HIGH',
      recommendation: 'Severe hyperglycemia (>=250 mg/dL): Check serum/urine ketones and initiate hydration protocol.',
    };
  }
  const upperNormal = readingType === 'FASTING' ? 130 : 180;
  if (glucoseMgDl > upperNormal) {
    return {
      flag: 'HYPERGLYCEMIC',
      recommendation: `Above target (> ${upperNormal} mg/dL): Review medication adherence and carbohydrate intake.`,
    };
  }
  return {
    flag: 'IN_RANGE',
    recommendation: 'Within individualized glycemic target; continue current regimen.',
  };
}
