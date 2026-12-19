/**
 * @file grid-export.ts
 * @description Hardened enterprise CSV utilities for DataTable & UI exports.
 *
 * Enforces RFC 4180 escaping, OWASP CSV formula-injection neutralization,
 * nested dot-path accessor extraction, configurable delimiters, and UTF-8 BOM.
 */

export type GridCSVDelimiter = "," | ";" | "\t" | "|";

export interface CSVColumn {
  id: string;
  label: string;
  accessorKey?: string;
  accessorFn?: (row: Record<string, unknown>) => unknown;
}

export interface CSVExportConfig {
  delimiter?: GridCSVDelimiter;
  includeBom?: boolean;
  filename?: string;
}

const FORMULA_INJECTION_RE = /^[\s]*[=+\-@\t\r]/;

export function resolveRowColumnValue(row: Record<string, unknown>, col: CSVColumn): unknown {
  if (typeof col.accessorFn === "function") {
    return col.accessorFn(row);
  }
  const keyPath = col.accessorKey || col.id;
  if (!keyPath) return "";
  if (keyPath in row) return row[keyPath];
  if (keyPath.includes(".")) {
    let cursor: unknown = row;
    for (const seg of keyPath.split(".")) {
      if (cursor === null || cursor === undefined || typeof cursor !== "object") return "";
      cursor = (cursor as Record<string, unknown>)[seg];
    }
    return cursor;
  }
  return undefined;
}

/**
 * Escapes and formula-neutralizes a single cell for RFC 4180 CSV compatibility.
 */
export function escapeCSVValue(val: unknown, delimiter: GridCSVDelimiter = ","): string {
  if (val === null || val === undefined) {
    return "";
  }
  let str = val instanceof Date ? val.toISOString().split("T")[0] : String(val);

  if (FORMULA_INJECTION_RE.test(str)) {
    str = `'${str}`;
  }

  if (str.includes('"') || str.includes("\n") || str.includes("\r") || str.includes(delimiter)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Converts column definitions and row records into a hardened RFC 4180 CSV string.
 */
export function generateCSVString(
  columns: CSVColumn[],
  rows: Array<Record<string, unknown>>,
  config: CSVExportConfig = {}
): string {
  const delimiter: GridCSVDelimiter = config.delimiter || ",";
  const filteredColumns = columns.filter(
    (col) => col.id !== "select" && col.id !== "actions" && col.id !== "expander"
  );

  const headerRow = filteredColumns.map((col) => escapeCSVValue(col.label, delimiter)).join(delimiter);

  const dataRows = rows.map((row) =>
    filteredColumns
      .map((col) => escapeCSVValue(resolveRowColumnValue(row, col), delimiter))
      .join(delimiter)
  );

  return [headerRow, ...dataRows].join("\r\n");
}

/**
 * Triggers a browser download of a hardened UTF-8 BOM CSV file.
 */
export function downloadCSV(
  columns: CSVColumn[],
  rows: Array<Record<string, unknown>>,
  filenameOrConfig: string | CSVExportConfig = `export-${new Date().toISOString().split("T")[0]}.csv`
): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const config: CSVExportConfig =
    typeof filenameOrConfig === "string" ? { filename: filenameOrConfig } : filenameOrConfig;
  const filename = config.filename || `export-${new Date().toISOString().split("T")[0]}.csv`;
  const includeBom = config.includeBom ?? true;

  const csvContent = generateCSVString(columns, rows, config);
  const parts = includeBom ? ["\uFEFF", csvContent] : [csvContent];
  const blob = new Blob(parts, { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
