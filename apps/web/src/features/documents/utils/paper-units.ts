/**
 * @fileoverview Paper Size Unit Conversion & Print Bounds Frontend Utilities
 * @module features/documents/utils/paper-units
 */

import type { MeasurementUnit, PaperConfig, PaperPresetDto } from '@elovira/contracts';

const PX_PER_MM = 96 / 25.4;

export const FALLBACK_PAPER_PRESETS: ReadonlyArray<Pick<PaperPresetDto, 'code' | 'name' | 'widthMm' | 'heightMm' | 'orientation' | 'marginsMm' | 'isThermal'>> = [
  { code: 'A4', name: 'ISO A4 (210 x 297 mm)', widthMm: 210, heightMm: 297, orientation: 'portrait', marginsMm: { top: 12, bottom: 12, left: 12, right: 12 }, isThermal: false },
  { code: 'A5', name: 'ISO A5 (148 x 210 mm)', widthMm: 148, heightMm: 210, orientation: 'portrait', marginsMm: { top: 10, bottom: 10, left: 10, right: 10 }, isThermal: false },
  { code: 'A6', name: 'ISO A6 (105 x 148 mm)', widthMm: 105, heightMm: 148, orientation: 'portrait', marginsMm: { top: 6, bottom: 6, left: 6, right: 6 }, isThermal: false },
  { code: 'A3', name: 'ISO A3 (297 x 420 mm)', widthMm: 297, heightMm: 420, orientation: 'portrait', marginsMm: { top: 14, bottom: 14, left: 14, right: 14 }, isThermal: false },
  { code: 'LETTER', name: 'US Letter (215.9 x 279.4 mm)', widthMm: 215.9, heightMm: 279.4, orientation: 'portrait', marginsMm: { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }, isThermal: false },
  { code: 'LEGAL', name: 'US Legal (215.9 x 355.6 mm)', widthMm: 215.9, heightMm: 355.6, orientation: 'portrait', marginsMm: { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }, isThermal: false },
  { code: 'EXECUTIVE', name: 'Executive (184.15 x 266.7 mm)', widthMm: 184.15, heightMm: 266.7, orientation: 'portrait', marginsMm: { top: 12, bottom: 12, left: 12, right: 12 }, isThermal: false },
  { code: 'TABLOID', name: 'Tabloid / Ledger (279.4 x 431.8 mm)', widthMm: 279.4, heightMm: 431.8, orientation: 'landscape', marginsMm: { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }, isThermal: false },
  { code: 'THERMAL_58MM', name: 'Thermal Receipt 58mm', widthMm: 58, heightMm: 200, orientation: 'portrait', marginsMm: { top: 3, bottom: 3, left: 3, right: 3 }, isThermal: true },
  { code: 'THERMAL_80MM', name: 'Thermal Receipt 80mm', widthMm: 80, heightMm: 260, orientation: 'portrait', marginsMm: { top: 4, bottom: 4, left: 4, right: 4 }, isThermal: true },
  { code: 'LABEL_50X30MM', name: 'Specimen / Vial Label (50 x 30 mm)', widthMm: 50, heightMm: 30, orientation: 'landscape', marginsMm: { top: 2, bottom: 2, left: 2, right: 2 }, isThermal: true },
  { code: 'ID_CARD_CR80', name: 'Patient / Staff ID Card (CR80)', widthMm: 85.6, heightMm: 53.98, orientation: 'landscape', marginsMm: { top: 3, bottom: 3, left: 3, right: 3 }, isThermal: false },
];

export function resolveInitialPaperConfig(
  partial?: Partial<PaperConfig>,
  defaultPreset = 'A4',
  defaultUnit: MeasurementUnit = 'mm',
  presets?: ReadonlyArray<PaperPresetDto>,
): PaperConfig {
  const code = partial?.presetCode || defaultPreset || 'A4';
  const matched =
    presets?.find((p) => p.code === code) ||
    FALLBACK_PAPER_PRESETS.find((p) => p.code === code) ||
    FALLBACK_PAPER_PRESETS[0];

  return {
    presetCode: code,
    widthMm: partial?.widthMm ?? matched.widthMm,
    heightMm: partial?.heightMm ?? matched.heightMm,
    displayUnit: partial?.displayUnit || defaultUnit,
    orientation: partial?.orientation || matched.orientation,
    marginsMm: partial?.marginsMm || { ...matched.marginsMm },
    isThermal: partial?.isThermal ?? matched.isThermal,
  };
}

export function toMmFrontend(value: number, unit: MeasurementUnit): number {
  if (!Number.isFinite(value)) return 0;
  if (unit === 'cm') return Number((value * 10).toFixed(2));
  if (unit === 'in') return Number((value * 25.4).toFixed(2));
  return Number(value.toFixed(2));
}

export function fromMmFrontend(mm: number, unit: MeasurementUnit): number {
  if (unit === 'cm') return Number((mm / 10).toFixed(2));
  if (unit === 'in') return Number((mm / 25.4).toFixed(2));
  return Number(mm.toFixed(2));
}

export function resolveSheetDimensionsMm(paper: PaperConfig): { widthMm: number; heightMm: number } {
  const portraitBase = paper.heightMm >= paper.widthMm;
  if (paper.orientation === 'landscape' && portraitBase) {
    return { widthMm: paper.heightMm, heightMm: paper.widthMm };
  }
  if (paper.orientation === 'portrait' && !portraitBase && paper.presetCode !== 'CUSTOM') {
    return { widthMm: paper.heightMm, heightMm: paper.widthMm };
  }
  return { widthMm: paper.widthMm, heightMm: paper.heightMm };
}

export function mmToScreenPx(mm: number): number {
  return Math.round(mm * PX_PER_MM);
}
