import React, { useState, useEffect } from 'react';
import { Sliders, CheckCircle2, AlertCircle, ArrowRight, Zap, RefreshCw, Check } from 'lucide-react';
import { ScenarioSimulation, FinancialProfile, ForecastResult } from '../../types.js';
import { simulateScenarios } from '../../services/api.js';

interface ScenarioSimulatorProps {
  profile: FinancialProfile;
  forecast: ForecastResult | null;
  onApplyScenario: (modifiedProfile: FinancialProfile) => void;
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({
  profile,
  forecast,
  onApplyScenario
}) => {
  const [scenarios, setScenarios] = useState<ScenarioSimulation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);

  useEffect(() => {
    if (forecast) {
      setIsLoading(true);
      simulateScenarios(profile, forecast)
        .then(res => {
          setScenarios(res);
          if (res.length > 0 && !selectedScenarioId) {
            setSelectedScenarioId(res[0].id);
          }
        })
        .catch(err => console.error('Error fetching scenarios:', err))
        .finally(() => setIsLoading(false));
    }
  }, [profile, forecast]);

  if (!forecast || !forecast.hasShortfall) return null;

  const activeScenario = scenarios.find(s => s.id === selectedScenarioId) || scenarios[0];

  const handleApplyActive = () => {
    if (!activeScenario) return;

    if (activeScenario.id === 'scenario-min-due') {
      const cc = profile.obligations.find(o => o.category === 'credit_card' && o.minimumDue);
      if (cc) {
        const modified = profile.obligations.map(o => o.id === cc.id ? { ...o, amount: cc.minimumDue || o.amount } : o);
        onApplyScenario({ ...profile, obligations: modified });
      }
    } else if (activeScenario.id === 'scenario-date-shift') {
      const cc = profile.obligations.find(o => o.category === 'credit_card');
      const salary = profile.incomes[0];
      if (cc && salary) {
        const newDueDay = Math.min(30, salary.creditDay + 2);
        const modified = profile.obligations.map(o => o.id === cc.id ? { ...o, dueDay: newDueDay } : o);
        onApplyScenario({ ...profile, obligations: modified });
      }
    } else if (activeScenario.id === 'scenario-spend-cut') {
      const reduced = Math.round(profile.dailyEssentialExpense * 0.6);
      onApplyScenario({ ...profile, dailyEssentialExpense: reduced });
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              What-if scenarios
            </h3>
          </div>
        </div>

        {activeScenario && (
          <button
            onClick={handleApplyActive}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Apply scenario</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center space-x-2">
          <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
          <span>Simulating deterministic cash flow scenarios...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          {scenarios.map((sc) => {
            const isSelected = selectedScenarioId === sc.id;
            return (
              <div
                key={sc.id}
                onClick={() => setSelectedScenarioId(sc.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-950 border-blue-500 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      sc.resolved
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                    }`}>
                      {sc.resolved ? 'Shortfall Resolved' : 'Deficit Reduced'}
                    </span>
                    <input
                      type="radio"
                      name="scenario_choice"
                      checked={isSelected}
                      onChange={() => setSelectedScenarioId(sc.id)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                  </div>

                  <h4 className="text-sm font-bold text-white mb-1">
                    {sc.title}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {sc.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Cash Cushion Restored:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      +₹{sc.cashCushionRestored.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">New First Shortfall:</span>
                    <span className="font-mono text-slate-200">
                      {sc.forecast.firstShortfallDay ? `Day ${sc.forecast.firstShortfallDay}` : 'None (Safe)'}
                    </span>
                  </div>

                  <div className="p-2 rounded bg-slate-900 border border-slate-800/60 text-[11px] text-slate-300 leading-normal">
                    {sc.tradeoffAnalysis}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
