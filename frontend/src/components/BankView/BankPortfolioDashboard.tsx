import React, { useState, useEffect, useMemo } from 'react';
import { Building2, Search, ChevronRight, X } from 'lucide-react';
import { BorrowerAlert, FinancialProfile, ForecastResult } from '../../types.js';
import { fetchBankAlerts } from '../../services/api.js';
import { ForecastChart } from '../CustomerView/ForecastChart.js';
import { calculateCashFlowForecast } from '../../utils/forecastEngine.js';

interface BankPortfolioDashboardProps {
  customerProfile: FinancialProfile;
  customerForecast: ForecastResult;
}

export const BankPortfolioDashboard: React.FC<BankPortfolioDashboardProps> = ({
  customerProfile,
  customerForecast
}) => {
  const [alerts, setAlerts] = useState<BorrowerAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterTier, setFilterTier] = useState<'ALL' | 'CRITICAL' | 'MODERATE' | 'LOW'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBorrower, setSelectedBorrower] = useState<BorrowerAlert | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);
    fetchBankAlerts()
      .then(res => setAlerts(res))
      .catch(err => {
        console.error('Failed to load bank alerts:', err);
        setLoadError(err instanceof Error ? err.message : 'Could not load portfolio.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  const bankAlerts = useMemo(() => {
    const monthlyIncome = customerProfile.incomes.reduce((sum, income) => sum + income.amount, 0);
    const totalMonthlyDebt = customerProfile.obligations.reduce((sum, obligation) => sum + obligation.amount, 0);
    const updatedCustomer = alerts.find(alert => alert.borrowerId === 'b-1');
    if (!updatedCustomer) return alerts;

    const suggestedOutreach = customerForecast.riskLevel === 'CRITICAL'
      ? `Proactive Outreach: Contact borrower before Day ${customerForecast.firstShortfallDay ?? 4} to offer due-date realignment or payment support.`
      : customerForecast.riskLevel === 'MODERATE'
        ? 'Soft notification: Recommend optional due-date alignment for upcoming payments.'
        : 'Standard surveillance; maintain healthy cushion.';

    return alerts.map(alert => alert.borrowerId === 'b-1' ? {
      ...alert,
      riskTier: customerForecast.riskLevel,
      openingBalance: customerProfile.openingBalance,
      monthlyIncome,
      totalMonthlyDebt,
      firstShortfallDay: customerForecast.firstShortfallDay,
      deficitAmount: customerForecast.maxCashDeficit,
      primaryCollidingObligation: customerForecast.breachedObligations[0]?.name ?? 'Overlapping obligations',
      suggestedOutreach,
      detailedProfile: customerProfile
    } : alert);
  }, [alerts, customerProfile, customerForecast]);

  const { filtered, totalBorrowers, criticalCount, moderateCount, totalExposure } = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const counts = {
      filtered: [] as BorrowerAlert[],
      totalBorrowers: bankAlerts.length,
      criticalCount: 0,
      moderateCount: 0,
      totalExposure: 0
    };

    for (const borrower of bankAlerts) {
      if (borrower.riskTier === 'CRITICAL') counts.criticalCount += 1;
      if (borrower.riskTier === 'MODERATE') counts.moderateCount += 1;
      counts.totalExposure += borrower.deficitAmount || 0;

      const matchesTier = filterTier === 'ALL' || borrower.riskTier === filterTier;
      const matchesSearch = !normalizedQuery ||
        borrower.name.toLowerCase().includes(normalizedQuery) ||
        borrower.accountNumber.toLowerCase().includes(normalizedQuery);
      if (matchesTier && matchesSearch) counts.filtered.push(borrower);
    }

    return counts;
  }, [bankAlerts, filterTier, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <span className="p-2 bg-blue-50 border border-blue-100 rounded-xl text-blue-700">
            <Building2 className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Portfolio overview</h2>
            <p className="text-sm text-slate-600">Your current Customer profile + 9 synthetic borrowers</p>
          </div>
        </div>

        {isLoading ? (
          <p className="mt-4 text-sm text-slate-600" role="status">Loading portfolio…</p>
        ) : loadError ? (
          <p className="mt-4 text-sm text-rose-800" role="alert">Could not load portfolio: {loadError}</p>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="text-sm text-slate-600">Borrowers</span>
            <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
              {totalBorrowers}
            </div>
          </div>

          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl">
            <span className="text-sm text-rose-800 font-medium">Critical</span>
            <div className="text-2xl font-bold text-rose-800 mt-1 font-mono">
              {criticalCount}
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
            <span className="text-sm text-amber-900 font-medium">Moderate</span>
            <div className="text-2xl font-bold text-amber-900 mt-1 font-mono">
              {moderateCount}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="text-sm text-slate-600">Projected gap</span>
            <div className="text-2xl font-bold text-slate-900 mt-1 font-mono">
              ₹{totalExposure.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
        )}
      </div>

      {!isLoading && !loadError && (
      <>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center p-1 bg-white border border-slate-200 rounded-xl text-sm w-full sm:w-auto">
          {(['ALL', 'CRITICAL', 'MODERATE', 'LOW'] as const).map(tier => (
            <button
              key={tier}
              onClick={() => setFilterTier(tier)}
              className={`px-3 py-2 rounded-lg font-semibold transition-all ${
                filterTier === tier
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {{ ALL: 'All', CRITICAL: 'Critical', MODERATE: 'Moderate', LOW: 'Low' }[tier]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search borrower or account..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 mb-3">Borrowers ({filtered.length})</h3>
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-600">
            No borrowers match these filters
          </p>
        ) : (
          <>
            <div className="hidden lg:block">
              <table className="w-full table-fixed text-left text-sm">
                <colgroup>
                  <col className="w-[36%]" />
                  <col className="w-[18%]" />
                  <col className="w-[18%]" />
                  <col className="w-[18%]" />
                  <col className="w-[10%]" />
                </colgroup>
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="pb-3 font-semibold">Borrower</th>
                <th className="pb-3 font-semibold">Risk</th>
                <th className="pb-3 font-semibold">Shortfall</th>
                <th className="pb-3 font-semibold">Projected gap</th>
                <th className="pb-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((b) => (
                <tr key={b.borrowerId} className="hover:bg-slate-50">
                  <td className="py-3 pr-2">
                    <div className="font-semibold text-slate-900 break-words">{b.name}</div>
                    <span className="font-mono text-xs text-slate-600">{b.accountNumber}</span>
                  </td>
                  <td className="py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full font-semibold text-xs border ${
                      b.riskTier === 'CRITICAL'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : b.riskTier === 'MODERATE'
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {b.riskTier === 'LOW' ? 'Low' : b.riskTier === 'MODERATE' ? 'Moderate' : 'Critical'}
                    </span>
                  </td>
                  <td className="py-3">
                    {b.firstShortfallDay ? (
                      <span className="font-mono font-semibold text-rose-800">
                        Day {b.firstShortfallDay}
                      </span>
                    ) : (
                      <span className="text-emerald-800 font-medium">None</span>
                    )}
                  </td>
                  <td className="py-3 font-mono font-semibold text-slate-900">
                    ₹{b.deficitAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => setSelectedBorrower(b)}
                      className="px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold border border-blue-200 transition-colors inline-flex items-center gap-1"
                    >
                      <span>View</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>

            <div className="space-y-3 lg:hidden">
              {filtered.map((b) => (
                <article key={b.borrowerId} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-slate-900 break-words">{b.name}</h4>
                      <span className="font-mono text-xs text-slate-600">{b.accountNumber}</span>
                    </div>
                    <span className={`shrink-0 px-2 py-1 rounded-full font-semibold text-xs border ${
                      b.riskTier === 'CRITICAL'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : b.riskTier === 'MODERATE'
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {b.riskTier === 'LOW' ? 'Low' : b.riskTier === 'MODERATE' ? 'Moderate' : 'Critical'}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-slate-600">Shortfall</div>
                      <div className="font-medium text-slate-900">
                        {b.firstShortfallDay ? `Day ${b.firstShortfallDay}` : 'None'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-600">Projected gap</div>
                      <div className="font-mono font-semibold text-slate-900">₹{b.deficitAmount.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedBorrower(b)}
                    className="mt-3 w-full rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    View forecast
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
      </>
      )}

      {/* Drilldown Modal */}
      {selectedBorrower && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{selectedBorrower.name}</h3>
                  <span className="font-mono text-xs px-2 py-1 rounded bg-slate-100 text-slate-700">
                    {selectedBorrower.accountNumber}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedBorrower(null)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Close forecast"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Chart for this borrower */}
              <ForecastChart
                profile={selectedBorrower.detailedProfile}
                forecast={calculateCashFlowForecast(selectedBorrower.detailedProfile, 30)}
              />

              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl space-y-2">
                <span className="text-sm font-semibold text-slate-900 block">
                  Suggested support
                </span>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedBorrower.suggestedOutreach}
                </p>
                <div className="pt-2 text-xs text-slate-600">
                  Synthetic data only. Use alerts for support, not credit decisions.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
