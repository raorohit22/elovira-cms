/**
 * @file Error403View.tsx
 * @description Accessible 403 Forbidden Access Denied page with safe role-aware return navigation.
 * @module features/errors/components/Error403View
 */

import React from 'react';
import { Link } from 'react-router';
import { ShieldAlert, ChevronLeft, LogIn } from 'lucide-react';
import { Button } from '@elovira/ui';
import { useCurrentUser } from '@/hooks/use-permissions';
import { resolveDefaultLandingRoute } from '@/config/route-permissions';
import logo from '@/assets/img/logo.svg';
import logoWhite from '@/assets/img/logo-white.svg';
import bgTop from '@/assets/img/auth/auth-bg-top.png';
import bgBot from '@/assets/img/auth/auth-bg-bot.png';

export const Error403View: React.FC<{ requestedPath?: string }> = ({ requestedPath }) => {
  const user = useCurrentUser();
  const safeLanding = resolveDefaultLandingRoute(user);

  return (
    <div
      role="alert"
      aria-labelledby="error-403-title"
      className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-slate-50/60 dark:bg-slate-950"
    >
      <img
        src={bgTop}
        alt=""
        className="absolute top-0 right-0 pointer-events-none select-none max-w-xs sm:max-w-sm opacity-60 dark:opacity-15 z-0"
      />
      <img
        src={bgBot}
        alt=""
        className="absolute bottom-0 left-0 pointer-events-none select-none max-w-xs sm:max-w-sm opacity-60 dark:opacity-15 z-0"
      />

      <div className="relative z-10 max-w-lg w-full flex flex-col items-center text-center my-auto py-8">
        <div className="mb-6">
          <Link to={safeLanding} className="inline-block">
            <img src={logo} alt="Elovira Logo" className="h-9 dark:hidden mx-auto" />
            <img src={logoWhite} alt="Elovira Logo" className="h-9 hidden dark:block mx-auto" />
          </Link>
        </div>

        <div className="mb-5 w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 mb-1">
          Error 403 • Forbidden
        </p>
        <h1 id="error-403-title" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Access Denied
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-md">
          Your account lacks the required permissions to view{' '}
          {requestedPath ? <code className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-xs">{requestedPath}</code> : 'this resource'}.
          Contact your clinic administrator if you need elevated privileges.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="sm" className="h-9 px-4 text-xs rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium">
            <Link to={safeLanding} className="inline-flex items-center gap-1.5">
              <ChevronLeft className="w-4 h-4" />
              <span>Return to My Dashboard</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-9 px-4 text-xs rounded-sm">
            <Link to="/login-cover" className="inline-flex items-center gap-1.5">
              <LogIn className="w-4 h-4" />
              <span>Switch Account</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};
