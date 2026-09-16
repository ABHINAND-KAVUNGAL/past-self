'use client';

import React, { useState } from 'react';
import { CalibrationBucket } from '@/lib/types';

interface CalibrationChartProps {
  buckets: CalibrationBucket[];
  brierScore: number | null;
  hasSufficientData: boolean;
}

export default function CalibrationChart({ buckets, brierScore, hasSufficientData }: CalibrationChartProps) {
  const [activeBucket, setActiveBucket] = useState<CalibrationBucket | null>(null);

  const width = 500;
  const height = 300;
  const padding = { top: 25, right: 25, bottom: 45, left: 55 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const getX = (pct: number) => padding.left + (pct / 100) * chartWidth;
  const getY = (pct: number) => padding.top + chartHeight - (pct / 100) * chartHeight;

  // Buckets with real data
  const populatedBuckets = buckets.filter(b => b.actualFrequencyPct !== null);

  const sortedBuckets = [...populatedBuckets].sort((a, b) => a.midPoint - b.midPoint);
  const pathD = sortedBuckets.reduce((acc, b, idx) => {
    const x = getX(b.midPoint);
    const y = getY(b.actualFrequencyPct!);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  return (
    <div className="w-full bg-white dark:bg-[#121214] rounded-3xl p-6 sm:p-8 border border-neutral-200/80 dark:border-neutral-800 shadow-apple-sm">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Calibration Curve</span>
          <h3 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Stated Confidence vs. Actual Frequency
          </h3>
        </div>

        <div className="flex items-center space-x-5 text-xs font-mono">
          <div className="flex items-center space-x-1.5">
            <div className="w-3 h-0.5 border-b border-dashed border-neutral-400" />
            <span className="text-neutral-400">Ideal (45°)</span>
          </div>
          {hasSufficientData && (
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-1 bg-neutral-900 dark:bg-white rounded-full" />
              <span className="text-neutral-700 dark:text-neutral-200 font-medium">Empirical Record</span>
            </div>
          )}
        </div>
      </div>

      {!hasSufficientData ? (
        <div className="py-20 text-center space-y-2 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl">
          <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            Insufficient historical verification data
          </p>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            The calibration curve requires at least one reviewed decision with tested predictions to plot empirical reliability.
          </p>
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-[360px] overflow-visible">
            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map((pct) => (
              <g key={pct}>
                <line
                  x1={padding.left}
                  y1={getY(pct)}
                  x2={width - padding.right}
                  y2={getY(pct)}
                  stroke="currentColor"
                  className="text-neutral-100 dark:text-neutral-800"
                  strokeWidth="1"
                />
                <text
                  x={padding.left - 10}
                  y={getY(pct) + 3.5}
                  textAnchor="end"
                  className="text-[10px] font-mono fill-neutral-400"
                >
                  {pct}%
                </text>
              </g>
            ))}

            {[0, 25, 50, 75, 100].map((pct) => (
              <g key={`x-${pct}`}>
                <line
                  x1={getX(pct)}
                  y1={padding.top}
                  x2={getX(pct)}
                  y2={height - padding.bottom}
                  stroke="currentColor"
                  className="text-neutral-100 dark:text-neutral-800"
                  strokeWidth="1"
                />
                <text
                  x={getX(pct)}
                  y={height - padding.bottom + 18}
                  textAnchor="middle"
                  className="text-[10px] font-mono fill-neutral-400"
                >
                  {pct}%
                </text>
              </g>
            ))}

            {/* 45-degree reference */}
            <line
              x1={getX(0)}
              y1={getY(0)}
              x2={getX(100)}
              y2={getY(100)}
              stroke="currentColor"
              className="text-neutral-300 dark:text-neutral-700"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Empirical curve */}
            {sortedBuckets.length > 1 && (
              <path
                d={pathD}
                fill="none"
                stroke="currentColor"
                className="text-neutral-900 dark:text-neutral-100"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Data points */}
            {sortedBuckets.map((b) => {
              const cx = getX(b.midPoint);
              const cy = getY(b.actualFrequencyPct!);
              const isHovered = activeBucket?.bucketName === b.bucketName;

              return (
                <g
                  key={b.bucketName}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveBucket(b)}
                  onMouseLeave={() => setActiveBucket(null)}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6 : 4.5}
                    className="fill-white dark:fill-neutral-900 stroke-neutral-900 dark:stroke-white transition-all"
                    strokeWidth={isHovered ? '2.5' : '2'}
                  />
                  <circle cx={cx} cy={cy} r="14" fill="transparent" />
                </g>
              );
            })}
          </svg>

          {activeBucket && (
            <div className="mt-3 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-xs font-mono flex items-center justify-between text-neutral-700 dark:text-neutral-200">
              <div>
                <span className="font-semibold text-neutral-900 dark:text-white">
                  Tier {activeBucket.bucketName} Stated Confidence
                </span>
                <span className="mx-2">•</span>
                <span>{activeBucket.totalPredictions} recorded</span>
              </div>
              <div>
                <span>Realized: </span>
                <span className="font-bold text-neutral-900 dark:text-white">{activeBucket.actualFrequencyPct}%</span>
                <span className="ml-2 text-neutral-400">
                  ({activeBucket.actualFrequencyPct! >= activeBucket.midPoint ? '+' : ''}
                  {activeBucket.actualFrequencyPct! - activeBucket.midPoint}% bias)
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
