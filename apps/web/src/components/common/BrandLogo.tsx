/**
 * @fileoverview Centralized Adaptive Elovira Healthcare Brand Logo Component
 * @module components/common/BrandLogo
 * @description
 * Single source of truth for displaying Elovira Healthcare logos across navigation,
 * authentication, lock screen, error boundaries, and printable document headers,
 * with automatic light/dark contrast adaptation and white-label tenant overrides.
 */

import React from 'react';
import eloviraIconMark from '@/assets/img/brand/elovira-icon-mark.png';
import eloviraLogoCompact from '@/assets/img/brand/elovira-logo-compact.png';
import eloviraLogoCompactWhite from '@/assets/img/brand/elovira-logo-compact-white.png';
import eloviraLogoPrimary from '@/assets/img/brand/elovira-logo-primary.png';
import eloviraLogoPrimaryWhite from '@/assets/img/brand/elovira-logo-primary-white.png';
import { cn } from '@/lib/utils';
import { useEnterpriseContext } from '@/store/enterprise-context';

export interface BrandLogoProps {
  /** `compact`: navbar/sidebar lockup; `primary`: lockup with tagline; `mark`: collapsed square icon. */
  variant?: 'compact' | 'primary' | 'mark';
  /** `auto` switches via Tailwind `dark:` utilities; pass explicit `light` or `dark` for colored chrome. */
  surface?: 'auto' | 'light' | 'dark';
  className?: string;
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'compact',
  surface = 'auto',
  className,
  alt,
}) => {
  const branding = useEnterpriseContext((s) => s.branding);
  const resolvedAlt = alt || branding.appTitle || 'Elovira Healthcare';

  if (variant === 'mark') {
    return (
      <img
        src={eloviraIconMark}
        alt={resolvedAlt}
        decoding="async"
        className={cn('h-10 w-10 object-contain', className)}
      />
    );
  }

  const defaultSizeClass = variant === 'primary' ? 'h-14 sm:h-16 w-auto' : 'h-11 w-auto';
  const defaultLight = variant === 'primary' ? eloviraLogoPrimary : eloviraLogoCompact;
  const defaultDark = variant === 'primary' ? eloviraLogoPrimaryWhite : eloviraLogoCompactWhite;
  const lightSrc = branding.logoUrl || defaultLight;
  const darkSrc = branding.logoDarkUrl || defaultDark;

  if (surface === 'light') {
    return (
      <img
        src={lightSrc}
        alt={resolvedAlt}
        decoding="async"
        className={cn(defaultSizeClass, 'object-contain', className)}
      />
    );
  }

  if (surface === 'dark') {
    return (
      <img
        src={darkSrc}
        alt={resolvedAlt}
        decoding="async"
        className={cn(defaultSizeClass, 'object-contain', className)}
      />
    );
  }

  if (lightSrc === darkSrc) {
    return (
      <img
        src={lightSrc}
        alt={resolvedAlt}
        decoding="async"
        className={cn(defaultSizeClass, 'object-contain', className)}
      />
    );
  }

  return (
    <>
      <img
        src={lightSrc}
        alt={resolvedAlt}
        decoding="async"
        className={cn(defaultSizeClass, 'object-contain dark:hidden', className)}
      />
      <img
        src={darkSrc}
        alt={resolvedAlt}
        decoding="async"
        className={cn(defaultSizeClass, 'object-contain hidden dark:block', className)}
      />
    </>
  );
};
