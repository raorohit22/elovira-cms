/**
 * @fileoverview Flaticon-Style Animated Two-Tone SVG Emblems for Clinical & Diagnostic Modules (10 Modules)
 * @module features/modules/components/ModuleEmblemCore
 */

import type { ReactNode } from 'react';
import type { ModuleId } from '@/config/module-registry';

const LAYER_BACK = 'opacity-22';
const LAYER_MAIN = 'opacity-92 transition-transform duration-200 group-hover:scale-[1.03] origin-center';

/** Renders custom animated flat-duotone healthcare SVG illustrations matching Flaticon aesthetic. */
export function renderCoreModuleEmblem(moduleId: ModuleId): ReactNode | null {
  switch (moduleId) {
    case 'registrations':
      return (
        <>
          <rect x="3.5" y="4.5" width="15.5" height="20" rx="2.6" fill="currentColor" className={LAYER_BACK} />
          <path d="M5.5 6.5A2 2 0 0 1 7.5 4.5h9a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-15Z" fill="currentColor" className={LAYER_MAIN} />
          <circle cx="12" cy="11.2" r="2.3" className="fill-background" />
          <path d="M8.5 18.4c0-1.9 1.6-3.2 3.5-3.2s3.5 1.3 3.5 3.2" stroke="var(--background)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <g className="anim-icon-pop">
            <circle cx="21" cy="8.5" r="4.2" fill="currentColor" />
            <path d="M21 6.7v3.6M19.2 8.5h3.6" stroke="var(--background)" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </>
      );

    case 'opd':
      return (
        <>
          <circle cx="14" cy="14" r="10.2" fill="currentColor" className={LAYER_BACK} />
          <path d="M8 5.2v4.6a5 5 0 0 0 10 0V5.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" className={LAYER_MAIN} />
          <path d="M8 4.4v2M18 4.4v2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className={LAYER_MAIN} />
          <path d="M13 14.8v3.3a4.4 4.4 0 0 0 8.8 0V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" className={LAYER_MAIN} />
          <circle cx="21.8" cy="12" r="4.2" fill="currentColor" className="anim-icon-ring" />
          <circle cx="21.8" cy="12" r="2.8" fill="currentColor" />
          <circle cx="21.8" cy="12" r="1.1" className="fill-background" />
        </>
      );

    case 'scheduling':
      return (
        <>
          <rect x="4" y="6" width="18" height="17" rx="3" fill="currentColor" className={LAYER_BACK} />
          <rect x="4" y="6" width="18" height="4.6" rx="2" fill="currentColor" className={LAYER_MAIN} />
          <path d="M9 4v3M17 4v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={LAYER_MAIN} />
          <circle cx="9.2" cy="14" r="1.25" fill="currentColor" className={LAYER_MAIN} />
          <circle cx="13.5" cy="14" r="1.25" fill="currentColor" className={LAYER_MAIN} />
          <circle cx="9.2" cy="18" r="1.25" fill="currentColor" className="opacity-60" />
          <circle cx="20" cy="19.5" r="4.6" fill="currentColor" />
          <circle cx="20" cy="19.5" r="1" className="fill-background" />
          <path d="M20 19.5v-2.4" stroke="var(--background)" strokeWidth="1.5" strokeLinecap="round" className="anim-icon-clock-hand" />
          <path d="M20 19.5l1.6.9" stroke="var(--background)" strokeWidth="1.5" strokeLinecap="round" />
        </>
      );

    case 'health-checkup':
      return (
        <>
          <path d="M14 23.5s-8.5-5.3-8.5-11.5A5 5 0 0 1 14 8.7 5 5 0 0 1 22.5 12c0 6.2-8.5 11.5-8.5 11.5Z" fill="currentColor" className={LAYER_BACK} />
          <g className="anim-icon-heartbeat">
            <path d="M14 22.4s-7.5-4.7-7.5-10.3a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10.3-7.5 10.3Z" fill="currentColor" className={LAYER_MAIN} />
            <path d="M8.5 13.5h2.6l1.3-2.6 2 5 1.5-2.4h3.2" stroke="var(--background)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none" className="anim-icon-ecg" />
          </g>
        </>
      );

    case 'patient-docs':
      return (
        <>
          <rect x="8.2" y="3.5" width="13.8" height="18" rx="2.2" fill="currentColor" className={LAYER_BACK} />
          <path d="M6 6.5A2.2 2.2 0 0 1 8.2 4.3h7.3L20 8.8v12.9A2.2 2.2 0 0 1 17.8 24H8.2A2.2 2.2 0 0 1 6 21.7V6.5Z" fill="currentColor" className={LAYER_MAIN} />
          <path d="M15.5 4.3V9H20" fill="var(--background)" opacity="0.55" />
          <g className="anim-icon-ecg">
            <path d="M9.5 13h7" stroke="var(--background)" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M9.5 16.5h7" stroke="var(--background)" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M9.5 20h4.5" stroke="var(--background)" strokeWidth="1.7" strokeLinecap="round" />
          </g>
        </>
      );

    case 'laboratory':
      return (
        <>
          <rect x="6" y="21.5" width="16" height="2.8" rx="1.4" fill="currentColor" className={LAYER_MAIN} />
          <path d="M16.5 5v8.5l4 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" className={LAYER_BACK} />
          <g className="anim-icon-rock">
            <rect x="10.2" y="4" width="4.4" height="9" rx="1.3" transform="rotate(-24 12 8.5)" fill="currentColor" />
            <circle cx="10.4" cy="12" r="1.4" fill="currentColor" opacity="0.5" />
          </g>
          <path d="M15.5 9.5a6.5 6.5 0 0 1 3.5 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" className={LAYER_MAIN} />
          <path d="M8.5 17.5h6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={LAYER_MAIN} />
        </>
      );

    case 'radiology':
      return (
        <>
          <rect x="4" y="4.5" width="20" height="19" rx="3" fill="currentColor" className={LAYER_BACK} />
          <rect x="5.5" y="6" width="17" height="16" rx="2.2" fill="currentColor" className={LAYER_MAIN} />
          <path d="M14 9v10" stroke="var(--background)" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M10.5 11.2c2.2 0 3.5 1.2 3.5 1.2s1.3-1.2 3.5-1.2M10 14.2c2.5 0 4 1 4 1s1.5-1 4-1M10.8 17.2c1.8 0 3.2.8 3.2.8s1.4-.8 3.2-.8" stroke="var(--background)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <rect x="7" y="13.2" width="14" height="1.6" rx="0.8" fill="var(--background)" className="anim-icon-scan" />
        </>
      );

    case 'pharmacy':
      return (
        <>
          <path d="M14 3.5 22 6.8v6.7c0 5.4-3.4 9.5-8 11-4.6-1.5-8-5.6-8-11V6.8L14 3.5Z" fill="currentColor" className={LAYER_BACK} />
          <g className="anim-icon-pill">
            <rect x="9.5" y="5.5" width="9" height="17" rx="4.5" fill="currentColor" />
            <path d="M9.5 14h9" stroke="var(--background)" strokeWidth="1.8" />
            <rect x="10.8" y="6.8" width="6.4" height="6.4" rx="3.2" fill="var(--background)" opacity="0.38" />
          </g>
        </>
      );

    case 'inventory':
      return (
        <>
          <g className="anim-icon-stack-1">
            <rect x="9" y="4.5" width="10" height="8" rx="1.6" fill="currentColor" />
            <path d="M12.5 4.5v3.2h3V4.5" fill="var(--background)" opacity="0.6" />
          </g>
          <g className="anim-icon-stack-2">
            <rect x="3.5" y="14" width="9.8" height="9" rx="1.6" fill="currentColor" className={LAYER_MAIN} />
            <rect x="14.7" y="14" width="9.8" height="9" rx="1.6" fill="currentColor" className={LAYER_BACK} />
            <rect x="14.7" y="14" width="9.8" height="9" rx="1.6" stroke="currentColor" strokeWidth="1.4" fill="none" />
            <path d="M7.2 14v3.2h2.4V14M18.4 14v3.2h2.4V14" fill="var(--background)" opacity="0.6" />
          </g>
        </>
      );

    case 'purchase':
      return (
        <>
          <rect x="3.5" y="8" width="17" height="12.5" rx="2.5" fill="currentColor" className={LAYER_BACK} />
          <g className="anim-icon-float">
            <rect x="5.5" y="6.5" width="18" height="12.5" rx="2.5" fill="currentColor" className={LAYER_MAIN} />
            <rect x="5.5" y="9.8" width="18" height="2.6" fill="var(--background)" opacity="0.58" />
          </g>
          <g className="anim-icon-pop">
            <circle cx="19.5" cy="19.5" r="4.3" fill="currentColor" />
            <path d="M17.8 19.5l1.2 1.2 2.4-2.4" stroke="var(--background)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </>
      );

    default:
      return null;
  }
}
