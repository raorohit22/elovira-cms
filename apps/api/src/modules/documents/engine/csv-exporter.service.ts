/**
 * @fileoverview Hardened RFC 4180 Streaming CSV Export Engine
 * @module modules/documents/engine/csv-exporter.service
 * @description
 * Centralized CSV serializer supporting column projection/reordering, custom headers,
 * date/number formatting, configurable delimiters, UTF-8 BOM, streaming generation,
 * and OWASP CSV formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`).
 */

import { Injectable } from '@nestjs/common';
import type { CsvDelimiter, CsvExportOptions, ExportColumnSpec } from '@elovira/contracts';

const FORMULA_INJECTION_RE = /^[\s]*[=+\-@\t\r]/;

@Injectable()
export class CsvExporterService {
  sanitizeAndEscapeCell(value: unknown, delimiter: CsvDelimiter = ','): string {
    if (value === null || value === undefined) return '';
    let str = value instanceof Date ? value.toISOString() : String(value);

    // Neutralize Excel/Calc formula injection vectors even with leading whitespace
    if (FORMULA_INJECTION_RE.test(str)) {
      str = `'${str}`;
    }

    if (str.includes('"') || str.includes('\n') || str.includes('\r') || str.includes(delimiter)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  formatCellValue(value: unknown, col?: ExportColumnSpec, options?: CsvExportOptions): unknown {
    if (value === null || value === undefined) return '';
    if ((col?.type === 'date' || col?.type === 'datetime') && value) {
      const dt = value instanceof Date ? value : new Date(String(value));
      if (!Number.isNaN(dt.getTime())) {
        if (options?.dateFormat === 'iso' || col.type === 'datetime') return dt.toISOString();
        return dt.toISOString().slice(0, 10);
      }
    }
    if ((col?.type === 'number' || col?.type === 'currency') && value !== '') {
      const n = Number(value);
      if (Number.isFinite(n)) {
        const decimals = options?.numberDecimals ?? 2;
        return Number.isInteger(n) && col.type === 'number' ? String(n) : n.toFixed(decimals);
      }
    }
    if (col?.type === 'boolean') return Boolean(value) ? 'Yes' : 'No';
    return value;
  }

  generateCsvBuffer(
    columns: ReadonlyArray<ExportColumnSpec>,
    rows: ReadonlyArray<Record<string, unknown>>,
    options: CsvExportOptions = {},
  ): Buffer {
    const chunks = Array.from(this.streamCsvChunks(columns, rows, options));
    return Buffer.concat(chunks);
  }

  *streamCsvChunks(
    columns: ReadonlyArray<ExportColumnSpec>,
    rows: ReadonlyArray<Record<string, unknown>>,
    options: CsvExportOptions = {},
  ): Generator<Buffer> {
    const delimiter: CsvDelimiter = options.delimiter || ',';
    const includeBom = options.includeBom ?? true;

    if (includeBom) {
      yield Buffer.from('\uFEFF', 'utf8');
    }

    const headerLine = columns.map((c) => this.sanitizeAndEscapeCell(c.header, delimiter)).join(delimiter);
    yield Buffer.from(`${headerLine}\r\n`, 'utf8');

    const batch: string[] = [];
    for (const row of rows) {
      const line = columns
        .map((c) => this.sanitizeAndEscapeCell(this.formatCellValue(row[c.key], c, options), delimiter))
        .join(delimiter);
      batch.push(line);
      if (batch.length >= 250) {
        yield Buffer.from(`${batch.join('\r\n')}\r\n`, 'utf8');
        batch.length = 0;
      }
    }
    if (batch.length > 0) {
      yield Buffer.from(batch.join('\r\n'), 'utf8');
    }
  }
}
