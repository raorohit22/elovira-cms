/**
 * Enterprise Clinical Mock Datasets
 *
 * Provides realistic domain entity generators for clinical performance testing,
 * headless data table virtualization, and financial formula aggregations.
 *
 * @module data/clinicalData
 */

/**
 * Domain entity representing an inpatient clinical patient admission record.
 */
export interface ClinicalPatientRecord {
  /** Internal database record identifier (e.g. PAT-10001) */
  id: string
  /** Official Medical Record Number (MRN) unique to patient */
  mrn: string
  /** Full patient name */
  patientName: string
  /** Patient age in years */
  age: number
  /** Biological sex */
  gender: "Male" | "Female" | "Other"
  /** Admitting clinical department */
  department: string
  /** Attending primary physician */
  doctor: string
  /** Assigned room / bed location */
  roomNumber: string
  /** Primary medical diagnosis */
  diagnosis: string
  /** Admission date formatted in ISO-8601 (YYYY-MM-DD) */
  admissionDate: string
  /** Current clinical admission status */
  status: "Admitted" | "Discharged" | "Under Observation" | "ICU"
  /** Primary health insurance payor */
  insuranceProvider: string
  /** Total charges billed for episode of care (USD) */
  totalBilled: number
  /** Amount paid to date by insurer and patient (USD) */
  paidAmount: number
  /** Outstanding balance due (USD) */
  balanceDue: number
}

const FIRST_NAMES = ["James", "Emma", "Liam", "Olivia", "Noah", "Ava", "William", "Sophia", "Oliver", "Isabella", "Benjamin", "Mia", "Lucas", "Charlotte", "Henry", "Amelia", "Alexander", "Harper", "Mason", "Evelyn"]
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"]

const DEPARTMENTS = ["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Oncology", "Gastroenterology", "Pulmonology", "Dermatology", "Emergency", "Nephrology"]
const DOCTORS: Record<string, string[]> = {
  Cardiology: ["Dr. Sarah Jenkins", "Dr. David Miller", "Dr. Rajiv Patel"],
  Neurology: ["Dr. Elena Rostova", "Dr. Marcus Vance", "Dr. Susan Lin"],
  Orthopedics: ["Dr. Robert King", "Dr. Chloe Adams", "Dr. James Wilson"],
  Pediatrics: ["Dr. Maya Gupta", "Dr. Arthur Pendelton"],
  Oncology: ["Dr. Lisa Ray", "Dr. Kenneth Clarke"],
  Gastroenterology: ["Dr. Frank Martin", "Dr. Naomi Campbell"],
  Pulmonology: ["Dr. Kevin Hall", "Dr. Rachel Green"],
  Dermatology: ["Dr. Samuel Taylor", "Dr. Jessica Fox"],
  Emergency: ["Dr. Ethan Hunt", "Dr. Bruce Wayne"],
  Nephrology: ["Dr. Victor Stone", "Dr. Diana Prince"],
}

const DIAGNOSES = ["Acute Myocardial Infarction", "Hypertension Stage 2", "Type 2 Diabetes Mellitus", "Pneumonia", "Chronic Kidney Disease", "Cerebral Ischemia", "Lumbar Disc Herniation", "Cholecystitis", "Bronchial Asthma", "Severe Sepsis"]
const STATUSES: ClinicalPatientRecord["status"][] = ["Admitted", "Discharged", "Under Observation", "ICU"]
const INSURERS = ["Blue Cross", "Aetna Health", "UnitedHealthcare", "Cigna", "Medicare", "Kaiser Permanente", "Humana", "Self-Pay"]

/**
 * Generates an array of deterministic clinical patient records for testing data tables,
 * virtualization, sorting, and multi-field filtering.
 *
 * @param count - Total records to generate (defaults to 1000).
 * @returns Array of populated ClinicalPatientRecord objects.
 */
