import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { fetchEvaluationMetrics } from '../../services/api.js';
import { EvaluationReport } from '../../types.js';

export const BenchmarkModal: React.FC = () => {
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSuite = () => {
    setIsRunning(true);
    setError(null);
    fetchEvaluationMetrics()
      .then(res => setReport(res))
      .catch(err => setError(err instanceof Error ? err.message : 'Could not run evaluation'))
      .finally(() => setIsRunning(false));
  };

  useEffect(() => {
    runSuite();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Forecast evaluation</h2>
            <p className="text-sm text-slate-600">Three fixed, labeled forecast checks</p>
          </div>
          <button
            onClick={runSuite}
            disabled={isRunning}
            className="flex shrink-0 items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
            <span>Run again</span>
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          This is a regression check for the forecasting engine, not a forecast of your current Customer profile.
          “Run again” recalculates the same three benchmark cases and compares their results with expected values.
          The pass count should remain the same unless the engine or benchmark data changes.
        </p>

        {error && (
          <div role="alert" className="mt-4 flex items-center gap-2 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {report && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <span className="text-sm text-slate-700 font-medium">Cases passed</span>
            <div className="text-2xl font-bold text-emerald-800 mt-1 font-mono">
                {report.metrics.passedTests} / {report.metrics.totalTests}
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Completed in {report.metrics.evaluationDurationMs} ms · {new Date(report.timestamp).toLocaleString()}
            </p>
          </div>
        )}
      </div>

      {report && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-slate-900">Test cases</h3>
            <span className={`text-sm font-semibold flex items-center gap-1 ${
              report.metrics.passedTests === report.metrics.totalTests ? 'text-emerald-800' : 'text-rose-800'
            }`}>
              {report.metrics.passedTests === report.metrics.totalTests
                ? <CheckCircle2 className="w-3.5 h-3.5" />
                : <AlertCircle className="w-3.5 h-3.5" />}
              <span>{report.metrics.passedTests} / {report.metrics.totalTests} passed</span>
            </span>
          </div>

          <div className="hidden lg:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="w-[36%] pb-3 font-semibold">Case</th>
                  <th className="w-[25%] pb-3 font-semibold">Shortfall (expected / actual)</th>
                  <th className="w-[25%] pb-3 font-semibold">Gap (expected / actual)</th>
                  <th className="w-[14%] pb-3 text-right font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {report.testCases.map((tc, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-3 pr-3 font-medium text-slate-900 break-words">
                      {tc.name}
                    </td>
                    <td className="py-3 font-mono text-slate-800">
                      {tc.expectedShortfallDay ? `Day ${tc.expectedShortfallDay}` : 'None'} / {tc.actualShortfallDay ? `Day ${tc.actualShortfallDay}` : 'None'}
                    </td>
                    <td className="py-3 font-mono text-slate-800">
                      ₹{tc.expectedDeficit.toLocaleString('en-IN')} / ₹{tc.actualDeficit.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-right">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                        tc.status === 'PASS'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}>
                        {tc.status === 'PASS'
                          ? <CheckCircle2 className="w-3 h-3" />
                          : <AlertCircle className="w-3 h-3" />}
                        <span>{tc.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 lg:hidden">
            {report.testCases.map((tc, i) => (
              <article key={i} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-semibold text-slate-900">{tc.name}</h4>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${
                    tc.status === 'PASS' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                  }`}>
                    {tc.status}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-slate-600">Shortfall · expected / actual</div>
                    <div className="mt-1 font-mono text-slate-900">
                      {tc.expectedShortfallDay ? `Day ${tc.expectedShortfallDay}` : 'None'} / {tc.actualShortfallDay ? `Day ${tc.actualShortfallDay}` : 'None'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-600">Gap · expected / actual</div>
                    <div className="mt-1 font-mono text-slate-900">
                      ₹{tc.expectedDeficit.toLocaleString('en-IN')} / ₹{tc.actualDeficit.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
