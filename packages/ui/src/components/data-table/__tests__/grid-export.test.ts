import { describe, expect, it } from "vitest";
import { escapeCSVValue, generateCSVString, resolveRowColumnValue } from "../grid-export";

describe("@elovira/ui grid-export CSV hardening", () => {
  it("neutralizes Excel/Calc formula injection vectors and handles quotes/newlines", () => {
    expect(escapeCSVValue("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCSVValue("+1234")).toBe("'+1234");
    expect(escapeCSVValue("-100")).toBe("'-100");
    expect(escapeCSVValue("@cmd")).toBe("'@cmd");
    expect(escapeCSVValue('Hello, "Clinic"')).toBe('"Hello, ""Clinic"""');
    expect(escapeCSVValue("a;b", ";")).toBe('"a;b"');
  });

  it("resolves nested dot-path columns and accessorFn safely", () => {
    const row = { patient: { name: "Jane Doe", mrn: "MRN-99" }, total: 250 };
    expect(resolveRowColumnValue(row, { id: "patient.name", label: "Patient" })).toBe("Jane Doe");
    expect(
      resolveRowColumnValue(row, {
        id: "computed",
        label: "Computed",
        accessorFn: (r) => `${(r.patient as { mrn: string }).mrn}: $${r.total}`,
      }),
    ).toBe("MRN-99: $250");

    const csv = generateCSVString(
      [
        { id: "select", label: "Select" },
        { id: "patient.name", label: "Patient" },
        { id: "total", label: "Total" },
        { id: "actions", label: "Actions" },
      ],
      [row],
      { delimiter: ";" },
    );
    expect(csv).toBe("Patient;Total\r\nJane Doe;250");
  });
});
