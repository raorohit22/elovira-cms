/**
 * @file index.tsx
 * @description Finance & Accounts route redirect for /finance-accounts/insurance-claims to canonical /insurance-claims.
 *
 * @module routes/finance-accounts/insurance-claims/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/finance-accounts/insurance-claims/")({
  beforeLoad: () => {
    throw redirect({ to: "/insurance-claims" });
  },
  component: () => null,
});

export default Route;
