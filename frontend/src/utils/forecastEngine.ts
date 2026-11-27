import { FinancialProfile, ForecastResult, DailyBalancePoint, DailyBalanceEvent, Obligation } from '../types.js';

export function calculateCashFlowForecast(profile: FinancialProfile, horizonDays: number = 30): ForecastResult {
  const dailyTimeline: DailyBalancePoint[] = [];
  let currentBalance = profile.openingBalance;
  const safetyBuffer = profile.safetyBuffer || 4000;
  const dailyEssential = profile.dailyEssentialExpense || 500;

  let totalInflow = 0;
  let totalOutflow = 0;
  let firstShortfallDay: number | null = null;
  let minBalance = currentBalance;
  const breachedObligationSet = new Set<Obligation>();

  for (let day = 1; day <= horizonDays; day++) {
    const dayStartBalance = currentBalance;
    const events: DailyBalanceEvent[] = [];
    let dayInflow = 0;
    let dayOutflow = 0;

    const dayIncomes = profile.incomes.filter(inc => inc.creditDay === day);
    for (const inc of dayIncomes) {
      dayInflow += inc.amount;
      events.push({
        name: inc.name,
        amount: inc.amount,
        type: 'income',
        category: 'income'
      });
    }

    if (dailyEssential > 0) {
      dayOutflow += dailyEssential;
      events.push({
        name: 'Daily Essentials & Groceries',
        amount: dailyEssential,
        type: 'essential',
        category: 'essential'
      });
    }

    const dayObligations = profile.obligations.filter(ob => ob.dueDay === day);
    for (const ob of dayObligations) {
      dayOutflow += ob.amount;
      events.push({
        name: ob.name,
        amount: ob.amount,
        type: 'obligation',
        category: ob.category
      });
    }

    currentBalance = dayStartBalance + dayInflow - dayOutflow;
    totalInflow += dayInflow;
    totalOutflow += dayOutflow;

    if (currentBalance < minBalance) {
      minBalance = currentBalance;
    }

    const isBreach = currentBalance < safetyBuffer;
    const isNegative = currentBalance < 0;
    const deficit = isBreach ? Math.max(0, safetyBuffer - currentBalance) : 0;

    if (isBreach && firstShortfallDay === null) {
      firstShortfallDay = day;
      for (const ob of profile.obligations) {
        if (ob.dueDay <= day) {
          breachedObligationSet.add(ob);
        }
      }
    }

    dailyTimeline.push({
      day,
      dateLabel: `Day ${day}`,
      openingBalance: Math.round(dayStartBalance),
      inflow: Math.round(dayInflow),
      outflow: Math.round(dayOutflow),
      closingBalance: Math.round(currentBalance),
      isBreach,
      isNegative,
      deficit: Math.round(deficit),
      events
    });
  }

  const hasShortfall = firstShortfallDay !== null;
  const maxCashDeficit = Math.max(0, safetyBuffer - minBalance);
  const netCashFlow = totalInflow - totalOutflow;

  let riskLevel: 'LOW' | 'MODERATE' | 'CRITICAL' = 'LOW';
  if (hasShortfall) {
    if (minBalance < 0 || (firstShortfallDay !== null && firstShortfallDay <= 7)) {
      riskLevel = 'CRITICAL';
    } else {
      riskLevel = 'MODERATE';
    }
  }

  let summary = '';
  if (hasShortfall) {
    summary = `Projected liquidity collision on Day ${firstShortfallDay}. Estimated deficit: ₹${maxCashDeficit.toLocaleString('en-IN')} below ₹${safetyBuffer.toLocaleString('en-IN')} buffer.`;
  } else {
    summary = `No projected shortfall within 30-day forecast horizon. Minimum safety cushion maintained at ₹${Math.round(minBalance).toLocaleString('en-IN')}.`;
  }

  return {
    horizonDays,
    dailyTimeline,
    hasShortfall,
    firstShortfallDay,
    firstShortfallDateLabel: firstShortfallDay ? `Day ${firstShortfallDay}` : null,
    daysRemaining: firstShortfallDay ? firstShortfallDay - 1 : null,
    maxCashDeficit: Math.round(maxCashDeficit),
    breachedObligations: Array.from(breachedObligationSet),
    riskLevel,
    totalInflow: Math.round(totalInflow),
    totalOutflow: Math.round(totalOutflow),
    netCashFlow: Math.round(netCashFlow),
    summary
  };
}
