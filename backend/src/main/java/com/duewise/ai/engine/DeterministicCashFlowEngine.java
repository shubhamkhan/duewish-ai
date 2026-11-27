package com.duewise.ai.engine;

import com.duewise.ai.model.*;
import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Deterministic Cash-Flow Engine (Java 21):
 * B_t = B_{t-1} + I_t - O_t
 * D_shortfall = min { t | B_t < B_minimum }
 * Max Cash Gap G = max(0, B_minimum - min(B_t))
 */
@Component
public class DeterministicCashFlowEngine {

    public ForecastResult calculateForecast(FinancialProfile profile, int horizonDays) {
        if (horizonDays <= 0) horizonDays = 30;

        List<DailyBalancePoint> dailyTimeline = new ArrayList<>();
        double currentBalance = profile.getOpeningBalance();
        double safetyBuffer = profile.getSafetyBuffer() > 0 ? profile.getSafetyBuffer() : 4000;
        double dailyEssential = profile.getDailyEssentialExpense() > 0 ? profile.getDailyEssentialExpense() : 500;

        double totalInflow = 0;
        double totalOutflow = 0;
        Integer firstShortfallDay = null;
        double minBalance = currentBalance;
        Set<Obligation> breachedObligationSet = new LinkedHashSet<>();

        for (int day = 1; day <= horizonDays; day++) {
            double dayStartBalance = currentBalance;
            List<DailyBalanceEvent> events = new ArrayList<>();
            double dayInflow = 0;
            double dayOutflow = 0;

            // 1. Process Income for this day
            if (profile.getIncomes() != null) {
                for (IncomeSource inc : profile.getIncomes()) {
                    if (inc.getCreditDay() == day) {
                        dayInflow += inc.getAmount();
                        events.add(new DailyBalanceEvent(inc.getName(), inc.getAmount(), "income", "income"));
                    }
                }
            }

            // 2. Process Daily Essential Expenses
            if (dailyEssential > 0) {
                dayOutflow += dailyEssential;
                events.add(new DailyBalanceEvent("Daily Essentials & Groceries", dailyEssential, "essential", "essential"));
            }

            // 3. Process Scheduled Debt Obligations for this day
            if (profile.getObligations() != null) {
                for (Obligation ob : profile.getObligations()) {
                    if (ob.getDueDay() == day) {
                        dayOutflow += ob.getAmount();
                        events.add(new DailyBalanceEvent(ob.getName(), ob.getAmount(), "obligation", ob.getCategory()));
                    }
                }
            }

            currentBalance = dayStartBalance + dayInflow - dayOutflow;
            totalInflow += dayInflow;
            totalOutflow += dayOutflow;

            if (currentBalance < minBalance) {
                minBalance = currentBalance;
            }

            boolean isBreach = currentBalance < safetyBuffer;
            boolean isNegative = currentBalance < 0;
            double deficit = isBreach ? Math.max(0, safetyBuffer - currentBalance) : 0;

            if (isBreach && firstShortfallDay == null) {
                firstShortfallDay = day;
                if (profile.getObligations() != null) {
                    for (Obligation ob : profile.getObligations()) {
                        if (ob.getDueDay() <= day) {
                            breachedObligationSet.add(ob);
                        }
                    }
                }
            }

            dailyTimeline.add(new DailyBalancePoint(
                    day,
                    "Day " + day,
                    Math.round(dayStartBalance),
                    Math.round(dayInflow),
                    Math.round(dayOutflow),
                    Math.round(currentBalance),
                    isBreach,
                    isNegative,
                    Math.round(deficit),
                    events
            ));
        }

        boolean hasShortfall = firstShortfallDay != null;
        double maxCashDeficit = Math.max(0, safetyBuffer - minBalance);
        double netCashFlow = totalInflow - totalOutflow;

        String riskLevel = "LOW";
        if (hasShortfall) {
            if (minBalance < 0 || (firstShortfallDay != null && firstShortfallDay <= 7)) {
                riskLevel = "CRITICAL";
            } else {
                riskLevel = "MODERATE";
            }
        }

        String summary;
        if (hasShortfall) {
            summary = String.format("Projected liquidity collision on Day %d. Estimated deficit: ₹%,.0f below ₹%,.0f buffer.",
                    firstShortfallDay, maxCashDeficit, safetyBuffer);
        } else {
            summary = String.format("No projected shortfall within %d-day forecast horizon. Minimum safety cushion maintained at ₹%,.0f.",
                    horizonDays, minBalance);
        }

        ForecastResult result = new ForecastResult();
        result.setId("fc-" + UUID.randomUUID().toString().substring(0, 8));
        result.setHorizonDays(horizonDays);
        result.setDailyTimeline(dailyTimeline);
        result.setHasShortfall(hasShortfall);
        result.setFirstShortfallDay(firstShortfallDay);
        result.setFirstShortfallDateLabel(firstShortfallDay != null ? "Day " + firstShortfallDay : null);
        result.setDaysRemaining(firstShortfallDay != null ? firstShortfallDay - 1 : null);
        result.setMaxCashDeficit(Math.round(maxCashDeficit));
        result.setBreachedObligations(new ArrayList<>(breachedObligationSet));
        result.setRiskLevel(riskLevel);
        result.setTotalInflow(Math.round(totalInflow));
        result.setTotalOutflow(Math.round(totalOutflow));
        result.setNetCashFlow(Math.round(netCashFlow));
        result.setSummary(summary);

        return result;
    }
}
