package com.duewise.ai.engine;

import com.duewise.ai.model.FinancialProfile;
import com.duewise.ai.model.ForecastResult;
import com.duewise.ai.model.IncomeSource;
import com.duewise.ai.model.Obligation;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;

class DeterministicCashFlowEngineTest {

    private final DeterministicCashFlowEngine engine = new DeterministicCashFlowEngine();

    @Test
    void shubhamScenarioBreachesBufferOnDayFour() {
        FinancialProfile profile = new FinancialProfile(
                20000,
                4000,
                500,
                List.of(new IncomeSource("salary", "Salary", 75000, 6)),
                List.of(
                        new Obligation("rent", "Rent", "rent", 12000, 2, null, false, null, "manual", null),
                        new Obligation("card", "Credit Card", "credit_card", 15000, 4, 1500.0, true, 42.0, "manual", null)
                )
        );

        ForecastResult result = engine.calculateForecast(profile, 30);

        assertEquals(4, result.getFirstShortfallDay());
        assertEquals(-9000, result.getDailyTimeline().get(3).getClosingBalance());
        assertEquals(13500, result.getMaxCashDeficit());
    }

    @Test
    void balanceEqualToBufferIsNotConsideredAShortfall() {
        FinancialProfile profile = new FinancialProfile(10000, 9000, 1000, List.of(), List.of());

        ForecastResult result = engine.calculateForecast(profile, 1);

        assertFalse(result.isHasShortfall());
        assertNull(result.getFirstShortfallDay());
        assertEquals(0, result.getMaxCashDeficit());
        assertEquals(1, result.getHorizonDays());
        assertEquals(9000, result.getDailyTimeline().get(0).getClosingBalance());
    }
}
