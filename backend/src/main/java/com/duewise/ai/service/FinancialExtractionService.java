package com.duewise.ai.service;

import com.duewise.ai.model.DocumentExtractResponse;
import com.duewise.ai.model.FinancialExtractionResult;
import com.duewise.ai.model.Obligation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class FinancialExtractionService {

    private static final Logger log = LoggerFactory.getLogger(FinancialExtractionService.class);
    private static final Set<String> CATEGORIES = Set.of(
            "credit_card", "loan_emi", "bnpl", "rent", "utility", "essential", "other");

    private final GeminiDocumentService geminiDocumentService;
    private final AiConfigurationService aiConfigurationService;

    public FinancialExtractionService(
            GeminiDocumentService geminiDocumentService,
            AiConfigurationService aiConfigurationService
    ) {
        this.geminiDocumentService = geminiDocumentService;
        this.aiConfigurationService = aiConfigurationService;
    }

    public DocumentExtractResponse extractObligations(
            String content,
            String mimeType,
            byte[] documentData,
            String requestApiKey,
            String requestModel
    ) {
        boolean geminiConfigured = aiConfigurationService.isGeminiConfigured(requestApiKey, requestModel);
        if (geminiConfigured) {
            try {
                List<Obligation> obligations = convertAndValidate(
                        geminiDocumentService.extract(content, mimeType, documentData, requestApiKey, requestModel));
                return new DocumentExtractResponse(true, obligations, "Spring AI Google GenAI");
            } catch (RuntimeException exception) {
                log.warn("Spring AI document extraction failed; using text fallback: {}", exception.getMessage());
            }
        }

        if (content == null || content.isBlank()) {
            String message = geminiConfigured
                    ? "Gemini extraction failed for this document. Verify the API key and model, then try again."
                    : "Gemini is not configured, and this document type cannot be read by the text fallback.";
            return DocumentExtractResponse.fail(message);
        }

        List<Obligation> fallback = fallbackExtractFromText(content);
        String extractedBy = geminiConfigured
                ? "Intelligent Parser (Spring AI fallback)"
                : "Intelligent Parser (configure GEMINI_API_KEY for Gemini)";
        return new DocumentExtractResponse(true, fallback, extractedBy);
    }

    private List<Obligation> convertAndValidate(FinancialExtractionResult result) {
        if (result == null || result.obligations() == null) {
            throw new IllegalArgumentException("Gemini returned no structured obligations.");
        }

        List<Obligation> obligations = new ArrayList<>();
        Set<String> seenObligations = new HashSet<>();
        for (FinancialExtractionResult.ExtractedObligation item : result.obligations()) {
            if (item == null
                    || item.name() == null || item.name().isBlank()
                    || item.category() == null || !CATEGORIES.contains(item.category().toLowerCase(Locale.ROOT))
                    || item.amount() == null || !Double.isFinite(item.amount()) || item.amount() <= 0
                    || item.dueDay() == null || item.dueDay() < 1 || item.dueDay() > 30
                    || (item.minimumDue() != null
                        && (!Double.isFinite(item.minimumDue())
                            || item.minimumDue() < 0
                            || item.minimumDue() > item.amount()))
                    || (item.interestRate() != null
                        && (!Double.isFinite(item.interestRate()) || item.interestRate() < 0))) {
                throw new IllegalArgumentException("Gemini returned an obligation with invalid financial fields.");
            }

            String duplicateKey = String.join("|",
                    item.name().trim().toLowerCase(Locale.ROOT),
                    item.category().toLowerCase(Locale.ROOT),
                    item.amount().toString(),
                    item.dueDay().toString());
            if (!seenObligations.add(duplicateKey)) {
                throw new IllegalArgumentException("Gemini returned a duplicate obligation.");
            }

            obligations.add(new Obligation(
                    "ext-" + UUID.randomUUID(),
                    item.name().trim(),
                    item.category().toLowerCase(Locale.ROOT),
                    item.amount(),
                    item.dueDay(),
                    item.minimumDue(),
                    item.flexible(),
                    item.interestRate(),
                    "gemini_extracted",
                    item.notes()
            ));
        }
        return obligations;
    }

    private List<Obligation> fallbackExtractFromText(String text) {
        String lower = text.toLowerCase(Locale.ROOT);
        String name = null;
        String category = "other";

        if (lower.contains("bajaj") || lower.contains("loan") || lower.contains("emi")) {
            name = lower.contains("bajaj") ? "Bajaj Personal Loan EMI" : "Loan EMI";
            category = "loan_emi";
        } else if (lower.contains("simpl") || lower.contains("bnpl") || lower.contains("pay later")) {
            name = lower.contains("simpl") ? "Simpl BNPL Bill" : "BNPL obligation";
            category = "bnpl";
        } else if (lower.contains("hdfc") || lower.contains("credit card")) {
            name = lower.contains("hdfc") ? "HDFC Millennia Credit Card" : "Credit card obligation";
            category = "credit_card";
        }

        Double amount = findAmount(text,
                "(?:total amount due|bill due|emi amount|amount due)\\s*:?\\s*(?:rs\\.?|inr|₹)?\\s*([\\d,]+(?:\\.\\d{2})?)");
        Double minimumDue = findAmount(text,
                "(?:minimum amount due|minimum due)\\s*:?\\s*(?:rs\\.?|inr|₹)?\\s*([\\d,]+(?:\\.\\d{2})?)");
        Integer dueDay = findDueDay(text);

        if (amount == null || dueDay == null) {
            return List.of();
        }
        if (minimumDue != null && minimumDue > amount) {
            log.warn("Text extraction found a minimum due greater than the total amount; returning no obligation.");
            return List.of();
        }
        if (name == null) {
            name = "Financial obligation";
        }

        return List.of(new Obligation(
                "ext-" + UUID.randomUUID(),
                name,
                category,
                amount,
                dueDay,
                minimumDue,
                null,
                null,
                "text_extracted",
                "Parsed from document text; confirm all values before use."
        ));
    }

    private Double findAmount(String text, String regex) {
        Matcher matcher = Pattern.compile(regex, Pattern.CASE_INSENSITIVE).matcher(text);
        if (!matcher.find()) {
            return null;
        }
        return Double.parseDouble(matcher.group(1).replace(",", ""));
    }

    private Integer findDueDay(String text) {
        Matcher matcher = Pattern.compile(
                "(?:payment due date|due date|debit date|ecs date)\\s*:?\\s*(?:day\\s*)?(\\d{1,2})",
                Pattern.CASE_INSENSITIVE).matcher(text);
        if (!matcher.find()) {
            return null;
        }
        int day = Integer.parseInt(matcher.group(1));
        return day >= 1 && day <= 30 ? day : null;
    }
}
