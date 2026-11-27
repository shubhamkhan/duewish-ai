package com.duewise.ai.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AiConfigurationServiceTest {

    @Test
    void backendConfigurationAndRequestKeysRequireSupportedModels() {
        AiConfigurationService configured = new AiConfigurationService(
                "server-key", "google-genai", "gemini-3.5-flash");
        AiConfigurationService demo = new AiConfigurationService(
                "", "none", "gemini-3.5-flash");

        assertTrue(configured.isGeminiConfigured());
        assertFalse(configured.isGeminiConfigured("session-key", "unsupported-model"));
        assertTrue(configured.isGeminiConfigured("session-key", "gemini-3.5-flash"));
        assertTrue(demo.isGeminiConfigured("session-key", "gemini-3.5-flash"));
        assertFalse(demo.isGeminiConfigured("", "gemini-3.5-flash"));
        assertFalse(demo.isGeminiConfigured("session-key", "unsupported-model"));
    }

    @Test
    void backendKeyIsUsableWithoutSpringAiAutoconfiguration() {
        AiConfigurationService backendKeyOnly = new AiConfigurationService(
                "server-key", "none", "gemini-3.5-flash");

        assertTrue(backendKeyOnly.isServerConfigured());
        assertFalse(backendKeyOnly.isSpringAiClientConfigured());
    }

    @Test
    void trimsQuotesAroundDotenvValues() {
        AiConfigurationService quoted = new AiConfigurationService(
                "\"server-key\"", "\"none\"", "\"gemini-3.5-flash\"");

        assertTrue(quoted.isServerConfigured());
        assertTrue(quoted.isGeminiConfigured());
        assertEquals("server-key", quoted.getConfiguredApiKey());
        assertFalse(quoted.isSpringAiClientConfigured());
    }
}
