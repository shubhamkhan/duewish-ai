import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot
} from 'recharts';
import { ForecastResult, FinancialProfile, DailyBalancePoint } from '../../types.js';

interface ForecastChartProps {
  forecast: ForecastResult | null;
  profile: FinancialProfile;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ forecast, profile }) => {
  const gradientId = `balance-gradient-${React.useId().replace(/:/g, '')}`;

  if (!forecast || !forecast.dailyTimeline.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
        No forecast timeline data available.
      </div>
    );
  }

  const data = forecast.dailyTimeline;
  const safetyBuffer = profile.safetyBuffer;
  const firstShortfallPoint = forecast.firstShortfallDay
    ? data.find(d => d.day === forecast.firstShortfallDay)
    : null;

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const point: DailyBalancePoint = payload[0].payload;
      const isBreached = point.isBreach;
      const isNegative = point.isNegative;

      return (
        <div className="bg-slate-950/95 border border-slate-800 p-4 rounded-xl shadow-2xl max-w-xs text-xs backdrop-blur-md">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
            <span className="font-bold text-sm text-white">{point.dateLabel}</span>
            <span className={`px-2 py-0.5 rounded font-semibold ${
              isNegative
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : isBreached
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}>
              {isNegative ? 'Negative Balance' : isBreached ? 'Buffer Breached' : 'Adequate Cushion'}
            </span>
          </div>

          <div className="space-y-1 mb-2.5">
            <div className="flex justify-between text-slate-400">
              <span>Opening:</span>
              <span className="font-mono text-slate-200">₹{point.openingBalance.toLocaleString('en-IN')}</span>
            </div>
            {point.inflow > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Inflow (+):</span>
                <span className="font-mono font-bold">+₹{point.inflow.toLocaleString('en-IN')}</span>
              </div>
            )}
            {point.outflow > 0 && (
              <div className="flex justify-between text-rose-400">
                <span>Outflow (-):</span>
                <span className="font-mono font-bold">-₹{point.outflow.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-slate-800/80 font-bold text-sm">
              <span className="text-slate-300">Projected Balance:</span>
              <span className={`font-mono ${point.closingBalance < 0 ? 'text-rose-400' : 'text-blue-400'}`}>
                ₹{point.closingBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Events breakdown */}
          {point.events.length > 0 && (
            <div className="pt-2 border-t border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Scheduled Events Today:
              </span>
              <ul className="space-y-1">
                {point.events.map((ev, i) => (
                  <li key={i} className="flex justify-between text-[11px]">
                    <span className="truncate pr-2 text-slate-300">{ev.name}</span>
                    <span className={`font-mono font-medium shrink-0 ${
                      ev.type === 'income' ? 'text-emerald-400' : 'text-slate-200'
                    }`}>
                      {ev.type === 'income' ? '+' : '-'}₹{ev.amount.toLocaleString('en-IN')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">30-day cash forecast</h3>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-0.5 bg-blue-500 rounded-full" />
            <span className="text-slate-700">Balance</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-0.5 border-b border-dashed border-amber-400" />
            <span className="text-amber-800 font-medium">Buffer · ₹{safetyBuffer.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-0.5 border-b border-dashed border-rose-500" />
            <span className="text-rose-800 font-medium">₹0</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 15, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4285f4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#4285f4" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#e8eaed" vertical={false} />
            <XAxis
              dataKey="dateLabel"
              stroke="#80868b"
              fontSize={11}
              tickLine={false}
              interval={2}
            />
            <YAxis
              stroke="#80868b"
              fontSize={11}
              tickLine={false}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Threshold References */}
            <ReferenceLine
              y={safetyBuffer}
              stroke="#f9ab00"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <ReferenceLine
              y={0}
              stroke="#ea4335"
              strokeDasharray="3 3"
              strokeWidth={1.5}
            />

            {/* Area Line */}
            <Area
              type="monotone"
              dataKey="closingBalance"
              stroke="#4285f4"
              strokeWidth={2.5}
              fillOpacity={1}
              fill={`url(#${gradientId})`}
              activeDot={{ r: 6, fill: '#4285f4', stroke: '#174ea6', strokeWidth: 2 }}
            />

            {/* Highlight First Shortfall Breach Point */}
            {firstShortfallPoint && (
              <ReferenceDot
                x={firstShortfallPoint.dateLabel}
                y={firstShortfallPoint.closingBalance}
                r={7}
                fill="#ea4335"
                stroke="#ffffff"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
};
