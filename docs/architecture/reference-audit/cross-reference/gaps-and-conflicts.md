# Reference Gaps, Schema Conflicts & Realignment Strategy

**Document ID:** AUD-XR-005  
**Target Codebases:** `react-preclinic` (Frontend) & `backend` (Backend)  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This document analyses the structural mismatches, schema conflicts, and operational gaps identified between `react-preclinic` and `backend`. Resolving these gaps is critical to ensure that Elovira does not inherit broken assumptions or incompatible data flows.

---

## 2. Identified Schema & Structural Conflicts

| Conflict Area | Frontend Reference (`react-preclinic`) | Backend Reference (`backend`) | Impact on Integration | Resolution Strategy in Elovira |
| :--- | :--- | :--- | :--- | :--- |
| **Routing Engine** | `@tanstack/react-router` with giant 5,262-line generated manifest (`routeTree.gen.ts`). | RESTful NestJS controllers with standard resource routing (`/api/v1/*`). | **Friction:** Incompatible with user's architectural standard. | **Mandate Applied:** Completely replace with clean `react-router-dom` configuration with modular layout wrappers. |
| **Data Models & Casing** | CamelCase properties with mock field names (`doctorName`, `bookingsCount`, `patientAvatar`). | Snake_case database tables (`cln_patients`, `his_appointments`, `mrn`, `blood_group`). | **High Drift:** Direct API calls will fail or drop properties during serialization. | Standardize canonical types in `packages/contracts` and `packages/shared-types` with automated camelCase transformation interceptors. |
| **State Ownership** | Hardcoded mock arrays inlined inside view components. Local UI state mutations. | PostgreSQL relational tables with ACID transactions and RLS constraints. | **Mock Illusion:** UI appears functional in prototype, but mutations do not persist. | Replace all local mock arrays with typed TanStack Query hooks fetching from NestJS API controllers. |
| **Missing UI Representations** | Hundreds of UI pages for marketing/blogs/announcements. | Backend features 57 advanced HIS modules (Cath Lab, Blood Bank, RIS/PACS, Operating Theatre, ABDM). | **Asymmetry:** Backend has powerful clinical modules that have zero UI representation in the frontend. | Prioritize Wave 1 core clinical UI screens first; design dedicated UI components for secondary modules in subsequent waves. |
| **Missing Backend Endpoints** | Frontend has pages for public blogs, blog categories, marketing announcements, cron job UI. | Backend is strictly an enterprise healthcare core platform without CMS blog engines. | **Orphaned Pages:** Template contains irrelevant theme pages. | Strip out non-essential theme routes (blogs, marketing) to keep Elovira lean and focused on healthcare management. |
| **Multi-Tenancy Handshake** | Frontend store (`layout.ts`) has no concept of multi-tenancy or active organization ID. | Backend strictly requires `x-tenant-id` header or subdomain context, failing closed with 401/403. | **Blocker:** Frontend requests would be rejected by backend tenant middleware. | Add `TenantContext` and active organization switcher into frontend shell, automatically attaching `x-tenant-id` to all Axios/Fetch calls. |

---

## 3. Realignment & Unification Plan

```
┌───────────────────────────────────────┐
│     Elovira Realignment Strategy      │
└───────────────────────────────────────┘
                   │
                   ├─ 1. Eliminate Non-Clinical Theme Pages (Blogs, Testimonials, Marketing)
                   │
                   ├─ 2. Retain & Adapt Design System (Tailwind v4 tokens, Radix UI primitives)
                   │
                   ├─ 3. Retain & Standardize ECharts Suite (Area, Bar, Line, Donut in @elovira/ui)
                   │
                   ├─ 4. Replace TanStack Router with react-router-dom
                   │
                   └─ 5. Connect Real TanStack Query Hooks to NestJS REST Controllers via @elovira/contracts
```
