package com.duewise.ai.service;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class EvaluationServiceTest {

    @Test
    void reportsResultsForLabeledForecastCasesWithoutClaimingUnmeasuredAccuracy() {
        DeterministicCashFlowEngine engine = new DeterministicCashFlowEngine();
        EvaluationService service = new EvaluationService(new SyntheticDataService(engine), engine);

        Map<String, Object> report = service.runEvaluationSuite();
        Map<?, ?> metrics = (Map<?, ?>) report.get("metrics");
        List<?> testCases = (List<?>) report.get("testCases");

        assertEquals(3, metrics.get("totalTests"));
        assertEquals(3, metrics.get("passedTests"));
        assertEquals(3, testCases.size());
        assertFalse(metrics.containsKey("extractionAccuracy"));
        assertFalse(metrics.containsKey("alertPrecision"));
    }
}
