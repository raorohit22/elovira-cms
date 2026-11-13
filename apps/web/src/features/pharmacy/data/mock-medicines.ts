/**
 * @file mock-medicines.ts
 * @description Curated mock data for the Pharmacy domain matching preclinic-original medicines.html.
 *
 * Provides initial medicine records, predefined stock batches, manufacturer lists, and category constants.
 *
 * @module features/pharmacy/data/mock-medicines
 */

import type { Medicine, MedicineCategory } from "../types/medicine";

export const PREDEFINED_CATEGORIES: MedicineCategory[] = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Injectable",
  "Ointment",
  "Drops",
  "Inhaler",
];

export const PREDEFINED_MANUFACTURERS: string[] = [
  "GlaxoSmith Pharma",
  "PharmaCare Ltd.",
  "Wellness Distributors",
  "MedSupply Co.",
  "Apex Healthcare Labs",
  "Novartis BioTech",
];

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: "med-1001",
    sku: "MED-1001",
    name: "Paracetamol 500mg",
    category: "Tablet",
    manufacturer: "GlaxoSmith Pharma",
    unitPrice: 0.15,
    stock: 24,
    reorderLevel: 30,
    expiryDate: "15 Aug 2026",
    description:
      "Widely prescribed analgesic and antipyretic agent indicated for mild-to-moderate pain management and pyrexia relief.",
    status: "Low Stock",
    batches: [
      {
        id: "b-1",
        batchNumber: "Batch #PC2201",
        quantity: 16,
        expiryDate: "15 Aug 2025",
        status: "Good",
      },
      {
        id: "b-2",
        batchNumber: "Batch #PC2198",
        quantity: 8,
        expiryDate: "02 Jun 2025",
        status: "Expiring Soon",
      },
    ],
  },
  {
    id: "med-1002",
    sku: "MED-1002",
    name: "Amoxicillin 250mg",
    category: "Capsule",
    manufacturer: "PharmaCare Ltd.",
    unitPrice: 0.42,
    stock: 12,
    reorderLevel: 25,
    expiryDate: "20 Nov 2025",
    description:
      "Broad-spectrum bactericidal penicillin antibiotic effective against susceptible Gram-positive and Gram-negative organisms.",
    status: "Low Stock",
    batches: [
      {
        id: "b-3",
        batchNumber: "Batch #AMX108",
        quantity: 12,
        expiryDate: "20 Nov 2025",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1003",
    sku: "MED-1003",
    name: "Cough Syrup 100ml",
    category: "Syrup",
    manufacturer: "Wellness Distributors",
    unitPrice: 3.2,
    stock: 142,
    reorderLevel: 20,
    expiryDate: "10 Apr 2026",
    description:
      "Demulcent expectorant and antitussive syrup formula designed to alleviate respiratory mucosa irritation and persistent dry cough.",
    status: "In Stock",
    batches: [
      {
        id: "b-4",
        batchNumber: "Batch #CS404",
        quantity: 100,
        expiryDate: "10 Apr 2026",
        status: "Good",
      },
      {
        id: "b-5",
        batchNumber: "Batch #CS392",
        quantity: 42,
        expiryDate: "15 Jan 2026",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1004",
    sku: "MED-1004",
    name: "Insulin Vials 10ml",
    category: "Injectable",
    manufacturer: "MedSupply Co.",
    unitPrice: 12.5,
    stock: 0,
    reorderLevel: 15,
    expiryDate: "30 Sep 2025",
    description:
      "Recombinant human regular insulin solution (100 IU/mL) for glycemic control in Type 1 and Type 2 diabetes mellitus.",
    status: "Out of Stock",
    batches: [],
  },
  {
    id: "med-1005",
    sku: "MED-1005",
    name: "Ibuprofen 400mg",
    category: "Tablet",
    manufacturer: "GlaxoSmith Pharma",
    unitPrice: 0.18,
    stock: 230,
    reorderLevel: 50,
    expiryDate: "05 Dec 2026",
    description:
      "Non-steroidal anti-inflammatory drug (NSAID) with pronounced anti-inflammatory, analgesic, and antipyretic actions.",
    status: "In Stock",
    batches: [
      {
        id: "b-6",
        batchNumber: "Batch #IB882",
        quantity: 150,
        expiryDate: "05 Dec 2026",
        status: "Good",
      },
      {
        id: "b-7",
        batchNumber: "Batch #IB801",
        quantity: 80,
        expiryDate: "12 Aug 2026",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1006",
    sku: "MED-1006",
    name: "Metformin 500mg",
    category: "Tablet",
    manufacturer: "PharmaCare Ltd.",
    unitPrice: 0.22,
    stock: 180,
    reorderLevel: 40,
    expiryDate: "18 Jul 2026",
    description:
      "Biguanide antihyperglycemic medicine improving glucose tolerance and insulin sensitivity in patients with Type 2 diabetes.",
    status: "In Stock",
    batches: [
      {
        id: "b-8",
        batchNumber: "Batch #MF554",
        quantity: 180,
        expiryDate: "18 Jul 2026",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1007",
    sku: "MED-1007",
    name: "Cetirizine 10mg",
    category: "Tablet",
    manufacturer: "Wellness Distributors",
    unitPrice: 0.12,
    stock: 95,
    reorderLevel: 25,
    expiryDate: "28 Feb 2027",
    description:
      "Second-generation H1-antihistamine for symptomatic relief of allergic rhinitis, pruritus, and chronic urticaria.",
    status: "In Stock",
    batches: [
      {
        id: "b-9",
        batchNumber: "Batch #CT902",
        quantity: 95,
        expiryDate: "28 Feb 2027",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1008",
    sku: "MED-1008",
    name: "Azithromycin 500mg",
    category: "Tablet",
    manufacturer: "MedSupply Co.",
    unitPrice: 1.15,
    stock: 8,
    reorderLevel: 20,
    expiryDate: "14 May 2026",
    description:
      "Macrolide antibiotic active against upper and lower respiratory tract infections, skin infections, and urogenital pathogens.",
    status: "Low Stock",
    batches: [
      {
        id: "b-10",
        batchNumber: "Batch #AZ204",
        quantity: 8,
        expiryDate: "14 May 2026",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1009",
    sku: "MED-1009",
    name: "Hydrocortisone 1% Cream",
    category: "Ointment",
    manufacturer: "PharmaCare Ltd.",
    unitPrice: 4.5,
    stock: 45,
    reorderLevel: 15,
    expiryDate: "09 Oct 2026",
    description:
      "Topical corticosteroid formulation providing targeted relief for dermatological inflammation, eczema, and acute dermatitis.",
    status: "In Stock",
    batches: [
      {
        id: "b-11",
        batchNumber: "Batch #HC110",
        quantity: 45,
        expiryDate: "09 Oct 2026",
        status: "Good",
      },
    ],
  },
  {
    id: "med-1010",
    sku: "MED-1010",
    name: "Salbutamol Inhaler 100mcg",
    category: "Inhaler",
    manufacturer: "GlaxoSmith Pharma",
    unitPrice: 8.9,
    stock: 0,
    reorderLevel: 10,
    expiryDate: "19 Dec 2025",
    description:
      "Selective beta-2 adrenergic bronchodilator aerosol inhaler providing rapid relief for acute asthma and bronchospasm.",
    status: "Out of Stock",
    batches: [],
  },
];
