import React from 'react';
import { CheckCircle, Clock, ShieldAlert, ArrowDownRight, ArrowRight } from 'lucide-react';
import { ForecastResult, FinancialProfile } from '../../types.js';

interface ShortfallHeroBannerProps {
  forecast: ForecastResult | null;
  profile: FinancialProfile;
  onOpenSimulator: () => void;
}

export const ShortfallHeroBanner: React.FC<ShortfallHeroBannerProps> = ({
  forecast,
  profile,
  onOpenSimulator
}) => {
  if (!forecast) return null;

  if (!forecast.hasShortfall) {
    return (
      <div className="bg-gradient-to-r from-emerald-50 via-white to-green-50 border border-emerald-500/30 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 mt-1">
              <CheckCircle className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 border border-emerald-500/30">
                  No shortfall
                </span>
                <span className="text-sm text-slate-500">Next 30 days</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Cash stays above your safety buffer
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Safety buffer: ₹{profile.safetyBuffer.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
          <div className="bg-slate-950/80 border border-emerald-500/20 rounded-xl p-4 text-right min-w-[200px]">
            <span className="text-sm text-slate-600 block font-medium">30-day net cash flow</span>
            <span className="text-2xl font-extrabold text-emerald-700 font-mono">
              +₹{forecast.netCashFlow.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const isCritical = forecast.riskLevel === 'CRITICAL';

  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 border shadow-sm transition-all ${
      isCritical
        ? 'bg-gradient-to-r from-rose-50 via-white to-amber-50 border-rose-500/40'
        : 'bg-gradient-to-r from-amber-50 via-white to-white border-amber-500/40'
    }`}>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-blue-500" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start space-x-4">
          <div className={`p-3.5 rounded-2xl border shrink-0 ${
            isCritical
              ? 'bg-rose-500/15 border-rose-500/40 text-rose-400 shadow-lg shadow-rose-500/10'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
          }`}>
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                isCritical
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                Shortfall projected
              </span>
              <span className="text-sm text-slate-600 font-medium">
                Day {forecast.firstShortfallDay}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Cash may fall below your buffer
            </h1>

            <p className="text-sm text-slate-700 mt-2 max-w-2xl leading-relaxed">
              Safety buffer: ₹{profile.safetyBuffer.toLocaleString('en-IN')}.
              {forecast.breachedObligations.length > 0 && (
                <span> Payments involved: <strong>{forecast.breachedObligations.map(o => o.name).join(', ')}</strong>.</span>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-slate-600">Time to act</span>
                <span className="font-bold text-amber-800 font-mono">
                  {forecast.daysRemaining !== null ? `${forecast.daysRemaining} days` : 'Now'}
                </span>
              </div>

              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm">
                <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-slate-600">Largest gap</span>
                <span className="font-bold text-rose-700 font-mono">
                  ₹{forecast.maxCashDeficit.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch justify-center gap-3 lg:min-w-[220px]">
          <button
            onClick={onOpenSimulator}
            className="flex items-center justify-center space-x-2 px-5 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>View scenarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
