/**
 * @file grid-export.ts
 * @description Export utilities for converting tabular data to RFC 4180 compliant CSV.
 *
 * Extracts visible table headers and active row datasets, handles quotes and special characters,
 * and initiates automatic browser file downloads.
 *
 * Architecture Notes:
 * - Pure formatting functions coupled with safe browser anchor download trigger (Rule 8).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Strips action buttons and checkbox selection columns from exported output.
 */

/**
 * Escapes a cell value for standard CSV compatibility (RFC 4180).
 */
export function escapeCSVValue(val: unknown): string {
  if (val === null || val === undefined) {
    return '';
  }
  if (val instanceof Date) {
    return val.toISOString().split('T')[0];
  }
  const str = String(val);
  // If string contains comma, quote, or newline, enclose in quotes and escape internal quotes
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export interface CSVColumn {
  id: string;
  label: string;
}

/**
 * Converts column definitions and row records into a standard CSV string.
 */
export function generateCSVString(
  columns: CSVColumn[],
  rows: Array<Record<string, unknown>>,
): string {
  const filteredColumns = columns.filter(
    (col) => col.id !== 'select' && col.id !== 'actions' && col.id !== 'expander',
  );

  const headerRow = filteredColumns.map((col) => escapeCSVValue(col.label)).join(',');

  const dataRows = rows.map((row) => {
    return filteredColumns.map((col) => escapeCSVValue(row[col.id])).join(',');
  });

  return [headerRow, ...dataRows].join('\r\n');
}

/**
 * Triggers a browser download of a CSV file given data records and columns.
 */
export function downloadCSV(
  columns: CSVColumn[],
  rows: Array<Record<string, unknown>>,
  filename = `export-${new Date().toISOString().split('T')[0]}.csv`,
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const csvContent = generateCSVString(columns, rows);
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
