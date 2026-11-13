/**
 * @file Error404View.tsx
 * @description 404 Page Not Found view matching error-404.html.
 *
 * Implements:
 * - Centered layout with corner decorative backdrop elements
 * - Preclinic adaptive brand logo
 * - Error 404 SVG vector illustration (error-404.svg)
 * - Headline: "Oops, something went wrong"
 * - Description: "Error 404 Page not found. Sorry the page you looking for doesn't exist or has been moved."
 * - "Back to Dashboard" button with left chevron icon
 *
 * @module features/errors/components/Error404View
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import error404Svg from "@/assets/img/error-404.svg";
import bgTop from "@/assets/img/auth/auth-bg-top.png";
import bgBot from "@/assets/img/auth/auth-bg-bot.png";

export const Error404View: React.FC = () => {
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

        {/* 404 Illustration */}
        <div className="mb-6 max-w-sm sm:max-w-md w-full px-4">
          <img
            src={error404Svg}
            alt="404 Not Found"
            className="w-full h-auto object-contain mx-auto max-h-64"
          />
        </div>

        {/* Headline & Description */}
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Oops, something went wrong
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-md">
          Error 404 Page not found. Sorry the page you looking for doesn&apos;t
          exist or has been moved.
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
