/**
 * @file ChartScale.tsx
 * @description Visual gradient scale indicator for Heatmap and Calendar Heatmap charts.
 *
 * @module components/charts/components/ChartScale
 */

import React, { useMemo } from 'react';
import { cn } from '../../../lib/utils';
import { AXIS_LABEL_MARGIN } from '../axisChartConstants';
import { formatValue } from '../format';
import { sampleRamp } from '../heatmapMatrix';
import type { ChartDir, ChartValueFormatter } from '../types';

export interface ChartScaleProps {
  min: number;
  max: number;
  stops: string[];
  format?: ChartValueFormatter;
  belowMin?: boolean;
  aboveMax?: boolean;
  vertical?: boolean;
  labelRowHeight?: number;
  dir?: ChartDir;
  className?: string;
  style?: React.CSSProperties;
}

export const ChartScale: React.FC<ChartScaleProps> = ({
  min,
  max,
  stops,
  format,
  belowMin,
  aboveMax,
  vertical = false,
  labelRowHeight,
  dir,
  className,
  style,
}) => {
  const print = (value: number) => (format ? format(value) : formatValue(value, 1, true));
  const low = `${belowMin ? '≤ ' : ''}${print(min)}`;
  const high = `${aboveMax ? '≥ ' : ''}${print(max)}`;

  const gradient = useMemo(() => {
    const towards = vertical ? 'top' : dir === 'rtl' ? 'left' : 'right';
    return `linear-gradient(to ${towards}, ${sampleRamp(stops).join(', ')})`;
  }, [dir, stops, vertical]);

  if (vertical) {
    return (
      <div
        data-slot="chart-scale"
        className={cn('flex flex-col items-center justify-end', className)}
        style={style}
      >
        <span className="text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
          {high}
        </span>
        <span
          className="mt-2 min-h-8 max-h-20 w-2 flex-1 rounded-sm"
          style={{ backgroundImage: gradient }}
        />
        <span
          data-slot="chart-scale-min"
          className="text-[10px] tabular-nums text-slate-500 dark:text-slate-400"
          style={{
            marginTop: `${AXIS_LABEL_MARGIN}px`,
            height: labelRowHeight
              ? `${Math.max(labelRowHeight - AXIS_LABEL_MARGIN, 0)}px`
              : undefined,
          }}
        >
          {low}
        </span>
      </div>
    );
  }

  return (
    <div
      data-slot="chart-scale"
      className={cn(
        'flex items-center gap-2 whitespace-nowrap text-[10px] tabular-nums text-slate-500 dark:text-slate-400',
        className,
      )}
      style={style}
    >
      <span>{low}</span>
      <span className="h-2 w-20 rounded-sm" style={{ backgroundImage: gradient }} />
      <span>{high}</span>
    </div>
  );
};

export default ChartScale;
