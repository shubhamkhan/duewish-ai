package com.duewise.ai.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class AiConfigurationService {

    private final String apiKey;
    private final String chatModel;
    private final String configuredGeminiModel;
    private final boolean containsQuotedConfigValue;

    public AiConfigurationService(
            @Value("${spring.ai.google.genai.api-key:}") String apiKey,
            @Value("${spring.ai.model.chat:none}") String chatModel,
            @Value("${spring.ai.google.genai.chat.model:gemini-3.5-flash}") String configuredGeminiModel
    ) {
        this.containsQuotedConfigValue = isWrappedInQuotes(apiKey)
                || isWrappedInQuotes(chatModel)
                || isWrappedInQuotes(configuredGeminiModel);
        this.apiKey = normalizeConfigValue(apiKey);
        this.chatModel = normalizeConfigValue(chatModel);
        this.configuredGeminiModel = normalizeConfigValue(configuredGeminiModel);
    }

    public boolean isGeminiConfigured() {
        return isServerConfigured();
    }

    public boolean isGeminiConfigured(String requestApiKey, String requestModel) {
        if (hasKey(requestApiKey)) {
            return isSupportedModel(resolveRequestModel(requestModel));
        }
        return isServerConfigured();
    }

    public boolean isServerConfigured() {
        return hasKey(apiKey) && isSupportedModel(configuredGeminiModel);
    }

    public boolean isSpringAiClientConfigured() {
        return isServerConfigured()
                && "google-genai".equals(chatModel)
                && !containsQuotedConfigValue;
    }

    public boolean isServerApiKeyPresent() {
        return hasKey(apiKey);
    }

    public String getConfiguredApiKey() {
        return apiKey;
    }

    public String getConfiguredGeminiModel() {
        return configuredGeminiModel;
    }

    public static boolean isSupportedModel(String model) {
        return "gemini-3.5-flash".equals(model) || "gemini-3.5-flash".equals(model);
    }

    private String resolveRequestModel(String requestModel) {
        return requestModel == null || requestModel.isBlank() ? "gemini-3.5-flash" : requestModel.trim();
    }

    private boolean hasKey(String value) {
        return value != null && !value.isBlank();
    }

    private String normalizeConfigValue(String value) {
        if (value == null) {
            return "";
        }

        String normalized = value.trim();
        if (normalized.length() >= 2) {
            char first = normalized.charAt(0);
            char last = normalized.charAt(normalized.length() - 1);
            if ((first == '"' && last == '"') || (first == '\'' && last == '\'')) {
                normalized = normalized.substring(1, normalized.length() - 1).trim();
            }
        }
        return normalized;
    }

    private boolean isWrappedInQuotes(String value) {
        if (value == null) {
            return false;
        }
        String normalized = value.trim();
        if (normalized.length() < 2) {
            return false;
        }
        char first = normalized.charAt(0);
        char last = normalized.charAt(normalized.length() - 1);
        return (first == '"' && last == '"') || (first == '\'' && last == '\'');
    }
}
