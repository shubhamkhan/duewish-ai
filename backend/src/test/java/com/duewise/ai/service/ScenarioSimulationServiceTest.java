package com.duewise.ai.service;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import com.duewise.ai.model.FinancialProfile;
import com.duewise.ai.model.ForecastResult;
import com.duewise.ai.model.ScenarioSimulation;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ScenarioSimulationServiceTest {

    @Test
    void reportsCashRecoveredOnTheOriginalShortfallDayForEachScenario() {
        DeterministicCashFlowEngine engine = new DeterministicCashFlowEngine();
        SyntheticDataService syntheticDataService = new SyntheticDataService(engine);
        FinancialProfile profile = syntheticDataService.getShubhamProfile();
        ForecastResult forecast = engine.calculateForecast(profile, 30);
        ScenarioSimulationService service = new ScenarioSimulationService(engine);

        Map<String, ScenarioSimulation> scenarios = service.simulateScenarios(profile, forecast).stream()
                .collect(Collectors.toMap(ScenarioSimulation::getId, Function.identity()));

        assertEquals(13500, scenarios.get("scenario-min-due").getCashCushionRestored());
        assertEquals(15000, scenarios.get("scenario-date-shift").getCashCushionRestored());
        assertEquals(800, scenarios.get("scenario-spend-cut").getCashCushionRestored());
    }
}