export function generateClinicalRecords(count: number = 1000): ClinicalPatientRecord[] {
  const records: ClinicalPatientRecord[] = []

  for (let i = 1; i <= count; i++) {
    const fName = FIRST_NAMES[i % FIRST_NAMES.length]
    const lName = LAST_NAMES[(i * 3) % LAST_NAMES.length]
    const dept = DEPARTMENTS[i % DEPARTMENTS.length]
    const docList = DOCTORS[dept] || ["Dr. General"]
    const doctor = docList[i % docList.length]
    const age = 18 + (i * 7) % 72
    const gender = i % 2 === 0 ? "Male" : "Female"
    const billed = 1500 + ((i * 137) % 45000)
    const paid = Math.min(billed, Math.round(billed * (0.4 + ((i * 13) % 60) / 100)))

    records.push({
      id: `PAT-${10000 + i}`,
      mrn: `MRN-${String(100000 + i)}`,
      patientName: `${fName} ${lName}`,
      age,
      gender,
      department: dept,
      doctor,
      roomNumber: `${dept.substring(0, 3).toUpperCase()}-${100 + (i % 50)}`,
      diagnosis: DIAGNOSES[i % DIAGNOSES.length],
      admissionDate: new Date(Date.now() - (i % 90) * 86400000).toISOString().split("T")[0],
      status: STATUSES[i % STATUSES.length],
      insuranceProvider: INSURERS[i % INSURERS.length],
      totalBilled: billed,
      paidAmount: paid,
      balanceDue: billed - paid,
    })
  }

  return records
}

/**
 * Domain entity representing quarterly departmental clinic revenue and expenditure.
 */
export interface ClinicFinancialRecord {
  /** Unique financial ledger code */
  id: string
  /** Fiscal reporting quarter */
  quarter: "Q1" | "Q2" | "Q3" | "Q4"
  /** Fiscal calendar year */
  year: number
  /** Department incurring revenue or cost */
  department: string
  /** Service category */
  category: "Surgical" | "Diagnostics" | "Pharmacy" | "Outpatient" | "Emergency"
  /** Clinical service or procedure title */
  serviceName: string
  /** Total procedures or service units delivered */
  unitsSold: number
  /** Cost per unit delivered (USD) */
  unitCost: number
  /** Gross revenue recognized (USD) */
  revenue: number
  /** Total operating expenses (USD) */
  expense: number
  /** Calculated operating margin */
  profitMargin?: number
  /** Departmental annual budget target (USD) */
  budgetTarget: number
}

export type HospitalFinancialRecord = ClinicFinancialRecord;

const QUARTERS: ClinicFinancialRecord["quarter"][] = ["Q1", "Q2", "Q3", "Q4"]
const CATEGORIES: ClinicFinancialRecord["category"][] = ["Surgical", "Diagnostics", "Pharmacy", "Outpatient", "Emergency"]

/**
 * Generates clinic financial dataset for aggregation, formula computation, and pivot analysis.
 *
 * @param count - Total ledger rows to synthesize (defaults to 500).
 * @returns Array of ClinicFinancialRecord objects.
 */
export function generateFinancialRecords(count: number = 500): ClinicFinancialRecord[] {
  const records: ClinicFinancialRecord[] = []

  for (let i = 1; i <= count; i++) {
    const dept = DEPARTMENTS[i % DEPARTMENTS.length]
    const cat = CATEGORIES[i % CATEGORIES.length]
    const units = 50 + ((i * 43) % 2500)
    const cost = 20 + ((i * 19) % 350)
    const revPerUnit = cost * (1.3 + ((i * 7) % 50) / 100)
    const revenue = Math.round(units * revPerUnit)
    const expense = Math.round(units * cost)

    records.push({
      id: `FIN-${1000 + i}`,
      quarter: QUARTERS[i % QUARTERS.length],
      year: 2024 + (i % 3),
      department: dept,
      category: cat,
      serviceName: `${dept} ${cat} Service ${1 + (i % 8)}`,
      unitsSold: units,
      unitCost: cost,
      revenue,
      expense,
      budgetTarget: Math.round(revenue * 1.05),
    })
  }

  return records
}
