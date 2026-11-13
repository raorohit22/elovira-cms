/**
 * @file index.tsx
 * @description Legacy route redirect from /transactions to /finance-accounts/transactions.
 *
 * @module routes/transactions/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/transactions/")({
  beforeLoad: () => {
    throw redirect({ to: "/finance-accounts/transactions" });
  },
  component: () => null,
});

export default Route;
