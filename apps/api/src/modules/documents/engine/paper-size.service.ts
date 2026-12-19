/**
 * @fileoverview Advanced Paper Size & Printable Bounds Engine
 * @module modules/documents/engine/paper-size.service
 * @description
 * Manages standard ISO/ANSI paper presets (A0-A6, Letter, Legal, Executive, Tabloid),
 * thermal receipt rolls (58mm/80mm), clinical labels, ID cards, unit conversions
 * (mm/cm/in/pt/px), printable margin validation, and tenant custom paper presets.
 */

import { BadRequestException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  MeasurementUnit,
  PaperConfig,
  PaperMarginsMm,
  PaperOrientation,
  PaperPresetCategory,
  PaperPresetDto,
  StandardPaperCode,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface EffectivePaperMetrics {
  config: PaperConfig;
  widthMm: number;
  heightMm: number;
  printableWidthMm: number;
  printableHeightMm: number;
  widthPt: number;
  heightPt: number;
  marginsPt: PaperMarginsMm;
  widthPx: number;
  heightPx: number;
}

interface SystemPresetSeed {
  code: StandardPaperCode;
  name: string;
  category: PaperPresetCategory;
  widthMm: number;
  heightMm: number;
  orientation: PaperOrientation;
  marginsMm: PaperMarginsMm;
  isThermal: boolean;
  description: string;
}

const STANDARD_PRESETS: readonly SystemPresetSeed[] = [
  { code: 'A0', name: 'ISO A0 (841 x 1189 mm)', category: 'standard', widthMm: 841, heightMm: 1189, orientation: 'portrait', marginsMm: { top: 20, bottom: 20, left: 20, right: 20 }, isThermal: false, description: 'Large architectural / clinic poster sheet' },
  { code: 'A1', name: 'ISO A1 (594 x 841 mm)', category: 'standard', widthMm: 594, heightMm: 841, orientation: 'portrait', marginsMm: { top: 18, bottom: 18, left: 18, right: 18 }, isThermal: false, description: 'Large chart / schedule sheet' },
  { code: 'A2', name: 'ISO A2 (420 x 594 mm)', category: 'standard', widthMm: 420, heightMm: 594, orientation: 'portrait', marginsMm: { top: 16, bottom: 16, left: 16, right: 16 }, isThermal: false, description: 'Wide clinical duty roster sheet' },
  { code: 'A3', name: 'ISO A3 (297 x 420 mm)', category: 'standard', widthMm: 297, heightMm: 420, orientation: 'portrait', marginsMm: { top: 14, bottom: 14, left: 14, right: 14 }, isThermal: false, description: 'Wide financial ledger / analytical report' },
  { code: 'A4', name: 'ISO A4 (210 x 297 mm)', category: 'standard', widthMm: 210, heightMm: 297, orientation: 'portrait', marginsMm: { top: 12, bottom: 12, left: 12, right: 12 }, isThermal: false, description: 'Default clinical, invoice, and office document size' },
  { code: 'A5', name: 'ISO A5 (148 x 210 mm)', category: 'standard', widthMm: 148, heightMm: 210, orientation: 'portrait', marginsMm: { top: 10, bottom: 10, left: 10, right: 10 }, isThermal: false, description: 'Half-A4 prescription pad & lab requisition slip' },
  { code: 'A6', name: 'ISO A6 (105 x 148 mm)', category: 'standard', widthMm: 105, heightMm: 148, orientation: 'portrait', marginsMm: { top: 6, bottom: 6, left: 6, right: 6 }, isThermal: false, description: 'Compact appointment card / OPD slip' },
  { code: 'LETTER', name: 'US Letter (215.9 x 279.4 mm)', category: 'standard', widthMm: 215.9, heightMm: 279.4, orientation: 'portrait', marginsMm: { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }, isThermal: false, description: 'North American standard letter format' },
  { code: 'LEGAL', name: 'US Legal (215.9 x 355.6 mm)', category: 'standard', widthMm: 215.9, heightMm: 355.6, orientation: 'portrait', marginsMm: { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }, isThermal: false, description: 'North American legal / consent format' },
  { code: 'EXECUTIVE', name: 'Executive (184.15 x 266.7 mm)', category: 'standard', widthMm: 184.15, heightMm: 266.7, orientation: 'portrait', marginsMm: { top: 12, bottom: 12, left: 12, right: 12 }, isThermal: false, description: 'Executive correspondence & consultation summary' },
  { code: 'TABLOID', name: 'Tabloid / Ledger (279.4 x 431.8 mm)', category: 'standard', widthMm: 279.4, heightMm: 431.8, orientation: 'landscape', marginsMm: { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }, isThermal: false, description: 'Wide accounting & operational report format' },
  { code: 'THERMAL_58MM', name: 'Thermal Receipt 58mm', category: 'thermal', widthMm: 58, heightMm: 200, orientation: 'portrait', marginsMm: { top: 3, bottom: 3, left: 3, right: 3 }, isThermal: true, description: '58mm POS thermal roll for queue tokens & mini receipts' },
  { code: 'THERMAL_80MM', name: 'Thermal Receipt 80mm', category: 'thermal', widthMm: 80, heightMm: 260, orientation: 'portrait', marginsMm: { top: 4, bottom: 4, left: 4, right: 4 }, isThermal: true, description: '80mm POS thermal roll for front-desk & pharmacy bills' },
  { code: 'LABEL_50X30MM', name: 'Specimen / Vial Label (50 x 30 mm)', category: 'label', widthMm: 50, heightMm: 30, orientation: 'landscape', marginsMm: { top: 2, bottom: 2, left: 2, right: 2 }, isThermal: true, description: 'Barcode specimen & pharmacy vial label' },
  { code: 'LABEL_100X50MM', name: 'Patient Wrist / Folder Label (100 x 50 mm)', category: 'label', widthMm: 100, heightMm: 50, orientation: 'landscape', marginsMm: { top: 3, bottom: 3, left: 3, right: 3 }, isThermal: true, description: 'Patient chart sticker & shipping/sample bag label' },
  { code: 'ID_CARD_CR80', name: 'Patient / Staff ID Card (CR80)', category: 'card', widthMm: 85.6, heightMm: 53.98, orientation: 'landscape', marginsMm: { top: 3, bottom: 3, left: 3, right: 3 }, isThermal: false, description: 'ISO 7810 CR80 patient or staff identification badge' },
  { code: 'APPOINTMENT_SLIP', name: 'OPD Appointment Slip (105 x 148 mm)', category: 'standard', widthMm: 105, heightMm: 148, orientation: 'portrait', marginsMm: { top: 6, bottom: 6, left: 6, right: 6 }, isThermal: false, description: 'Compact front-desk appointment confirmation slip' },
];

const PT_PER_MM = 72 / 25.4;
const PX_PER_MM_96DPI = 96 / 25.4;

@Injectable()
export class PaperSizeService {
  private readonly logger = new Logger(PaperSizeService.name);
  private readonly customPresets = new Map<string, Map<string, PaperPresetDto>>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  toMm(value: number, unit: MeasurementUnit): number {
    if (!Number.isFinite(value)) throw new BadRequestException('Dimension must be a finite number');
    if (unit === 'cm') return Number((value * 10).toFixed(2));
    if (unit === 'in') return Number((value * 25.4).toFixed(2));
    return Number(value.toFixed(2));
  }

  fromMm(mm: number, unit: MeasurementUnit): number {
    if (unit === 'cm') return Number((mm / 10).toFixed(2));
    if (unit === 'in') return Number((mm / 25.4).toFixed(2));
    return Number(mm.toFixed(2));
  }

  mmToPoints(mm: number): number {
    return Number((mm * PT_PER_MM).toFixed(2));
  }

  pointsToMm(pt: number): number {
    return Number((pt / PT_PER_MM).toFixed(2));
  }

  mmToCssPx(mm: number, dpi = 96): number {
    return Number(((mm * dpi) / 25.4).toFixed(2));
  }

  getDefaultPaperConfig(code: string = 'A4'): PaperConfig {
    const seed = STANDARD_PRESETS.find((p) => p.code === code) ?? STANDARD_PRESETS.find((p) => p.code === 'A4')!;
    return {
      presetCode: seed.code,
      widthMm: seed.widthMm,
      heightMm: seed.heightMm,
      displayUnit: 'mm',
      orientation: seed.orientation,
      marginsMm: { ...seed.marginsMm },
      isThermal: seed.isThermal,
    };
  }

  normalizeAndValidate(partial?: Partial<PaperConfig>, fallbackCode = 'A4'): EffectivePaperMetrics {
    const base = this.getDefaultPaperConfig(partial?.presetCode || fallbackCode);
    const margins: PaperMarginsMm = {
      top: Number(partial?.marginsMm?.top ?? base.marginsMm.top),
      bottom: Number(partial?.marginsMm?.bottom ?? base.marginsMm.bottom),
      left: Number(partial?.marginsMm?.left ?? base.marginsMm.left),
      right: Number(partial?.marginsMm?.right ?? base.marginsMm.right),
    };

    const rawW = Number(partial?.widthMm ?? base.widthMm);
    const rawH = Number(partial?.heightMm ?? base.heightMm);
    const orientation: PaperOrientation = partial?.orientation === 'landscape' ? 'landscape' : (partial?.orientation === 'portrait' ? 'portrait' : base.orientation);

    if (!Number.isFinite(rawW) || !Number.isFinite(rawH) || rawW < 20 || rawH < 20 || rawW > 2000 || rawH > 2000) {
      throw new BadRequestException('Paper width and height must be between 20mm and 2000mm');
    }

    for (const [edge, val] of Object.entries(margins)) {
      if (!Number.isFinite(val) || val < 0 || val > 250) {
        throw new BadRequestException(`Invalid paper margin '${edge}': must be 0–250mm`);
      }
    }

    const isLandscape = orientation === 'landscape';
    const baseLooksPortrait = rawH >= rawW;
    const widthMm = isLandscape && baseLooksPortrait ? rawH : (!isLandscape && !baseLooksPortrait && partial?.presetCode && partial.presetCode !== 'CUSTOM' ? rawH : rawW);
    const heightMm = isLandscape && baseLooksPortrait ? rawW : (!isLandscape && !baseLooksPortrait && partial?.presetCode && partial.presetCode !== 'CUSTOM' ? rawW : rawH);

    const printableWidthMm = Number((widthMm - margins.left - margins.right).toFixed(2));
    const printableHeightMm = Number((heightMm - margins.top - margins.bottom).toFixed(2));

    if (printableWidthMm < 8 || printableHeightMm < 8) {
      throw new BadRequestException('Combined margins exceed printable paper boundaries (minimum 8mm printable area required)');
    }

    const config: PaperConfig = {
      presetCode: partial?.presetCode || base.presetCode,
      widthMm: rawW,
      heightMm: rawH,
      displayUnit: partial?.displayUnit || base.displayUnit,
      orientation,
      marginsMm: margins,
      isThermal: Boolean(partial?.isThermal ?? base.isThermal),
    };

    return {
      config,
      widthMm,
      heightMm,
      printableWidthMm,
      printableHeightMm,
      widthPt: this.mmToPoints(widthMm),
      heightPt: this.mmToPoints(heightMm),
      marginsPt: {
        top: this.mmToPoints(margins.top),
        bottom: this.mmToPoints(margins.bottom),
        left: this.mmToPoints(margins.left),
        right: this.mmToPoints(margins.right),
      },
      widthPx: Number((widthMm * PX_PER_MM_96DPI).toFixed(2)),
      heightPx: Number((heightMm * PX_PER_MM_96DPI).toFixed(2)),
    };
  }

  async listPresets(tenantId: string): Promise<PaperPresetDto[]> {
    const systemRows: PaperPresetDto[] = STANDARD_PRESETS.map((s) => ({
      id: `sys_paper_${s.code.toLowerCase()}`,
      tenantId: 'system',
      code: s.code,
      name: s.name,
      category: s.category,
      widthMm: s.widthMm,
      heightMm: s.heightMm,
      orientation: s.orientation,
      marginsMm: { ...s.marginsMm },
      isThermal: s.isThermal,
      isSystem: true,
      isActive: true,
      description: s.description,
    }));

    const dbRows = await this.loadTenantPresetsFromDb(tenantId);
    const tenantRows = dbRows ?? Array.from((this.customPresets.get(tenantId) || new Map()).values());
    const byCode = new Map<string, PaperPresetDto>();
    systemRows.forEach((r) => byCode.set(r.code, r));
    tenantRows.forEach((r) => byCode.set(r.code, r));
    return Array.from(byCode.values());
  }

  async createOrUpdatePreset(
    tenantId: string,
    input: Omit<PaperPresetDto, 'id' | 'tenantId' | 'isSystem'> & { id?: string },
  ): Promise<PaperPresetDto> {
    const code = input.code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    if (!code) throw new BadRequestException('Paper preset code is required');

    this.normalizeAndValidate({
      presetCode: 'CUSTOM',
      widthMm: input.widthMm,
      heightMm: input.heightMm,
      displayUnit: 'mm',
      orientation: input.orientation,
      marginsMm: input.marginsMm,
      isThermal: input.isThermal,
    });

    const record: PaperPresetDto = {
      id: input.id || `paper_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      code,
      name: input.name.trim(),
      category: input.category || 'custom',
      widthMm: Number(input.widthMm),
      heightMm: Number(input.heightMm),
      orientation: input.orientation || 'portrait',
      marginsMm: { ...input.marginsMm },
      isThermal: Boolean(input.isThermal),
      isSystem: false,
      isActive: input.isActive !== false,
      description: input.description,
    };

    const tenantMap = this.customPresets.get(tenantId) || new Map<string, PaperPresetDto>();
    tenantMap.set(record.id, record);
    this.customPresets.set(tenantId, tenantMap);

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO document_paper_presets
           (id, tenant_id, code, name, category, width_mm, height_mm, orientation,
            margin_top_mm, margin_bottom_mm, margin_left_mm, margin_right_mm,
            is_thermal, is_system, is_active, description, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,false,$14,$15,CURRENT_TIMESTAMP)
         ON CONFLICT (tenant_id, code) DO UPDATE SET
           name = EXCLUDED.name, category = EXCLUDED.category,
           width_mm = EXCLUDED.width_mm, height_mm = EXCLUDED.height_mm,
           orientation = EXCLUDED.orientation,
           margin_top_mm = EXCLUDED.margin_top_mm, margin_bottom_mm = EXCLUDED.margin_bottom_mm,
           margin_left_mm = EXCLUDED.margin_left_mm, margin_right_mm = EXCLUDED.margin_right_mm,
           is_thermal = EXCLUDED.is_thermal, is_active = EXCLUDED.is_active,
           description = EXCLUDED.description, updated_at = CURRENT_TIMESTAMP`,
        [
          record.id,
          tenantId,
          record.code,
          record.name,
          record.category,
          record.widthMm,
          record.heightMm,
          record.orientation,
          record.marginsMm.top,
          record.marginsMm.bottom,
          record.marginsMm.left,
          record.marginsMm.right,
          record.isThermal,
          record.isActive,
          record.description || null,
        ],
        tenantId,
      );
    }

    return record;
  }

  async deletePreset(tenantId: string, presetId: string): Promise<{ deleted: boolean }> {
    const tenantMap = this.customPresets.get(tenantId);
    let existed = tenantMap?.delete(presetId) ?? false;

    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query(
        `DELETE FROM document_paper_presets WHERE id = $1 AND tenant_id = $2 AND is_system = false`,
        [presetId, tenantId],
        tenantId,
      );
      existed = existed || (res.rowCount ?? 0) > 0;
    }

    if (!existed) {
      throw new NotFoundException(`Custom paper preset '${presetId}' not found`);
    }
    return { deleted: true };
  }

  private async loadTenantPresetsFromDb(tenantId: string): Promise<PaperPresetDto[] | null> {
    if (!this.dbService?.getPool?.()) return null;
    try {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM document_paper_presets WHERE tenant_id = $1 ORDER BY is_system DESC, name ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        tenantId: String(r.tenant_id),
        code: String(r.code),
        name: String(r.name),
        category: (String(r.category || 'custom') as PaperPresetCategory),
        widthMm: Number(r.width_mm),
        heightMm: Number(r.height_mm),
        orientation: (String(r.orientation) === 'landscape' ? 'landscape' : 'portrait'),
        marginsMm: {
          top: Number(r.margin_top_mm),
          bottom: Number(r.margin_bottom_mm),
          left: Number(r.margin_left_mm),
          right: Number(r.margin_right_mm),
        },
        isThermal: Boolean(r.is_thermal),
        isSystem: Boolean(r.is_system),
        isActive: Boolean(r.is_active),
        description: r.description ? String(r.description) : undefined,
      }));
    } catch (err) {
      this.logger.warn(`[PaperSizeService] Failed loading DB presets: ${(err as Error).message}`);
      return null;
    }
  }
}
