package com.duewise.ai.service;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import com.duewise.ai.model.FinancialProfile;
import com.duewise.ai.model.ForecastResult;
import com.duewise.ai.model.Obligation;
import com.duewise.ai.model.ScenarioSimulation;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class ScenarioSimulationService {

    private final DeterministicCashFlowEngine engine;

    public ScenarioSimulationService(DeterministicCashFlowEngine engine) {
        this.engine = engine;
    }

    public List<ScenarioSimulation> simulateScenarios(FinancialProfile baseProfile, ForecastResult baseForecast) {
        List<ScenarioSimulation> scenarios = new ArrayList<>();
        List<Obligation> obligations = baseProfile.getObligations() == null
                ? List.of()
                : baseProfile.getObligations();
        Optional<Obligation> creditCard = obligations.stream()
                .filter(item -> "credit_card".equalsIgnoreCase(item.getCategory())
                        && item.getMinimumDue() != null
                        && item.getMinimumDue() < item.getAmount())
                .findFirst();

        creditCard.ifPresent(card -> {
            List<Obligation> modified = new ArrayList<>();
            for (Obligation obligation : obligations) {
                if (Objects.equals(obligation.getId(), card.getId())) {
                    modified.add(copyWithAmount(card, card.getMinimumDue(), "Paying Minimum Due"));
                } else {
                    modified.add(obligation);
                }
            }

            FinancialProfile simulatedProfile = copyProfile(baseProfile, modified, baseProfile.getDailyEssentialExpense());
            ForecastResult simulatedForecast = engine.calculateForecast(simulatedProfile, 30);
            scenarios.add(new ScenarioSimulation(
                    "scenario-min-due",
                    "Pay Minimum Due on " + card.getName(),
                    String.format("Pay ₹%,.0f instead of full ₹%,.0f", card.getMinimumDue(), card.getAmount()),
                    simulatedForecast,
                    cashCushionRestored(baseForecast, simulatedForecast),
                    delayInDays(baseForecast, simulatedForecast),
                    resolvesShortfall(simulatedForecast),
                    String.format("Immediate cash saved: ₹%,.0f. Caution: interest may accumulate on the unpaid balance.",
                            card.getAmount() - card.getMinimumDue())
            ));
        });

        if (baseProfile.getIncomes() != null && !baseProfile.getIncomes().isEmpty() && creditCard.isPresent()) {
            Obligation card = creditCard.get();
            int salaryDay = baseProfile.getIncomes().get(0).getCreditDay();
            int newDueDay = Math.min(30, salaryDay + 2);
            List<Obligation> modified = new ArrayList<>();
            for (Obligation obligation : obligations) {
                if (Objects.equals(obligation.getId(), card.getId())) {
                    modified.add(new Obligation(
                            obligation.getId(), obligation.getName(), obligation.getCategory(),
                            obligation.getAmount(), newDueDay, obligation.getMinimumDue(),
                            obligation.getFlexible(), obligation.getInterestRate(), obligation.getSource(),
                            "Due date change is hypothetical; confirm availability with the issuer."
                    ));
                } else {
                    modified.add(obligation);
                }
            }

            FinancialProfile simulatedProfile = copyProfile(baseProfile, modified, baseProfile.getDailyEssentialExpense());
            ForecastResult simulatedForecast = engine.calculateForecast(simulatedProfile, 30);
            scenarios.add(new ScenarioSimulation(
                    "scenario-date-shift",
                    "Request a Due Date Change for " + card.getName(),
                    String.format("Simulate moving the due date from Day %d to Day %d (after Day %d income)",
                            card.getDueDay(), newDueDay, salaryDay),
                    simulatedForecast,
                    cashCushionRestored(baseForecast, simulatedForecast),
                    delayInDays(baseForecast, simulatedForecast),
                    resolvesShortfall(simulatedForecast),
                    "This is a hypothetical simulation. The issuer must approve any due-date change."
            ));
        }

        if (baseProfile.getDailyEssentialExpense() > 0) {
            double reducedDailyExpense = Math.round(baseProfile.getDailyEssentialExpense() * 0.6);
            FinancialProfile simulatedProfile = copyProfile(baseProfile, obligations, reducedDailyExpense);
            ForecastResult simulatedForecast = engine.calculateForecast(simulatedProfile, 30);
            scenarios.add(new ScenarioSimulation(
                    "scenario-spend-cut",
                    "Reduce Daily Spending by 40%",
                    String.format("Reduce daily spending from ₹%,.0f to ₹%,.0f",
                            baseProfile.getDailyEssentialExpense(), reducedDailyExpense),
                    simulatedForecast,
                    cashCushionRestored(baseForecast, simulatedForecast),
                    delayInDays(baseForecast, simulatedForecast),
                    resolvesShortfall(simulatedForecast),
                    String.format("This scenario frees up approximately ₹%,.0f over 30 days.",
                            (baseProfile.getDailyEssentialExpense() - reducedDailyExpense) * 30)
            ));
        }

        return scenarios;
    }

    private Obligation copyWithAmount(Obligation obligation, double amount, String notes) {
        return new Obligation(
                obligation.getId(), obligation.getName(), obligation.getCategory(),
                amount, obligation.getDueDay(), obligation.getMinimumDue(), obligation.getFlexible(),
                obligation.getInterestRate(), obligation.getSource(), notes
        );
    }

    private FinancialProfile copyProfile(
            FinancialProfile profile,
            List<Obligation> obligations,
            double dailyEssentialExpense
    ) {
        return new FinancialProfile(
                profile.getOpeningBalance(),
                profile.getSafetyBuffer(),
                dailyEssentialExpense,
                profile.getIncomes(),
                obligations
        );
    }

    private double cashCushionRestored(ForecastResult original, ForecastResult simulated) {
        if (original.getFirstShortfallDay() == null) {
            return 0;
        }
        int shortfallDay = original.getFirstShortfallDay();
        double originalBalance = balanceOnDay(original, shortfallDay);
        double simulatedBalance = balanceOnDay(simulated, shortfallDay);
        return Math.max(0, simulatedBalance - originalBalance);
    }

    private double balanceOnDay(ForecastResult forecast, int day) {
        if (forecast.getDailyTimeline() == null) {
            return 0;
        }
        return forecast.getDailyTimeline().stream()
                .filter(point -> point.getDay() == day)
                .mapToDouble(point -> point.getClosingBalance())
                .findFirst()
                .orElse(0);
    }

    private Integer delayInDays(ForecastResult original, ForecastResult simulated) {
        if (simulated.getFirstShortfallDay() == null) {
            return null;
        }
        int originalDay = original.getFirstShortfallDay() == null ? 0 : original.getFirstShortfallDay();
        return simulated.getFirstShortfallDay() - originalDay;
    }

    private boolean resolvesShortfall(ForecastResult forecast) {
        return !forecast.isHasShortfall() || forecast.getMaxCashDeficit() == 0;
    }
}
