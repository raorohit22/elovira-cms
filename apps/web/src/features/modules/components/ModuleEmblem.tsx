/**
 * @fileoverview Two-Tone Custom SVG Emblems for Enterprise Modules (Finance, HR, Governance & Setup)
 * @module features/modules/components/ModuleEmblem
 */

import type { ModuleId } from '@/config/module-registry';
import { cn } from '@/lib/utils';
import { renderCoreModuleEmblem } from './ModuleEmblemCore';

interface ModuleEmblemProps {
  moduleId: ModuleId;
  className?: string;
}

const LAYER_BACK =
  'opacity-25 transition-transform duration-300 ease-out origin-center group-hover:scale-105 motion-reduce:transition-none';
const LAYER_MAIN =
  'opacity-90 transition-transform duration-200 ease-out origin-center group-hover:-translate-y-[0.5px] motion-reduce:transition-none';
const LAYER_ACCENT =
  'transition-all duration-300 ease-out origin-center group-hover:translate-x-[0.6px] group-hover:-translate-y-[0.6px] motion-reduce:transition-none';

function renderPlatformModuleEmblem(moduleId: ModuleId) {
  switch (moduleId) {
    case 'billing':
      return (
        <>
          <path d="M6.5 4.5h15a1.5 1.5 0 0 1 1.5 1.5v17.5l-2.8-1.8-2.4 1.8-2.6-1.8-2.6 1.8-2.6-1.8L7.2 23.5 5 21.8V6a1.5 1.5 0 0 1 1.5-1.5Z" fill="currentColor" className={LAYER_BACK} />
          <path d="M7 5.5h14v16.2l-2.4-1.4-2.3 1.4-2.3-1.4-2.3 1.4-2.4-1.4-2.3 1.4V5.5Z" fill="currentColor" className={LAYER_MAIN} />
          <g className={LAYER_ACCENT}>
            <path d="M10 10h8M10 13.5h5.5M10 17h8" stroke="var(--background)" strokeWidth="1.7" strokeLinecap="round" />
          </g>
        </>
      );

    case 'accounts':
      return (
        <>
          <rect x="4" y="9" width="20" height="13.5" rx="2.8" fill="currentColor" className={LAYER_BACK} />
          <rect x="4" y="10.5" width="20" height="12" rx="2.5" fill="currentColor" className={LAYER_MAIN} />
          <circle cx="14" cy="16.5" r="2.7" fill="var(--background)" opacity="0.65" />
          <g className={LAYER_ACCENT}>
            <path d="M8.5 7.5 13 4l3.2 2.4L20.5 3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M17.5 3.2h3v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </>
      );

    case 'assets':
      return (
        <>
          <rect x="5" y="4.5" width="18" height="9" rx="2" fill="currentColor" className={LAYER_BACK} />
          <rect x="4" y="11" width="20" height="12" rx="2.5" fill="currentColor" className={LAYER_MAIN} />
          <g className={LAYER_ACCENT}>
            <rect x="9.5" y="15.5" width="9" height="2.4" rx="1.2" fill="var(--background)" opacity="0.75" />
            <path d="M8.5 8h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </>
      );

    case 'employee':
      return (
        <>
          <circle cx="7.5" cy="12" r="2.4" fill="currentColor" className={LAYER_BACK} />
          <circle cx="20.5" cy="12" r="2.4" fill="currentColor" className={LAYER_BACK} />
          <path d="M3.5 21.5c0-2.6 1.8-4.2 4-4.2M24.5 21.5c0-2.6-1.8-4.2-4-4.2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className={LAYER_BACK} />
          <g className={LAYER_ACCENT}>
            <circle cx="14" cy="10" r="3.4" fill="currentColor" className={LAYER_MAIN} />
            <path d="M8.2 22c0-3 2.5-5 5.8-5s5.8 2 5.8 5" fill="currentColor" className={LAYER_MAIN} />
          </g>
        </>
      );

    case 'hr-payroll':
      return (
        <>
          <circle cx="10.5" cy="10" r="3.2" fill="currentColor" className={LAYER_MAIN} />
          <path d="M4.8 21.5c0-3 2.5-4.8 5.7-4.8 1.5 0 2.9.4 3.9 1.2" fill="currentColor" className={LAYER_BACK} />
          <path d="M4.8 21.5c0-2.8 2.4-4.6 5.5-4.6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" fill="none" className={LAYER_MAIN} />
          <g className={LAYER_ACCENT}>
            <circle cx="18.8" cy="17.8" r="5" fill="currentColor" />
            <path d="M18.8 15v5.6M17.2 16.5h3c.8 0 1.2.4 1.2 1s-.4 1-1.2 1h-2.8" stroke="var(--background)" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </g>
        </>
      );

    case 'duty-roster':
      return (
        <>
          <rect x="4.5" y="5" width="16" height="17" rx="2.5" fill="currentColor" className={LAYER_BACK} />
          <path d="M4.5 9.5h16" stroke="currentColor" strokeWidth="2.2" className={LAYER_MAIN} />
          <path d="M8.5 13.5h6M8.5 17h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={LAYER_MAIN} />
          <g className={LAYER_ACCENT}>
            <circle cx="19.5" cy="18.5" r="5" fill="currentColor" />
            <path d="M19.5 16v2.7l1.8 1.1" stroke="var(--background)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </>
      );

    case 'mis-reports':
      return (
        <>
          <path d="M6.5 4.5h9.5L21.5 10v13.5a1.8 1.8 0 0 1-1.8 1.8H6.5A1.8 1.8 0 0 1 4.7 23.5V6.3A1.8 1.8 0 0 1 6.5 4.5Z" fill="currentColor" className={LAYER_BACK} />
          <path d="M16 4.5V10h5.5" fill="currentColor" className={LAYER_BACK} />
          <g className={LAYER_ACCENT}>
            <path d="M8.5 19.5 12 15.5l2.8 2 4-5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="18.8" cy="12.3" r="1.6" fill="currentColor" />
          </g>
        </>
      );

    case 'logs':
      return (
        <>
          <path d="M14 3.5 22 7v6.6c0 5-3.4 9.2-8 10.9-4.6-1.7-8-5.9-8-10.9V7l8-3.5Z" fill="currentColor" className={LAYER_BACK} />
          <path d="M14 5.2 20.5 8v5.5c0 4.2-2.7 7.7-6.5 9.2-3.8-1.5-6.5-5-6.5-9.2V8L14 5.2Z" fill="currentColor" className={LAYER_MAIN} />
          <g className={LAYER_ACCENT}>
            <path d="M9.5 14h2.2l1.4-2.8 1.8 5.2 1.4-2.4h2.2" stroke="var(--background)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </>
      );

    case 'masters':
      return (
        <>
          <ellipse cx="14" cy="7.5" rx="8.5" ry="3.2" fill="currentColor" className={LAYER_MAIN} />
          <path d="M5.5 11.5c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2v3.6c0 1.8-3.8 3.2-8.5 3.2s-8.5-1.4-8.5-3.2v-3.6Z" fill="currentColor" className={LAYER_BACK} />
          <path d="M5.5 17.5c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2v3.5c0 1.8-3.8 3.2-8.5 3.2s-8.5-1.4-8.5-3.2v-3.5Z" fill="currentColor" className={LAYER_MAIN} />
          <circle cx="21" cy="7.5" r="2.5" fill="currentColor" className={LAYER_ACCENT} />
        </>
      );

    case 'setup':
    default:
      return (
        <>
          <circle cx="14" cy="14" r="9" fill="currentColor" className={LAYER_BACK} />
          <path
            d="M14 4.5v2.2m0 14.6v2.2M4.5 14h2.2m14.6 0h2.2M7.3 7.3l1.6 1.6m10.2 10.2 1.6 1.6m0-13.4-1.6 1.6M8.9 19.1l-1.6 1.6"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={LAYER_MAIN}
          />
          <g className={LAYER_ACCENT}>
            <circle cx="14" cy="14" r="5" fill="currentColor" />
            <circle cx="14" cy="14" r="2.1" className="fill-background" />
          </g>
        </>
      );
  }
}

/**
 * Renders crisp two-tone vector emblems for all 20 Elovira modules with restrained hover micro-motion.
 */
export function ModuleEmblem({ moduleId, className }: ModuleEmblemProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn('h-7 w-7 shrink-0', className)}
    >
      {renderCoreModuleEmblem(moduleId) ?? renderPlatformModuleEmblem(moduleId)}
    </svg>
  );
}
