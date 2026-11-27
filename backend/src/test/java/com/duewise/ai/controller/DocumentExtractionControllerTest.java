package com.duewise.ai.controller;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import com.duewise.ai.model.DocumentExtractResponse;
import com.duewise.ai.service.AiConfigurationService;
import com.duewise.ai.service.EvaluationService;
import com.duewise.ai.service.FinancialCopilotService;
import com.duewise.ai.service.FinancialExtractionService;
import com.duewise.ai.service.GeminiChatClientFactory;
import com.duewise.ai.service.FirestoreService;
import com.duewise.ai.service.ScenarioSimulationService;
import com.duewise.ai.service.SyntheticDataService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class DocumentExtractionControllerTest {

    @Mock
    private FinancialExtractionService financialExtractionService;
    @Mock
    private FinancialCopilotService financialCopilotService;
    @Mock
    private GeminiChatClientFactory geminiChatClientFactory;
    @Mock
    private ScenarioSimulationService scenarioSimulationService;
    @Mock
    private AiConfigurationService aiConfigurationService;
    @Mock
    private SyntheticDataService syntheticDataService;
    @Mock
    private FirestoreService firestoreService;
    @Mock
    private EvaluationService evaluationService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        CashFlowController controller = new CashFlowController(
                new DeterministicCashFlowEngine(),
                financialExtractionService,
                financialCopilotService,
                geminiChatClientFactory,
                scenarioSimulationService,
                aiConfigurationService,
                syntheticDataService,
                firestoreService,
                evaluationService
        );
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void acceptsUploadedTextFilesAsMultipart() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "loan-demo.txt",
                MediaType.TEXT_PLAIN_VALUE,
                "Loan statement".getBytes(StandardCharsets.UTF_8)
        );
        when(financialExtractionService.extractObligations(
                "Loan statement", "text/plain", null, null, null))
                .thenReturn(new DocumentExtractResponse(true, List.of(), "demo"));

        mockMvc.perform(multipart("/api/documents/extract").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(financialExtractionService).extractObligations(
                "Loan statement", "text/plain", null, null, null);
    }

    @Test
    void continuesToAcceptJsonTextExtractionRequests() throws Exception {
        when(financialExtractionService.extractObligations(
                "Loan statement", "text/plain", null, null, null))
                .thenReturn(new DocumentExtractResponse(true, List.of(), "demo"));

        mockMvc.perform(post("/api/documents/extract")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"rawText\":\"Loan statement\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(financialExtractionService).extractObligations(
                "Loan statement", "text/plain", null, null, null);
    }

    @Test
    void aiStatusValidatesUiCredentialsAndReturnsActiveSession() throws Exception {
        when(aiConfigurationService.isGeminiConfigured("session-key", "gemini-3.5-flash"))
                .thenReturn(true);

        mockMvc.perform(get("/api/ai/status")
                        .header("x-gemini-api-key", "session-key")
                        .header("x-gemini-model", "gemini-3.5-flash"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.geminiConfigured").value(true))
                .andExpect(jsonPath("$.source").value("session"));

        verify(geminiChatClientFactory).validateConnection("session-key", "gemini-3.5-flash");
    }

    @Test
    void aiStatusReportsDemoWhenGeminiCredentialValidationFails() throws Exception {
        when(aiConfigurationService.isGeminiConfigured("invalid-key", "gemini-3.5-flash"))
                .thenReturn(true);
        doThrow(new IllegalStateException("API key not valid: invalid-key"))
                .when(geminiChatClientFactory).validateConnection("invalid-key", "gemini-3.5-flash");

        mockMvc.perform(get("/api/ai/status")
                        .header("x-gemini-api-key", "invalid-key")
                        .header("x-gemini-model", "gemini-3.5-flash"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.geminiConfigured").value(false))
                .andExpect(jsonPath("$.source").value("demo"))
                .andExpect(jsonPath("$.error").value(
                        "Google rejected the API key. Check that it was copied correctly; remove surrounding quotes if it is quoted in .env."));
    }

    @Test
    void aiStatusValidatesBackendCredentialsBeforeReportingBackendActive() throws Exception {
        when(aiConfigurationService.isServerApiKeyPresent()).thenReturn(true);
        when(aiConfigurationService.isGeminiConfigured(null, null)).thenReturn(true);

        mockMvc.perform(get("/api/ai/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.geminiConfigured").value(true))
                .andExpect(jsonPath("$.backendApiKeyPresent").value(true))
                .andExpect(jsonPath("$.source").value("backend"));

        verify(geminiChatClientFactory).validateConnection(null, null);
    }
}
