/**
 * @file LockScreenView.tsx
 * @description Route view bridging `/lock-screen` directly to Fast Lock or login redirect.
 * @module features/auth/components/LockScreenView
 */

import React, { useEffect } from "react";
import { Navigate, useNavigate } from "react-router";
import { Lock } from "lucide-react";
import { Button, Card, CardContent, Spinner } from "@elovira/ui";
import { useAuthStore } from "@/store/auth";
import { useFastLockStore } from "@/store/fast-lock";
import {
  useFastLockStatusQuery,
  useLockSessionMutation,
} from "@/features/fast-lock/hooks/useFastLock";
import { LockScreen } from "@/features/fast-lock/components/LockScreen";
import { PinSetupDialog } from "@/features/fast-lock/components/PinSetupDialog";
import { resolveDefaultLandingRoute } from "@/config/route-permissions";
import { AuthBasicLayout } from "./AuthLayouts";

export const LockScreenView: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user, checkAuth } = useAuthStore();
  const isLocked = useFastLockStore((s) => s.isLocked);
  const setupDialogOpen = useFastLockStore((s) => s.setupDialogOpen);
  const openSetupDialog = useFastLockStore((s) => s.openSetupDialog);
  const closeSetupDialog = useFastLockStore((s) => s.closeSetupDialog);

  const { data: status, isLoading: loadingStatus } = useFastLockStatusQuery(isAuthenticated);
  const lockSession = useLockSessionMutation();

  useEffect(() => {
    if (!user && !isLoading && isAuthenticated) {
      void checkAuth();
    }
  }, [user, isLoading, isAuthenticated, checkAuth]);

  useEffect(() => {
    if (isAuthenticated && status?.isEnabled && !status.isLocked && !lockSession.isPending) {
      void lockSession.mutateAsync("MANUAL");
    }
  }, [isAuthenticated, status?.isEnabled, status?.isLocked, lockSession]);

  if (!isLoading && !isAuthenticated) {
    return <Navigate to="/login-cover" replace />;
  }

  if (isLoading || loadingStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-7 w-7 text-primary" />
      </div>
    );
  }

  if (isLocked || status?.isLocked) {
    return <LockScreen />;
  }

  const landingRoute = resolveDefaultLandingRoute(user);

  return (
    <AuthBasicLayout>
      <Card className="border border-border bg-card rounded-xs shadow-xs p-6">
        <CardContent className="p-0 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">Configure Fast Lock PIN</h2>
            <p className="text-xs text-muted-foreground">
              Set up your 6-digit PIN before locking this workstation session.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => openSetupDialog(true)}
              className="w-full bg-primary text-white rounded-xs"
            >
              Create 6-Digit PIN &amp; Lock
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate(landingRoute, { replace: true })}
              className="w-full rounded-xs"
            >
              Return to Workspace
            </Button>
          </div>
        </CardContent>
      </Card>
      <PinSetupDialog
        open={setupDialogOpen}
        onOpenChange={(open) => (open ? openSetupDialog(true) : closeSetupDialog())}
        lockAfterSetup
      />
    </AuthBasicLayout>
  );
};
