import React, { useState } from 'react';
import { Sparkles, AlertTriangle, ShieldCheck, ArrowRight, RefreshCw, Info } from 'lucide-react';
import { AICopilotExplanation as ExplanationType, ForecastResult, FinancialProfile } from '../../types.js';
import { generateAIExplanation } from '../../services/api.js';

interface AICopilotExplanationProps {
  explanation: ExplanationType | null;
  forecast: ForecastResult | null;
  profile: FinancialProfile;
  onUpdateExplanation: (exp: ExplanationType) => void;
}

export const AICopilotExplanation: React.FC<AICopilotExplanationProps> = ({
  explanation,
  forecast,
  profile,
  onUpdateExplanation
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!forecast || !explanation) return null;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const fresh = await generateAIExplanation(profile, forecast);
      onUpdateExplanation(fresh);
    } catch (err) {
      console.error('Error refreshing explanation:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden">
      {/* Background soft glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl text-white shadow-md shadow-blue-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900">Risk explanation</h3>
            </div>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Headline & Collision Narrative */}
      <div className="mt-4 p-4 bg-slate-950/70 border border-slate-800 rounded-xl">
        <h4 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
          {forecast.hasShortfall ? (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{explanation.headline}</span>
        </h4>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
          {explanation.collisionAnalysis}
        </p>
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-semibold text-slate-800 mb-2">Actions to consider</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {explanation.actionableInterventions.map((item, idx) => (
            <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
              <div className="font-semibold text-sm text-slate-900 flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{item.action}</span>
              </div>
              <div className="text-sm text-slate-700">{item.impact}</div>
              <div className="text-xs text-slate-600">
                <span className="font-medium">Trade-off:</span> {item.tradeoff}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Responsible AI Disclaimer */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center space-x-2 text-[11px] text-slate-400">
        <Info className="w-4 h-4 text-slate-400 shrink-0" />
        <span>Decision support only. No payments or contracts are changed.</span>
      </div>
    </div>
  );
};
