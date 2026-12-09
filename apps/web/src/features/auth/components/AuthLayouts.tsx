/**
 * @file AuthLayouts.tsx
 * @description Standardized authentication layout shells (Cover, Illustration, Basic).
 *
 * Implements:
 * - AuthCoverLayout: Two-column split layout with brand primary background, doctor hero illustration, and bottom wave
 * - AuthIllustrationLayout: Two-column split layout with designated vector illustration on soft background
 * - AuthBasicLayout: Centered single-column layout with corner decorative graphics (auth-bg-top.png, auth-bg-bot.png)
 *
 * @module features/auth/components/AuthLayouts
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import coverImg1 from "@/assets/img/auth/cover-imgs-1.png";
import coverImg2 from "@/assets/img/auth/cover-imgs-2.png";
import bgTop from "@/assets/img/auth/auth-bg-top.png";
import bgBot from "@/assets/img/auth/auth-bg-bot.png";

interface AuthLayoutProps {
  children: React.ReactNode;
}

/**
 * Split cover layout with blue hero artwork on the left and form on the right
 */
export const AuthCoverLayout: React.FC<AuthLayoutProps> = ({ children }) => {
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

        {/* Central Clinic/Doctor Cover Artwork */}
        <div className="relative z-10 mx-auto max-w-sm xl:max-w-md w-full my-auto px-4">
          <img
            src={coverImg1}
            alt="Seamless Healthcare Access"
            className="w-full h-auto object-contain mx-auto drop-shadow-md"
          />
        </div>

        {/* Bottom subtle brand trust text */}
        <div className="z-10 text-center text-xs text-white/70">
          Trusted by modern medical institutions worldwide
        </div>
      </div>

      {/* Right Column: Authentication Form Container */}
      <div className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 overflow-y-auto bg-white dark:bg-slate-900">
        <div className="my-auto max-w-md w-full mx-auto py-6">
          {/* Brand Logo */}
          <div className="text-center mb-6">
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Elovira Logo"
                className="h-9 dark:hidden mx-auto"
              />
              <img
                src={logoWhite}
                alt="Elovira Logo"
                className="h-9 hidden dark:block mx-auto"
              />
            </Link>
          </div>

          {/* Form Content */}
          {children}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 py-2">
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

interface AuthIllustrationLayoutProps extends AuthLayoutProps {
  illustrationSrc: string;
  illustrationAlt?: string;
}

/**
 * Split illustration layout with custom vector on the left and form on the right
 */
export const AuthIllustrationLayout: React.FC<AuthIllustrationLayoutProps> = ({
  children,
  illustrationSrc,
  illustrationAlt = "Elovira Healthcare Illustration",
}) => {
  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-slate-900 overflow-hidden">
      {/* Left Column: Vector Illustration */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-10 xl:p-16 bg-slate-50/70 dark:bg-slate-950/50 border-r border-slate-200 dark:border-slate-800">
        <div className="max-w-md xl:max-w-lg w-full flex items-center justify-center">
          <img
            src={illustrationSrc}
            alt={illustrationAlt}
            className="w-full h-auto object-contain max-h-[560px] drop-shadow-sm select-none"
          />
        </div>
      </div>

      {/* Right Column: Authentication Form Container */}
      <div className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 overflow-y-auto bg-white dark:bg-slate-900">
        <div className="my-auto max-w-md w-full mx-auto py-6">
          {/* Brand Logo */}
          <div className="text-center mb-6">
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Elovira Logo"
                className="h-9 dark:hidden mx-auto"
              />
              <img
                src={logoWhite}
                alt="Elovira Logo"
                className="h-9 hidden dark:block mx-auto"
              />
            </Link>
          </div>

          {/* Form Content */}
          {children}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 py-2">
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

/**
 * Centered single-column layout with corner decorative backdrop elements
 */
export const AuthBasicLayout: React.FC<AuthLayoutProps> = ({ children }) => {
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
            <img
              src={logo}
              alt="Elovira Logo"
              className="h-9 dark:hidden mx-auto"
            />
            <img
              src={logoWhite}
              alt="Elovira Logo"
              className="h-9 hidden dark:block mx-auto"
            />
          </Link>
        </div>

        {/* Form Content */}
        {children}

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
