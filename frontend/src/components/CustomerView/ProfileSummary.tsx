import React, { useEffect, useState } from 'react';
import { Wallet, Shield, ShoppingCart, DollarSign, Edit3, Check, X } from 'lucide-react';
import { FinancialProfile } from '../../types.js';

interface ProfileSummaryProps {
  profile: FinancialProfile;
  onUpdateProfile: (updated: FinancialProfile) => void;
}

export const ProfileSummary: React.FC<ProfileSummaryProps> = ({ profile, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [openingBalance, setOpeningBalance] = useState(String(profile.openingBalance));
  const [safetyBuffer, setSafetyBuffer] = useState(String(profile.safetyBuffer));
  const [dailyEssential, setDailyEssential] = useState(String(profile.dailyEssentialExpense));
  const [salaryAmount, setSalaryAmount] = useState(String(profile.incomes[0]?.amount ?? 75000));
  const [salaryDay, setSalaryDay] = useState(String(profile.incomes[0]?.creditDay ?? 6));
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing) return;
    setOpeningBalance(String(profile.openingBalance));
    setSafetyBuffer(String(profile.safetyBuffer));
    setDailyEssential(String(profile.dailyEssentialExpense));
    setSalaryAmount(String(profile.incomes[0]?.amount ?? 75000));
    setSalaryDay(String(profile.incomes[0]?.creditDay ?? 6));
  }, [profile, isEditing]);

  const handleSave = () => {
    const requiredAmounts = [openingBalance, safetyBuffer, dailyEssential, salaryAmount];
    const parsedSalaryDay = Number(salaryDay);
    if (requiredAmounts.some(value => value.trim() === '' || !Number.isFinite(Number(value))) ||
      salaryDay.trim() === '' || !Number.isInteger(parsedSalaryDay) || parsedSalaryDay < 1 || parsedSalaryDay > 30) {
      setValidationError('Enter a value for each field. Salary day must be between 1 and 30.');
      return;
    }

    const updatedIncomes = [...profile.incomes];
    if (updatedIncomes.length > 0) {
      updatedIncomes[0] = {
        ...updatedIncomes[0],
        amount: Number(salaryAmount),
        creditDay: Number(salaryDay)
      };
    } else {
      updatedIncomes.push({
        id: 'inc-1',
        name: 'Primary Salary',
        amount: Number(salaryAmount),
        creditDay: Number(salaryDay)
      });
    }

    onUpdateProfile({
      ...profile,
      openingBalance: Number(openingBalance),
      safetyBuffer: Number(safetyBuffer),
      dailyEssentialExpense: Number(dailyEssential),
      incomes: updatedIncomes
    });
    setValidationError(null);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setOpeningBalance(String(profile.openingBalance));
    setSafetyBuffer(String(profile.safetyBuffer));
    setDailyEssential(String(profile.dailyEssentialExpense));
    setSalaryAmount(String(profile.incomes[0]?.amount ?? 75000));
    setSalaryDay(String(profile.incomes[0]?.creditDay ?? 6));
    setValidationError(null);
    setIsEditing(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-900">Cash & income</h3>
        </div>

        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-400" />
            <span>Adjust Parameters</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCancel}
              className="p-1.5 rounded-lg text-xs text-slate-400 hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>
          </div>
        )}
      </div>

      {!isEditing ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
              <Wallet className="w-4 h-4 text-blue-400" />
              <span>Opening Cash</span>
            </div>
            <div className="text-lg font-bold text-white font-mono">
              ₹{profile.openingBalance.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
              <Shield className="w-4 h-4 text-amber-400" />
              <span>Safety Buffer</span>
            </div>
            <div className="text-lg font-bold text-amber-300 font-mono">
              ₹{profile.safetyBuffer.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
              <ShoppingCart className="w-4 h-4 text-indigo-400" />
              <span>Daily Essentials</span>
            </div>
            <div className="text-lg font-bold text-indigo-300 font-mono">
              ₹{profile.dailyEssentialExpense.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-slate-400">/day</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5">
            <div className="flex items-center space-x-2 text-slate-400 text-xs mb-1">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Salary Credit</span>
            </div>
            <div className="text-lg font-bold text-emerald-400 font-mono">
              ₹{(profile.incomes[0]?.amount || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-sm text-slate-600">Day {profile.incomes[0]?.creditDay || 6}</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Opening Cash (₹)</label>
            <input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Safety Buffer (₹)</label>
            <input
              type="number"
              value={safetyBuffer}
              onChange={(e) => setSafetyBuffer(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Daily Essentials (₹)</label>
            <input
              type="number"
              value={dailyEssential}
              onChange={(e) => setDailyEssential(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Monthly Salary (₹)</label>
            <input
              type="number"
              value={salaryAmount}
              onChange={(e) => setSalaryAmount(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Salary Day (1-30)</label>
            <input
              type="number"
              min={1}
              max={30}
              value={salaryDay}
              onChange={(e) => setSalaryDay(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white font-mono"
            />
          </div>
          {validationError && (
            <p role="alert" className="sm:col-span-2 md:col-span-5 text-xs text-rose-300">
              {validationError}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
