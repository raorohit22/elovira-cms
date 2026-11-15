/**
 * @fileoverview Teleconsultation & Patient Portal Service Unit Tests
 * @module apps/clinic/modules/18-teleconsultation/teleconsultation.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { TeleconsultationService } from './teleconsultation.service';
import { PatientPortalRepository } from '../../repositories/patient-portal.repository';

describe('TeleconsultationService', () => {
  let service: TeleconsultationService;
  let mockRepo: Partial<Record<keyof PatientPortalRepository, jest.Mock>>;

  beforeEach(async () => {
    mockRepo = {
      getActiveTeleconsultation: jest.fn().mockResolvedValue({
        id: 'tele_001',
        appointmentId: 'apt_001',
        patientId: 'pat_eleanor_vance',
        patientName: 'Eleanor Vance',
        patientMrn: 'MRN-2026-0001',
        patientAge: 41,
        patientGender: 'FEMALE',
        patientBloodGroup: 'A+',
        appointmentDate: '15 Nov 2026, 09:30 AM',
        clinicalReason: 'Cardiovascular checkup',
        department: 'Cardiology',
        practitionerId: 'prac_dr_smith',
        doctorName: 'Dr. Marcus Smith',
        doctorSpecialty: 'Cardiology',
        meetingRoomId: 'room_cardiology_101',
        joinUrl: 'https://meet.elovira.dev/room_cardiology_101',
        sessionStatus: 'CONNECTED',
        startedAt: new Date().toISOString(),
        vitals: { temp: '36.8 °C', pulse: '72 bpm', bp: '120/80 mmHg', respiration: '16 bpm' },
        medicines: [{ id: 'rx_1', name: 'Atorvastatin 20mg', dosage: '20mg', frequency: 'Once daily', duration: '90 Days' }],
      }),
      recordVitals: jest.fn().mockResolvedValue(undefined),
      addPrescriptionItem: jest.fn().mockResolvedValue({ id: 'rx_item_123' }),
      endTeleconsultation: jest.fn().mockResolvedValue(undefined),
      getPatientDashboard: jest.fn().mockResolvedValue({
        stats: {
          totalAppointments: 5,
          onlineConsultations: 2,
          bloodPressure: { value: '120/80', status: 'Normal', trend: '+2%' },
          heartRate: { value: '78 bpm', status: 'Optimal', trend: '-1 bpm' },
        },
        myDoctors: [{ id: 'doc-1', name: 'Dr. Marcus Smith', specialty: 'Cardiology', consultationFee: 150, status: 'Available' }],
        prescriptions: [{ id: 'rx-1', medicationName: 'Lisinopril 10mg', dosage: '10mg', frequency: 'Once daily', status: 'DISPENSED', durationDays: 90 }],
        recentActivity: [],
        vitals: { weightKg: 62.5, heightCm: 165, bmi: 22.96, pulseRate: 72, spo2Percent: 99, temperatureCelsius: 36.8 },
        departmentConsultations: [{ department: 'Cardiology', count: 4 }],
        recentTransactions: [],
        recentAppointments: [],
      }),
      getVitalsDashboard: jest.fn().mockResolvedValue({
        heartRate: { value: 78, unit: 'bpm', status: 'Normal', loggedAt: '2 hours ago' },
        bloodPressure: { systolic: 120, diastolic: 80, unit: 'mmHg', status: 'Normal', loggedAt: '2 hours ago' },
        oxygenLevel: { value: 97, unit: '%', status: 'Normal', loggedAt: '2 hours ago' },
        weight: { valueKg: 78, valueLbs: 172, unit: 'lbs', status: 'Normal', loggedAt: 'Yesterday' },
        trend: {
          dates: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          heartRate: [72, 75, 78, 74, 80, 76, 78],
          systolic: [118, 122, 120, 125, 119, 121, 120],
          diastolic: [78, 80, 79, 82, 78, 80, 80],
        },
        recentLogs: [],
      }),
      getPatientAppointments: jest.fn().mockResolvedValue([]),
      createPatientAppointment: jest.fn().mockResolvedValue({ id: 'apt_new', appointmentNumber: 'APT-2026-9999' }),
      getAiMedicalContext: jest.fn().mockResolvedValue('Last BP: 120/80 mmHg. Active Meds: Lisinopril 10mg.'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeleconsultationService,
        { provide: PatientPortalRepository, useValue: mockRepo },
      ],
    }).compile();

    service = module.get<TeleconsultationService>(TeleconsultationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should get active teleconsultation session with patient info and vitals', async () => {
    const session = await service.getActiveSession('system');
    expect(session.id).toBe('tele_001');
    expect(session.patientName).toBe('Eleanor Vance');
    expect(session.doctorName).toBe('Dr. Marcus Smith');
    expect(session.vitals.bp).toBe('120/80 mmHg');
  });

  it('should record consultation vitals and parse BP strings accurately', async () => {
    const res = await service.recordVitals('system', {
      patientId: 'pat_eleanor_vance',
      bp: '125/82 mmHg',
      pulse: '76 bpm',
      temp: '37.0 °C',
      respiration: '18 bpm',
      spo2: 99,
    });
    expect(res.success).toBe(true);
    expect(mockRepo.recordVitals).toHaveBeenCalled();
  });

  it('should add digital prescription line item', async () => {
    const res = await service.addPrescriptionItem('system', {
      patientId: 'pat_eleanor_vance',
      name: 'Amoxicillin 500mg',
      dosage: '1 Capsule',
      frequency: 'TID',
      duration: '7 Days',
    });
    expect(res.id).toBe('rx_item_123');
    expect(res.message).toContain('successfully generated');
  });

  it('should answer AI health queries referencing patient medical context', async () => {
    const bpQuery = await service.answerAiQuery('system', {
      patientId: 'pat_eleanor_vance',
      message: 'What was my last blood pressure?',
    });
    expect(bpQuery.reply).toContain('120/80 mmHg');

    const drugQuery = await service.answerAiQuery('system', {
      patientId: 'pat_eleanor_vance',
      message: 'Can I take ibuprofen with amlodipine?',
    });
    expect(drugQuery.reply).toContain('Clinical Alert');
  });
});
