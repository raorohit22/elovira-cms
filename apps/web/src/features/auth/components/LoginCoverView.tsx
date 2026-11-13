/**
 * @file LoginCoverView.tsx
 * @description Authentication login cover view matching login-cover.html.
 *
 * Implements:
 * - Two-column split presentation (Cover illustration on left, interactive form on right)
 * - Brand hero headline & subtext with high-contrast text typography
 * - Layered cover artwork (cover-imgs-1.png and cover-imgs-2.png)
 * - Centered brand logo with dark-mode adaptation
 * - Reusable LoginForm with routes mapped to /forgot-password-cover & /register-cover
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/auth/components/LoginCoverView
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { LoginForm } from "./LoginForm";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import coverImg1 from "@/assets/img/auth/cover-imgs-1.png";
import coverImg2 from "@/assets/img/auth/cover-imgs-2.png";

export const LoginCoverView: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-slate-900 overflow-hidden">
      {/* Left Cover Banner (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary flex-col justify-between p-8 xl:p-12 text-white overflow-hidden">
        {/* Decorative Wave Artwork at bottom */}
        <img
          src={coverImg2}
          alt=""
          className="absolute bottom-0 right-0 w-full object-contain pointer-events-none opacity-85 select-none z-0"
        />

        {/* Hero Narrative Heading */}
        <div className="text-center max-w-lg mx-auto z-10 pt-4">
          <h1 className="text-2xl xl:text-3xl font-bold mb-3 leading-tight text-white tracking-tight">
            Seamless healthcare access <br /> with smart, modern clinic
          </h1>
          <p className="text-slate-100/90 text-xs sm:text-sm font-normal leading-relaxed">
            Experience efficient, secure, and user-friendly healthcare management
            designed for modern clinics and growing practices.
          </p>
        </div>

        {/* Central Hospital/Doctor Cover Artwork */}
        <div className="relative z-10 mx-auto max-w-sm xl:max-w-md w-full my-auto px-4">
          <img
            src={coverImg1}
            alt="Seamless Healthcare Access"
            className="w-full h-auto object-contain mx-auto drop-shadow-md"
          />
        </div>

        {/* Bottom subtle spacer */}
        <div className="z-10 text-center text-xs text-white/70">
          Trusted by modern medical institutions worldwide
        </div>
      </div>

      {/* Right Column: Authentication Form */}
      <div className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 overflow-y-auto bg-white dark:bg-slate-900">
        <div className="my-auto max-w-md w-full mx-auto py-6">
          {/* Brand Logo */}
          <div className="text-center mb-6">
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Preclinic Logo"
                className="h-9 dark:hidden mx-auto"
              />
              <img
                src={logoWhite}
                alt="Preclinic Logo"
                className="h-9 hidden dark:block mx-auto"
              />
            </Link>
          </div>

          {/* Core Interactive Login Form */}
          <LoginForm
            forgotPasswordPath="/forgot-password-cover"
            registerPath="/register-cover"
          />
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 py-2">
          Copyright &copy; 2026 -{" "}
          <Link to="/" className="text-primary hover:underline font-medium">
            Preclinic
          </Link>
          .
        </div>
      </div>
    </div>
  );
};
