package com.duewise.ai.service;

import com.duewise.ai.model.FinancialExtractionResult;
import com.duewise.ai.model.Obligation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FinancialExtractionServiceTest {

    @Mock
    private GeminiDocumentService geminiDocumentService;

    @Test
    void parsesExplicitTextValuesWhenGeminiIsNotConfigured() {
        FinancialExtractionService service = new FinancialExtractionService(
                geminiDocumentService, new AiConfigurationService("", "none", "gemini-3.5-flash"));
        String text = """
                HDFC credit card statement
                Total Amount Due: INR 15,000
                Minimum Amount Due: INR 1,500
                Payment Due Date: Day 4
                """;

        var response = service.extractObligations(text, "text/plain", null, null, null);

        assertTrue(response.isSuccess());
        assertEquals(1, response.getObligations().size());
        Obligation obligation = response.getObligations().get(0);
        assertEquals(15000.0, obligation.getAmount());
        assertEquals(1500.0, obligation.getMinimumDue());
        assertEquals(4, obligation.getDueDay());
    }

    @Test
    void parsesDownloadedLoanAndBnplSampleTextFilesInDemoMode() {
        FinancialExtractionService service = new FinancialExtractionService(
                geminiDocumentService, new AiConfigurationService("", "none", "gemini-3.5-flash"));
        String loanText = """
                BAJAJ FINSERV CONSUMER FINANCE
                Monthly EMI Amount: Rs. 12,000.00
                Auto-Debit / ECS Date: 10th of every month (Day 10)
                """;
        String bnplText = """
                SIMPL PAY LATER - BILL GENERATION
                Total Bill Due: Rs. 5,000.00
                Due Date: Day 7
                """;

        var loan = service.extractObligations(loanText, "text/plain", null, null, null)
                .getObligations().get(0);
        var bnpl = service.extractObligations(bnplText, "text/plain", null, null, null)
                .getObligations().get(0);

        assertEquals("loan_emi", loan.getCategory());
        assertEquals(12000.0, loan.getAmount());
        assertEquals(10, loan.getDueDay());
        assertEquals("bnpl", bnpl.getCategory());
        assertEquals(5000.0, bnpl.getAmount());
        assertEquals(7, bnpl.getDueDay());
    }

    @Test
    void rejectsInvalidGeminiFieldsAndUsesExplicitTextFallback() {
        FinancialExtractionService service = new FinancialExtractionService(
                geminiDocumentService,
                new AiConfigurationService("configured", "google-genai", "gemini-3.5-flash"));
        String text = """
                HDFC credit card statement
                Total Amount Due: INR 15,000
                Minimum Amount Due: INR 1,500
                Payment Due Date: Day 4
                """;
        when(geminiDocumentService.extract(text, "text/plain", null, null, null))
                .thenReturn(new FinancialExtractionResult(List.of(
                        new FinancialExtractionResult.ExtractedObligation(
                                "Card", "credit_card", 15000.0, 31, 1500.0, 42.0, true, null))));

        var response = service.extractObligations(text, "text/plain", null, null, null);

        assertTrue(response.isSuccess());
        assertEquals("Intelligent Parser (Spring AI fallback)", response.getExtractedBy());
        assertEquals(4, response.getObligations().get(0).getDueDay());
        verify(geminiDocumentService).extract(text, "text/plain", null, null, null);
    }

    @Test
    void replacesDuplicateGeminiObligationsWithTextFallback() {
        FinancialExtractionService service = new FinancialExtractionService(
                geminiDocumentService,
                new AiConfigurationService("configured", "google-genai", "gemini-3.5-flash"));
        String text = """
                HDFC credit card statement
                Total Amount Due: INR 15,000
                Minimum Amount Due: INR 1,500
                Payment Due Date: Day 4
                """;
        var duplicate = new FinancialExtractionResult.ExtractedObligation(
                "HDFC Card", "credit_card", 15000.0, 4, 1500.0, null, true, null);
        when(geminiDocumentService.extract(text, "text/plain", null, null, null))
                .thenReturn(new FinancialExtractionResult(List.of(duplicate, duplicate)));

        var response = service.extractObligations(text, "text/plain", null, null, null);

        assertEquals("Intelligent Parser (Spring AI fallback)", response.getExtractedBy());
        assertEquals(1, response.getObligations().size());
        assertEquals("text_extracted", response.getObligations().get(0).getSource());
    }
}
