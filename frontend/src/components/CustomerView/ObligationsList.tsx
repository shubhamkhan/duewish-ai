import React, { useState } from 'react';
import { Calendar, Plus, Trash2, Sparkles } from 'lucide-react';
import { Obligation, ObligationCategory } from '../../types.js';

interface ObligationsListProps {
  obligations: Obligation[];
  onAddObligation: (ob: Obligation) => void;
  onUpdateObligation: (ob: Obligation) => void;
  onDeleteObligation: (id: string) => void;
  onOpenUploadModal: () => void;
}

export const ObligationsList: React.FC<ObligationsListProps> = ({
  obligations,
  onAddObligation,
  onUpdateObligation,
  onDeleteObligation,
  onOpenUploadModal
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ObligationCategory>('credit_card');
  const [amount, setAmount] = useState('5000');
  const [dueDay, setDueDay] = useState('5');
  const [minimumDue, setMinimumDue] = useState('500');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amountValue = Number(amount);
    const dueDayValue = Number(dueDay);
    if (!name.trim() || !Number.isFinite(amountValue) || amountValue <= 0 ||
      !Number.isFinite(dueDayValue) || dueDayValue < 1 || dueDayValue > 30) return;

    onAddObligation({
      id: `ob-manual-${Date.now()}`,
      name: name.trim(),
      category,
      amount: amountValue,
      dueDay: dueDayValue,
      minimumDue: Number(minimumDue) > 0 ? Number(minimumDue) : undefined,
      flexible: category === 'credit_card',
      source: 'manual'
    });

    setName('');
    setAmount('5000');
    setDueDay('5');
    setMinimumDue('500');
    setShowAddForm(false);
  };

  const getCategoryBadge = (cat: ObligationCategory) => {
    switch (cat) {
      case 'credit_card':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">CREDIT CARD</span>;
      case 'loan_emi':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">LOAN EMI</span>;
      case 'bnpl':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-500/10 text-pink-300 border border-pink-500/20">BNPL</span>;
      case 'rent':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">RENT</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">EXPENSE</span>;
    }
  };

  const totalCommittedOutflow = obligations.reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Scheduled payments
            </h3>
            <span className="text-sm px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono">
              {obligations.length} · ₹{totalCommittedOutflow.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenUploadModal}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Extract statement</span>
          </button>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-1 px-3 py-2 rounded-xl text-sm font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add payment</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleAdd} className="mt-4 p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
          <div className="text-sm font-bold text-slate-800">New payment</div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-700 mb-1">Name</label>
              <input
                type="text"
                placeholder="e.g. SBI Credit Card"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ObligationCategory)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
              >
                <option value="credit_card">Credit Card</option>
                <option value="loan_emi">Personal Loan EMI</option>
                <option value="bnpl">BNPL Bill</option>
                <option value="rent">Rent</option>
                <option value="utility">Utility</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">Amount (₹)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-700 mb-1">Due day</label>
              <input
                type="number"
                min={1}
                max={30}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                required
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold"
            >
              Save Obligation
            </button>
          </div>
        </form>
      )}

      {obligations.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-600">
          No scheduled payments
        </p>
      ) : (
        <>
          <div className="hidden lg:block mt-4">
            <table className="w-full table-fixed text-left text-sm">
              <colgroup>
                <col className="w-[48%]" />
                <col className="w-[19%]" />
                <col className="w-[25%]" />
                <col className="w-[8%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="pb-2 font-semibold">Payment</th>
                  <th className="pb-2 font-semibold">Due</th>
                  <th className="pb-2 font-semibold">Amount / minimum</th>
                  <th className="pb-2" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {obligations.map((ob) => (
                  <tr key={ob.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-900 break-words">{ob.name}</div>
                      <div className="mt-1">{getCategoryBadge(ob.category)}</div>
                    </td>
                    <td className="py-3 text-slate-700">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-blue-700" />
                        Day {ob.dueDay}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-slate-900">
                      <div className="font-semibold">₹{ob.amount.toLocaleString('en-IN')}</div>
                      {ob.minimumDue ? (
                        <div className="text-xs text-slate-600">Min ₹{ob.minimumDue.toLocaleString('en-IN')}</div>
                      ) : null}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => onDeleteObligation(ob.id)}
                        className="p-2 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                        aria-label={`Remove ${ob.name}`}
                        title="Remove payment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-3 lg:hidden">
            {obligations.map((ob) => (
              <article key={ob.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-slate-900 break-words">{ob.name}</h4>
                    <div className="mt-1">{getCategoryBadge(ob.category)}</div>
                  </div>
                  <button
                    onClick={() => onDeleteObligation(ob.id)}
                    className="shrink-0 p-2 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                    aria-label={`Remove ${ob.name}`}
                    title="Remove payment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-slate-600">Due</div>
                    <div className="font-medium text-slate-900">Day {ob.dueDay}</div>
                  </div>
                  <div>
                    <div className="text-slate-600">Amount</div>
                    <div className="font-mono font-semibold text-slate-900">₹{ob.amount.toLocaleString('en-IN')}</div>
                    {ob.minimumDue ? (
                      <div className="text-xs text-slate-600">Min ₹{ob.minimumDue.toLocaleString('en-IN')}</div>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
