/**
 * @file Error500View.tsx
 * @description 500 Server Error view matching error-500.html.
 *
 * Implements:
 * - Centered layout with corner decorative backdrop elements
 * - Preclinic adaptive brand logo
 * - Error 500 SVG vector illustration (error-500.svg)
 * - Headline: "Oops, something went wrong"
 * - Description: "Server Error 500. We apologise and are fixing the problem. Please try again at a later stage"
 * - "Back to Dashboard" button with left chevron icon
 *
 * @module features/errors/components/Error500View
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import error500Svg from "@/assets/img/error-500.svg";
import bgTop from "@/assets/img/auth/auth-bg-top.png";
import bgBot from "@/assets/img/auth/auth-bg-bot.png";

export const Error500View: React.FC = () => {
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

      <div className="relative z-10 max-w-lg w-full flex flex-col items-center text-center my-auto py-8">
        {/* Brand Logo */}
        <div className="mb-6">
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

        {/* 500 Illustration */}
        <div className="mb-6 max-w-sm sm:max-w-md w-full px-4">
          <img
            src={error500Svg}
            alt="500 Server Error"
            className="w-full h-auto object-contain mx-auto max-h-64"
          />
        </div>

        {/* Headline & Description */}
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Oops, something went wrong
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-md">
          Server Error 500. We apologise and are fixing the problem. Please try
          again at a later stage
        </p>

        {/* Action Button */}
        <Link to="/">
          <Button
            size="sm"
            className="h-9 px-4 text-xs rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};
