/**
 * @file ComingSoonView.tsx
 * @description Coming Soon presentation component matching coming-soon.html without countdown timer.
 *
 * Implements:
 * - Brand logo & coming-soon vector illustration
 * - Informative headline and newsletter description
 * - Interactive newsletter subscription input with validation and success feedback
 * - Brand social media action links (Facebook, Twitter, LinkedIn, Instagram)
 * - Decorative background accents matching coming-soon-bg.png
 * - Standardized design tokens: rounded-xs card/inputs, rounded-sm buttons, shadow-xs
 *
 * @module features/coming-soon/components/ComingSoonView
 */

import React, { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import comingSoonImg from "@/assets/img/bg/coming-soon.svg";
import comingSoonBg from "@/assets/img/bg/coming-soon-bg.png";

export const ComingSoonView: React.FC = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-xs">
      {/* Decorative Bottom Background Image */}
      <img
        src={comingSoonBg}
        alt=""
        className="absolute bottom-0 left-0 right-0 w-full object-cover pointer-events-none opacity-40 dark:opacity-10 z-0 select-none max-h-48"
      />

      <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center my-auto">
        {/* Brand Logo */}
        <div className="mb-4">
          <img src={logo} alt="Preclinic Logo" className="h-9 dark:hidden mx-auto" />
          <img
            src={logoWhite}
            alt="Preclinic Logo"
            className="h-9 hidden dark:block mx-auto"
          />
        </div>

        {/* Coming Soon Illustration */}
        <div className="mb-6 max-w-sm sm:max-w-md w-full px-4">
          <img
            src={comingSoonImg}
            alt="Coming Soon"
            className="w-full h-auto object-contain mx-auto max-h-64"
          />
        </div>

        {/* Description Copy */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-md">
          Explore the amazing new features we have created just for you. To receive
          the most recent updates sent directly to your email, subscribe to our
          newsletter.
        </p>

        {/* Newsletter Subscription Box */}
        <div className="w-full max-w-md mb-6">
          {subscribed ? (
            <div className="flex items-center justify-center gap-2 p-3 text-xs rounded-xs bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800 shadow-xs animate-in fade-in duration-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Thank you for subscribing! We'll notify you when we launch.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex items-center gap-2 w-full"
            >
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <Input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Your Mail Address"
                  className="h-9 text-xs pl-8 rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                className="h-9 px-4 text-xs rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium shrink-0"
              >
                Subscribe
              </Button>
            </form>
          )}
        </div>

        {/* Social Media Link Badges */}
        <div className="flex items-center justify-center gap-2.5">
          {/* Facebook */}
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary flex items-center justify-center transition-colors shadow-2xs"
          >
            <svg
              className="w-4 h-4 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
            </svg>
          </a>

          {/* Twitter / X */}
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter / X"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary flex items-center justify-center transition-colors shadow-2xs"
          >
            <svg
              className="w-3.5 h-3.5 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>

          {/* LinkedIn */}
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary flex items-center justify-center transition-colors shadow-2xs"
          >
            <svg
              className="w-3.5 h-3.5 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3m1.37 9.74v-8.37H5.09v8.37h2.74z" />
            </svg>
          </a>

          {/* Instagram */}
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary flex items-center justify-center transition-colors shadow-2xs"
          >
            <svg
              className="w-3.5 h-3.5 fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
};
