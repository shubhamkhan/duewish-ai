package com.duewise.ai.controller;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import com.duewise.ai.model.*;
import com.duewise.ai.service.AiConfigurationService;
import com.duewise.ai.service.EvaluationService;
import com.duewise.ai.service.FirestoreService;
import com.duewise.ai.service.FinancialCopilotService;
import com.duewise.ai.service.FinancialExtractionService;
import com.duewise.ai.service.GeminiChatClientFactory;
import com.duewise.ai.service.ScenarioSimulationService;
import com.duewise.ai.service.SyntheticDataService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class CashFlowController {

    private final DeterministicCashFlowEngine engine;
    private final FinancialExtractionService financialExtractionService;
    private final FinancialCopilotService financialCopilotService;
    private final GeminiChatClientFactory geminiChatClientFactory;
    private final ScenarioSimulationService scenarioSimulationService;
    private final AiConfigurationService aiConfigurationService;
    private final SyntheticDataService syntheticDataService;
    private final FirestoreService firestoreService;
    private final EvaluationService evaluationService;

    public CashFlowController(DeterministicCashFlowEngine engine,
                              FinancialExtractionService financialExtractionService,
                              FinancialCopilotService financialCopilotService,
                              GeminiChatClientFactory geminiChatClientFactory,
                              ScenarioSimulationService scenarioSimulationService,
                              AiConfigurationService aiConfigurationService,
                              SyntheticDataService syntheticDataService,
                              FirestoreService firestoreService,
                              EvaluationService evaluationService) {
        this.engine = engine;
        this.financialExtractionService = financialExtractionService;
        this.financialCopilotService = financialCopilotService;
        this.geminiChatClientFactory = geminiChatClientFactory;
        this.scenarioSimulationService = scenarioSimulationService;
        this.aiConfigurationService = aiConfigurationService;
        this.syntheticDataService = syntheticDataService;
        this.firestoreService = firestoreService;
        this.evaluationService = evaluationService;
    }

    /**
     * Google Cloud Run Health Check
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "ok",
                "service", "duewise-ai-spring-boot",
                "javaVersion", System.getProperty("java.version"),
                "timestamp", new Date().toString()
        ));
    }

    /**
     * Endpoint 1: POST /api/documents/extract
     * Extract structured financial obligations using Google Gemini (Gemini 2.5 Flash)
     */
    @PostMapping(value = "/api/documents/extract", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> extractDocumentJson(
            @RequestHeader(value = "x-gemini-api-key", required = false) String requestApiKey,
            @RequestHeader(value = "x-gemini-model", required = false) String requestModel,
            @RequestBody(required = false) Map<String, String> jsonBody
    ) {
        return extractDocument(
                requestApiKey,
                requestModel,
                null,
                jsonBody != null ? jsonBody.get("rawText") : null,
                jsonBody != null ? jsonBody.get("sampleDocId") : null
        );
    }

    @PostMapping(value = "/api/documents/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> extractDocumentUpload(
            @RequestHeader(value = "x-gemini-api-key", required = false) String requestApiKey,
            @RequestHeader(value = "x-gemini-model", required = false) String requestModel,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "rawText", required = false) String rawText,
            @RequestParam(value = "sampleDocId", required = false) String sampleDocId
    ) {
        return extractDocument(requestApiKey, requestModel, file, rawText, sampleDocId);
    }

    private ResponseEntity<?> extractDocument(
            String requestApiKey,
            String requestModel,
            MultipartFile file,
            String rawText,
            String sampleDocId
    ) {
        try {
            String textToProcess = rawText != null ? rawText : "";
            String mimeType = "text/plain";
            byte[] documentData = null;

            if (sampleDocId != null && !sampleDocId.trim().isEmpty()) {
                List<Map<String, Object>> sampleDocs = syntheticDataService.getSampleDocuments();
                for (Map<String, Object> d : sampleDocs) {
                    if (sampleDocId.equals(d.get("id"))) {
                        textToProcess = (String) d.get("rawText");
                        break;
                    }
                }
            } else if (file != null && !file.isEmpty()) {
                mimeType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";
                if (mimeType.startsWith("text/") || mimeType.contains("json")) {
                    textToProcess = new String(file.getBytes(), StandardCharsets.UTF_8);
                } else {
                    documentData = file.getBytes();
                }
            }

            if (textToProcess.isEmpty() && documentData == null) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "error", "No document text or file provided."));
            }

            DocumentExtractResponse response = financialExtractionService.extractObligations(
                    textToProcess, mimeType, documentData, requestApiKey, requestModel);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    /**
     * Endpoint 2: POST /api/financial-profile
     * Save confirmed financial details into Firestore / Profile Store
     */
    @PostMapping("/api/financial-profile")
    public ResponseEntity<Map<String, Object>> saveFinancialProfile(@RequestBody FinancialProfile profile) {
        String profileId = firestoreService.saveProfile(profile);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "profileId", profileId,
                "profile", profile
        ));
    }

    /**
     * Endpoint 3: POST /api/forecast
     * Generate 30-day deterministic forecast
     */
    @PostMapping("/api/forecast")
    public ResponseEntity<Map<String, Object>> generateForecast(@RequestBody Map<String, Object> body) {
        FinancialProfile profile;
        if (body.containsKey("profile")) {
            profile = new com.fasterxml.jackson.databind.ObjectMapper().convertValue(body.get("profile"), FinancialProfile.class);
        } else {
            profile = new com.fasterxml.jackson.databind.ObjectMapper().convertValue(body, FinancialProfile.class);
        }

        if (profile == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Financial profile is required."));
        }

        ForecastResult forecast = engine.calculateForecast(profile, 30);
        String forecastId = firestoreService.saveForecast(forecast);
        forecast.setId(forecastId);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "forecastId", forecastId,
                "forecast", forecast
        ));
    }

    /**
     * Endpoint 4: GET /api/forecast/{id}
     * Retrieve stored forecast
     */
    @GetMapping("/api/forecast/{id}")
    public ResponseEntity<?> getForecastById(@PathVariable("id") String id) {
        ForecastResult forecast = firestoreService.getForecast(id);
        if (forecast == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "error", "Forecast not found for id: " + id));
        }
        return ResponseEntity.ok(Map.of("success", true, "forecast", forecast));
    }

    /**
     * Endpoint 5: POST /api/scenarios/simulate
     * Compare alternative preventive scenarios
     */
    @PostMapping("/api/scenarios/simulate")
    public ResponseEntity<Map<String, Object>> simulateScenarios(
            @RequestBody Map<String, Object> body
    ) {
        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        FinancialProfile profile = mapper.convertValue(body.get("profile"), FinancialProfile.class);
        ForecastResult forecast = mapper.convertValue(body.get("forecast"), ForecastResult.class);

        if (profile == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Profile is required."));
        }
        if (forecast == null) {
            forecast = engine.calculateForecast(profile, 30);
        }

        List<ScenarioSimulation> scenarios = scenarioSimulationService.simulateScenarios(profile, forecast);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "scenarios", scenarios
        ));
    }

    /**
     * Endpoint 6: GET /api/bank/risk-alerts
     * View synthetic portfolio borrower alerts
     */
    @GetMapping("/api/bank/risk-alerts")
    public ResponseEntity<Map<String, Object>> getBankRiskAlerts() {
        List<RiskAlert> alerts = syntheticDataService.getSyntheticPortfolioAlerts();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "alerts", alerts
        ));
    }

    /**
     * Additional AI Copilot Risk Explanation Endpoint: POST /api/ai/explain
     */
    @PostMapping("/api/ai/explain")
    public ResponseEntity<Map<String, Object>> explainRisk(
            @RequestHeader(value = "x-gemini-api-key", required = false) String requestApiKey,
            @RequestHeader(value = "x-gemini-model", required = false) String requestModel,
            @RequestBody Map<String, Object> body
    ) {
        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        FinancialProfile profile = mapper.convertValue(body.get("profile"), FinancialProfile.class);
        ForecastResult forecast = mapper.convertValue(body.get("forecast"), ForecastResult.class);

        if (profile == null || forecast == null) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "Profile and forecast are required."));
        }

        AICopilotExplanation explanation = financialCopilotService.explainRisk(
                profile, forecast, requestApiKey, requestModel);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "explanation", explanation
        ));
    }

    @GetMapping("/api/ai/status")
    public ResponseEntity<Map<String, Object>> getAiStatus(
            @RequestHeader(value = "x-gemini-api-key", required = false) String requestApiKey,
            @RequestHeader(value = "x-gemini-model", required = false) String requestModel
    ) {
        boolean hasRequestKey = requestApiKey != null && !requestApiKey.isBlank();
        boolean backendApiKeyPresent = aiConfigurationService.isServerApiKeyPresent();
        boolean configured = aiConfigurationService.isGeminiConfigured(requestApiKey, requestModel);
        String model = hasRequestKey
                ? requestModel == null || requestModel.isBlank() ? "gemini-3.5-flash" : requestModel
                : backendApiKeyPresent
                    ? aiConfigurationService.getConfiguredGeminiModel()
                    : "gemini-3.5-flash";

        if (!configured) {
            String error = hasRequestKey || backendApiKeyPresent
                    ? "The configured Gemini model is not supported."
                    : null;
            return ResponseEntity.ok(createAiStatusResponse(
                    false, backendApiKeyPresent, "demo", model, error));
        }
        try {
            geminiChatClientFactory.validateConnection(requestApiKey, requestModel);
            String source = hasRequestKey
                    ? "session"
                    : backendApiKeyPresent ? "backend" : "demo";
            return ResponseEntity.ok(createAiStatusResponse(
                    true, backendApiKeyPresent, source, model, null));
        } catch (RuntimeException exception) {
            return ResponseEntity.ok(createAiStatusResponse(
                    false,
                    backendApiKeyPresent,
                    "demo",
                    model,
                    describeGeminiConnectionFailure(exception)
            ));
        }
    }

    private Map<String, Object> createAiStatusResponse(
            boolean configured,
            boolean backendApiKeyPresent,
            String source,
            String model,
            String error
    ) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("geminiConfigured", configured);
        response.put("backendApiKeyPresent", backendApiKeyPresent);
        response.put("source", source);
        response.put("model", model);
        if (error != null) {
            response.put("error", error);
        }
        return response;
    }

    private String describeGeminiConnectionFailure(RuntimeException exception) {
        String message = getGeminiFailureText(exception);
        if (message.contains("api key not valid")
                || message.contains("invalid api key")
                || message.contains("api_key_invalid")
                || message.contains("unauthenticated")
                || message.contains("401")) {
            return "Google rejected the API key. Check that it was copied correctly; remove surrounding quotes if it is quoted in .env.";
        }
        if (message.contains("permission denied")
                || message.contains("forbidden")
                || message.contains("403")
                || message.contains("service_disabled")) {
            return "Gemini denied access. Check that the Generative Language API is enabled and that the key's project or API restrictions allow it.";
        }
        if (message.contains("not found")
                || message.contains("404")
                || (message.contains("model")
                    && (message.contains("not supported") || message.contains("invalid")))) {
            return "The selected Gemini model was not found or is unavailable to this API key.";
        }
        if (message.contains("quota")
                || message.contains("resource_exhausted")
                || message.contains("429")) {
            return "Gemini rejected the request because the project quota or rate limit was reached.";
        }
        if (message.contains("connect")
                || message.contains("timeout")
                || message.contains("unknown host")) {
            return "The backend could not reach Gemini. Check the backend's network connection and try again.";
        }
        return "Gemini connection failed (" + exception.getClass().getSimpleName()
                + "). Check the API key, API access, model availability, and backend logs.";
    }

    private String getGeminiFailureText(Throwable exception) {
        StringBuilder message = new StringBuilder();
        Throwable cause = exception;
        int depth = 0;
        while (cause != null && depth++ < 5) {
            if (cause.getMessage() != null) {
                message.append(' ').append(cause.getMessage());
            }
            cause = cause.getCause();
        }
        return message.toString().toLowerCase(Locale.ROOT);
    }

    /**
     * Synthetic Sample Profile (Shubham Case Study)
     */
    @GetMapping("/api/synthetic/sample-profile")
    public ResponseEntity<Map<String, Object>> getSampleProfile() {
        return ResponseEntity.ok(Map.of(
                "success", true,
                "profile", syntheticDataService.getShubhamProfile()
        ));
    }

    /**
     * Sample Documents for 1-click test extraction
     */
    @GetMapping("/api/synthetic/sample-documents")
    public ResponseEntity<Map<String, Object>> getSampleDocuments() {
        return ResponseEntity.ok(Map.of(
                "success", true,
                "documents", syntheticDataService.getSampleDocuments()
        ));
    }

    /**
     * Ground-Truth Evaluation Metrics
     */
    @GetMapping("/api/evaluation/metrics")
    public ResponseEntity<Map<String, Object>> getEvaluationMetrics() {
        Map<String, Object> report = evaluationService.runEvaluationSuite();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "report", report
        ));
    }
}
