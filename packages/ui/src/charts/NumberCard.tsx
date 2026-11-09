/**
 * @file NumberCard.tsx
 * @description KPI metric card component with sparklines, target progress meters, and count-up animations.
 *
 * @module components/charts/NumberCard
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  deltaDirection,
  deltaTone,
  formatCardDelta,
  formatCardValue,
  type DeltaTone,
} from './numberCardFormat';
import { sparklineAreaPath, sparklineBars, sparklineLinePath, sparklinePoints } from './sparkline';
import { paletteColors, useChartTokens } from './tokens';
import { documentDir, prefersReducedMotion } from './utils';
import ChartCard from './components/ChartCard';
import type { NumberCardProps } from './types';

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 100;
const VIEW_INSET = 3;
const COUNT_UP_MS = 600;

const TONE_CLASSES: Record<DeltaTone, string> = {
  positive: 'text-emerald-600 dark:text-emerald-400',
  negative: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-slate-500 dark:text-slate-400',
};

function easeOut(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

export const NumberCard: React.FC<NumberCardProps> = (props) => {
  const {
    card = true,
    title,
    titleSuffix,
    actions,
    value,
    target,
    delta,
    deltaCaption,
    color,
    sparkline,
    progress,
    loading,
    error,
    empty,
    renderCaption,
    renderLoading,
    renderError,
    renderEmpty,
  } = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const rawId = useId();
  const gradientId = `number-card-sparkline-${rawId.replace(/:/g, '')}`;
  const dir = props.dir ?? documentDir();
  const isValueEmpty = empty || value === null || value === undefined;

  const direction = useMemo(() => deltaDirection(props), [props]);
  const toneClass = useMemo(() => TONE_CLASSES[deltaTone(props)], [props]);
  const formattedDelta = useMemo(() => formatCardDelta(props, delta), [delta, props]);

  const showTitleRow = Boolean(title || titleSuffix || actions);
  const showDeltaRow = Boolean(formattedDelta || deltaCaption || renderCaption);
  const valueStyle = color && !isValueEmpty ? { color } : undefined;

  const sparklineMark = sparkline?.type ?? 'area';

  const points = useMemo(
    () =>
      sparklineMark !== 'bar'
        ? sparklinePoints(sparkline?.data, {
            width: VIEW_WIDTH,
            height: VIEW_HEIGHT,
            inset: VIEW_INSET,
          })
        : [],
    [sparkline?.data, sparklineMark],
  );

  const bars = useMemo(
    () =>
      sparklineMark === 'bar'
        ? sparklineBars(sparkline?.data, {
            width: VIEW_WIDTH,
            height: VIEW_HEIGHT,
            inset: VIEW_INSET,
          })
        : [],
    [sparkline?.data, sparklineMark],
  );

  const showSparkline =
    !loading && !error && !isValueEmpty && (points.length > 0 || bars.length > 0);
  const linePath = useMemo(() => sparklineLinePath(points), [points]);
  const areaPath = useMemo(
    () => (sparklineMark === 'area' ? sparklineAreaPath(points, VIEW_HEIGHT) : ''),
    [points, sparklineMark],
  );

  const { tokens } = useChartTokens(rootRef);
  const defaultColor = useMemo(() => paletteColors('sequential', tokens, 1)[0], [tokens]);
  const sparklineColor = sparkline?.color ?? defaultColor;
  const progressStyle = useMemo(
    () => ({ backgroundColor: progress?.color ?? defaultColor }),
    [defaultColor, progress?.color],
  );

  const [displayValue, setDisplayValue] = useState<number | string | null | undefined>(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const from = prevValueRef.current;
    const to = value;
    prevValueRef.current = value;

    if (typeof to !== 'number' || typeof from !== 'number' || prefersReducedMotion()) {
      setDisplayValue(to);
      return;
    }

    const start = performance.now();
    const decimals = Number.isInteger(from) && Number.isInteger(to) ? 0 : 2;
    const factor = 10 ** decimals;
    let frame: number;

    const step = (now: number) => {
      const p = Math.min((now - start) / COUNT_UP_MS, 1);
      const raw = from + (to - from) * easeOut(p);
      setDisplayValue(Math.round(raw * factor) / factor);
      if (p < 1) frame = requestAnimationFrame(step);
      else setDisplayValue(to);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const formattedValue = useMemo(() => formatCardValue(props, displayValue), [displayValue, props]);
  const valueText = formattedValue || '—';

  const showProgress = progress != null && Number.isFinite(progress.value) && !isValueEmpty;
  const progressValue = Math.max(progress?.value ?? 0, 0);
  const progressWhole = progressValue > 100 ? (100 / progressValue) * 100 : 100;
  const targetText = isValueEmpty ? '' : formatCardValue(props, target);

  return (
    <ChartCard card={card} dir={dir}>
      {/* Background Sparkline */}
      {showSparkline && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12"
          style={dir === 'rtl' ? { transform: 'scaleX(-1)' } : undefined}
          aria-hidden="true"
        >
          {sparklineMark !== 'bar' ? (
            <svg
              className="h-full w-full"
              viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={sparklineColor} stopOpacity={0.24} />
                  <stop offset="100%" stopColor={sparklineColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
              <path
                d={linePath}
                fill="none"
                stroke={sparklineColor}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          ) : (
            <div className="relative h-full w-full">
              {bars.map((bar, i) => (
                <div
                  key={i}
                  className="absolute bottom-0 rounded-t-xs"
                  style={{
                    left: `${bar.x}%`,
                    width: `${bar.width}%`,
                    height: `${bar.height}%`,
                    backgroundColor: sparklineColor,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Foreground Content */}
      <div
        ref={rootRef}
        className={cn('relative flex min-w-0 flex-col gap-1.5', showSparkline && 'pb-10')}
      >
        {showTitleRow && (
          <div data-slot="chart-header" className="flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span className="min-w-0 truncate">{title}</span>
              {titleSuffix && <span className="flex h-0 shrink-0 items-center">{titleSuffix}</span>}
            </div>
            {actions && <div className="flex h-0 shrink-0 items-center justify-end">{actions}</div>}
          </div>
        )}

        {error ? (
          renderError ? (
            renderError(error)
          ) : (
            <div>
              <div className="text-sm font-medium text-rose-600 dark:text-rose-400">
                Could not render this chart
              </div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">{error}</div>
            </div>
          )
        ) : loading ? (
          renderLoading ? (
            renderLoading()
          ) : (
            <div className="flex flex-col gap-1 py-1">
              <div className="h-8 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-4 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          )
        ) : isValueEmpty && renderEmpty ? (
          renderEmpty()
        ) : (
          <>
            <div
              className={cn(
                'relative flex min-w-0 items-baseline gap-1.5 text-3xl font-semibold tabular-nums',
                isValueEmpty
                  ? 'text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-100',
              )}
              style={valueStyle}
            >
              <span className="shrink-0">{valueText}</span>
              {targetText && (
                <span className="min-w-0 truncate text-base font-normal text-slate-400">
                  / {targetText}
                </span>
              )}
            </div>

            {isValueEmpty ? (
              <div className="text-sm text-slate-500 dark:text-slate-400">No data</div>
            ) : showDeltaRow ? (
              <div className="flex min-w-0 items-center gap-1 text-sm">
                {direction !== 'flat' &&
                  (direction === 'up' ? (
                    <ArrowUpRight className={cn('size-4 shrink-0', toneClass)} aria-hidden="true" />
                  ) : (
                    <ArrowDownLeft
                      className={cn('size-4 shrink-0', toneClass)}
                      aria-hidden="true"
                    />
                  ))}
                {formattedDelta && (
                  <span
                    className={cn(
                      'shrink-0 whitespace-nowrap text-sm font-medium tabular-nums',
                      toneClass,
                    )}
                  >
                    {formattedDelta}
                  </span>
                )}
                {renderCaption ? (
                  renderCaption({ caption: deltaCaption })
                ) : deltaCaption ? (
                  <span
                    title={deltaCaption}
                    className="truncate text-slate-500 dark:text-slate-400"
                  >
                    {deltaCaption}
                  </span>
                ) : null}
              </div>
            ) : null}

            {showProgress && (
              <div
                className="mt-0.5 flex h-1 gap-0.5"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={Math.max(progressValue, 100)}
                aria-valuenow={progressValue}
                aria-valuetext={`${Math.round(progressValue)}%`}
                aria-label={title}
              >
                <div
                  className="h-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                  style={{ width: `${progressWhole}%` }}
                >
                  {progressValue > 0 && (
                    <div
                      className="h-full min-w-1 rounded-full"
                      style={{ width: `${Math.min(progressValue, 100)}%`, ...progressStyle }}
                    />
                  )}
                </div>
                {progressWhole < 100 && (
                  <div className="h-full flex-1 rounded-full" style={progressStyle} />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </ChartCard>
  );
};

export default NumberCard;
