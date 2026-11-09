/**
 * @file DonutCenter.tsx
 * @description Central readout overlay component for Donut and Semi-Donut charts.
 *
 * @module components/charts/components/DonutCenter
 */

import React from 'react';
import { HALF_CENTER_Y } from '../donutChartOptions';
import { formatPercent } from '../format';
import type { ChartDir, DonutCenterData } from '../types';

export interface DonutCenterProps {
  centerData: DonutCenterData;
  isHalf?: boolean;
  dir?: ChartDir;
  renderCenter?: (data: DonutCenterData) => React.ReactNode;
}

export const DonutCenter: React.FC<DonutCenterProps> = ({
  centerData,
  isHalf,
  dir,
  renderCenter,
}) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      dir={dir}
    >
      <div className="relative flex aspect-square h-full min-w-0 max-w-full items-center justify-center">
        <div
          className="w-[62%]"
          style={
            isHalf
              ? {
                  position: 'absolute',
                  left: '50%',
                  top: HALF_CENTER_Y,
                  transform: 'translate(-50%, calc(-100% - 2px))',
                }
              : { transform: 'translateY(3px)' }
          }
        >
          {renderCenter ? (
            renderCenter(centerData)
          ) : (
            <>
              <div className="truncate text-center text-xl font-bold tabular-nums text-slate-800 dark:text-slate-100">
                {centerData.formattedValue}
              </div>
              <div className="flex items-baseline justify-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="min-w-0 truncate">{centerData.label}</span>
                {centerData.percent !== undefined && (
                  <span className="shrink-0">{formatPercent(centerData.percent)}</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DonutCenter;
