/**
 * @file ChartCard.tsx
 * @description Card surface container for chart components.
 *
 * @module components/charts/components/ChartCard
 */

import React from 'react';
import { cn } from '../../../lib/utils';
import type { ChartCardProps } from '../types';

const SURFACE_CLASSES =
  'rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 shadow-xs';

export const ChartCard: React.FC<ChartCardProps> = ({
  card = true,
  dir,
  className,
  style,
  children,
}) => {
  return (
    <div
      data-slot="chart-card"
      dir={dir}
      className={cn(
        'relative w-full min-w-0 overflow-hidden',
        card && SURFACE_CLASSES,
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
};

export default ChartCard;
