/**
 * @fileoverview Unit Tests for Phase 5 Specialty Clinical Helpers (MEWS & Glycemic Classification)
 */

import {
  calculateMewsScore,
  classifyGlycemicReading,
  deriveAcuityFromMews,
} from './specialty-clinical.types';

describe('SpecialtyClinical Helpers', () => {
  it('computes deterministic MEWS scores and triage acuity levels', () => {
    expect(calculateMewsScore({ systolicBp: 120, heartRate: 75, respiratoryRate: 16, temperatureC: 37.0, consciousnessLevel: 'ALERT' })).toBe(1);
    const highMews = calculateMewsScore({
      systolicBp: 78,
      heartRate: 132,
      respiratoryRate: 24,
      temperatureC: 39.2,
      consciousnessLevel: 'VOICE',
    });
    expect(highMews).toBeGreaterThanOrEqual(8);
    expect(deriveAcuityFromMews(highMews)).toBe('RESUSCITATION_1');
  });

  it('classifies glycemic readings across hypoglycemic, normal, hyperglycemic, and critical high', () => {
    expect(classifyGlycemicReading('FASTING', 48).flag).toBe('HYPOGLYCEMIC');
    expect(classifyGlycemicReading('FASTING', 95).flag).toBe('IN_RANGE');
    expect(classifyGlycemicReading('FASTING', 160).flag).toBe('HYPERGLYCEMIC');
    expect(classifyGlycemicReading('RANDOM', 290).flag).toBe('CRITICAL_HIGH');
  });
});
