/**
 * @file LoginBasicView.tsx
 * @description Authentication login basic view matching login-basic.html.
 *
 * Implements:
 * - Centered single-column card layout with decorative background graphics (auth-bg-top.png, auth-bg-bot.png)
 * - Brand logo with light and dark mode responsiveness
 * - Reusable LoginForm with routes mapped to /forgot-password-basic & /register-basic
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/auth/components/LoginBasicView
 */

import React from "react";
import { Link } from "react-router";
import { LoginForm } from "./LoginForm";
import { BrandLogo } from "@/components/common/BrandLogo";
import bgTop from "@/assets/img/auth/auth-bg-top.png";
import bgBot from "@/assets/img/auth/auth-bg-bot.png";

export const LoginBasicView: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-slate-50/60 dark:bg-slate-950">
      {/* Decorative Background Artwork - Top Right */}
      <img
        src={bgTop}
        alt=""
        className="absolute top-0 right-0 pointer-events-none select-none max-w-xs sm:max-w-sm md:max-w-md opacity-60 dark:opacity-15 z-0"
      />

      {/* Decorative Background Artwork - Bottom Left */}
      <img
        src={bgBot}
        alt=""
        className="absolute bottom-0 left-0 pointer-events-none select-none max-w-xs sm:max-w-sm md:max-w-md opacity-60 dark:opacity-15 z-0"
      />

      {/* Main Centered Content */}
      <div className="relative z-10 max-w-md w-full my-auto py-8">
        {/* Brand Logo */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-block">
            <BrandLogo variant="primary" className="h-11 mx-auto" />
          </Link>
        </div>

        {/* Core Interactive Login Form */}
        <LoginForm
          forgotPasswordPath="/forgot-password-basic"
          registerPath="/register-basic"
        />

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
          Copyright &copy; 2026 -{" "}
          <Link to="/" className="text-primary hover:underline font-medium">
            Elovira CMS
          </Link>
          .
        </div>
      </div>
    </div>
  );
};
