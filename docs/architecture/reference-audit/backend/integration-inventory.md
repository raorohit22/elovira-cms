# Backend Interoperability & Integration Inventory (`backend`)

**Document ID:** AUD-BE-007  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

Healthcare software cannot exist in a vacuum; it must interoperate with national digital health networks, diagnostic instrumentation, imaging modalities, payment gateways, and telecommunications providers.

This inventory audits the external integration adapters implemented in the backend reference, specifically:
1. **ABDM India (Ayushman Bharat Digital Mission)** — Modules M1, M2, and M3.
2. **HL7 v2.x & HL7 FHIR R4 Standards** — Inter-hospital messaging and standard resource bundles.
3. **RIS / PACS Imaging** — DICOM worklist metadata and radiologist workstation integration.
4. **Payment Gateways & Communications** — Stripe/Razorpay webhooks and multi-channel SMS/WhatsApp notification waterfalls.

---

## 2. ABDM India Ecosystem Integration (`abdm-india`)

Located in `src/apps/his/modules/abdm-india/`:
* **Milestone 1 (M1 - ABHA Creation & Verification):**
  * Implements Aadhaar OTP and demographic verification workflows to generate 14-digit ABHA numbers and ABHA addresses (`patient@abdm`).
  * Integrates with National Health Authority (NHA) gateway endpoints via OAuth 2.0 client credentials (`ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`).
* **Milestone 2 (M2 - Health Information Provider - HIP Discovery & Linking):**
  * Handles inbound discovery requests from NHA gateway matching patient phone and name against `his_patients`.
  * Generates cryptographically signed Link Tokens to bind local hospital records (care contexts) to the patient's ABHA wallet.
* **Milestone 3 (M3 - Health Information User - HIU Consent Management & Data Transfer):**
  * Receives consent requests from patients or requesting health facilities via gateway webhooks.
  * Encrypts clinical health records using Diffie-Hellman Key Exchange (ECDH) with AES-GCM 256-bit encryption before pushing over gateway data transfer channels.

### Audit Finding
The reference contains verified data structures (`AbhaProfileRecord`, `AbdmConsentArtifactRecord`) and cryptographic utilities. In development mode, mock gateway responders are implemented. **Elovira must not claim production ABDM certification until tested and certified against the official NHA Sandbox environment.**

---

## 3. HL7 Standards Subsystem (`fhir-and-hl7`)

Located in `src/apps/his/modules/fhir-and-hl7/`:
* **HL7 v2.x Pipeline:**
  * Ingests ER7-formatted text messages (e.g. `ADT^A01` Admit Patient, `ORM^O01` Order Message, `ORU^R01` Observation Result).
  * Automatically returns compliant `MSA-AA` (Application Accept) acknowledgement messages over TCP/MLLP or HTTP endpoints.
* **HL7 FHIR R4 Standard Bundles:**
  * Translates internal PostgreSQL records (`his_patients`, `his_encounters`, `his_prescriptions`) into compliant FHIR R4 JSON Resource Bundles.
  * Supports FHIR Resources: `Patient`, `Encounter`, `Condition`, `MedicationRequest`, `Observation`, `DiagnosticReport`.

---

## 4. Diagnostics & Radiology Subsystem (`ris-pacs`)

Located in `src/apps/his/modules/ris-pacs/`:
* **Modality Worklist (MWL):** Exposes DICOM Modality Worklist feeds for radiology imaging equipment (CT, MRI, X-Ray, Ultrasound).
* **PACS Viewer Handshake:** Stores Study Instance UIDs (`0020,000D`) and Series Instance UIDs, launching external zero-footprint web viewers (e.g. OHIF Viewer) via signed URL tokens.

---

## 5. Communications & Payments Integration

* **Omnichannel Notification Waterfall (`notifications` / `communications-notifications`):**
  * Prioritized failover dispatch across Push Notification $\rightarrow$ WhatsApp Business API $\rightarrow$ SMS (Twilio/Gupshup) $\rightarrow$ Email (SMTP / Amazon SES).
  * Enforces patient quiet hours (no non-critical SMS between 21:00 and 08:00) and regulatory opt-out preferences.
* **Payment Gateways & Webhooks (`banking-and-payment-gateway`):**
  * Ingests real-time payment webhooks from Stripe and Razorpay.
  * Validates webhook cryptographic signatures (`stripe-signature` / `x-razorpay-signature`) using raw request buffers before updating `his_payment_transactions`.

---

## 6. Recommendations for Elovira Foundation

1. Extract all external communication and gateway clients into `apps/api/src/integrations/`.
2. Abstract ABDM, HL7, and Payment Gateways behind interface ports (`AbdmGatewayPort`, `PaymentGatewayPort`) with mock adapters for development and tested adapters for production.
