package com.duewise.ai.service;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import com.duewise.ai.model.ForecastResult;
import com.duewise.ai.model.FinancialProfile;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class EvaluationService {

    private final SyntheticDataService syntheticDataService;
    private final DeterministicCashFlowEngine engine;

    public EvaluationService(SyntheticDataService syntheticDataService, DeterministicCashFlowEngine engine) {
        this.syntheticDataService = syntheticDataService;
        this.engine = engine;
    }

    public Map<String, Object> runEvaluationSuite() {
        long start = System.nanoTime();
        List<Map<String, Object>> testCases = new ArrayList<>();
        List<EvaluationCase> cases = List.of(
                new EvaluationCase("Shubham: Day 4 shortfall", syntheticDataService.getShubhamProfile(), 4, 13500),
                new EvaluationCase("No shortfall: balance ends at buffer", new FinancialProfile(
                        20000, 5000, 500, List.of(), List.of()), null, 0),
                new EvaluationCase("Early shortfall: Day 1", new FinancialProfile(
                        2000, 1500, 600, List.of(), List.of()), 1, 17500)
        );
        int passedTests = 0;

        for (EvaluationCase evaluationCase : cases) {
            ForecastResult forecast = engine.calculateForecast(evaluationCase.profile(), 30);
            boolean match = Objects.equals(forecast.getFirstShortfallDay(), evaluationCase.expectedShortfallDay()) &&
                    forecast.getMaxCashDeficit() == evaluationCase.expectedDeficit();
            if (match) {
                passedTests++;
            }

            Map<String, Object> tc = new HashMap<>();
            tc.put("name", evaluationCase.name());
            tc.put("expectedShortfallDay", evaluationCase.expectedShortfallDay());
            tc.put("actualShortfallDay", forecast.getFirstShortfallDay());
            tc.put("expectedDeficit", evaluationCase.expectedDeficit());
            tc.put("actualDeficit", forecast.getMaxCashDeficit());
            tc.put("status", match ? "PASS" : "FAIL");
            testCases.add(tc);
        }

        long evaluationDurationMs = (System.nanoTime() - start) / 1_000_000;

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalTests", testCases.size());
        metrics.put("passedTests", passedTests);
        metrics.put("evaluationDurationMs", evaluationDurationMs);

        Map<String, Object> report = new HashMap<>();
        report.put("timestamp", Instant.now().toString());
        report.put("metrics", metrics);
        report.put("testCases", testCases);

        return report;
    }

    private record EvaluationCase(String name, FinancialProfile profile, Integer expectedShortfallDay,
                                  double expectedDeficit) {}
}
