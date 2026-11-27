package com.duewise.ai.service;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;

class GeminiChatClientFactoryTest {

    @Test
    void createsAnEphemeralClientForAValidatedSessionKeyWithoutCallingGemini() {
        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient.Builder> builderProvider = mock(ObjectProvider.class);
        GeminiChatClientFactory factory = new GeminiChatClientFactory(
                builderProvider, new AiConfigurationService("", "none", "gemini-3.5-flash"));

        ChatClient client = factory.withChatClient(
                "test-key-not-sent-to-google", "gemini-3.5-flash", value -> value);

        assertNotNull(client);
    }

    @Test
    void createsAnEphemeralClientFromBackendKeyWhenSpringAiAutoconfigurationIsDisabled() {
        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient.Builder> builderProvider = mock(ObjectProvider.class);
        GeminiChatClientFactory factory = new GeminiChatClientFactory(
                builderProvider, new AiConfigurationService("server-key", "none", "gemini-3.5-flash"));

        ChatClient client = factory.withChatClient(null, null, value -> value);

        assertNotNull(client);
    }

    @Test
    void rejectsUnsupportedSessionModelsBeforeCreatingAClient() {
        @SuppressWarnings("unchecked")
        ObjectProvider<ChatClient.Builder> builderProvider = mock(ObjectProvider.class);
        GeminiChatClientFactory factory = new GeminiChatClientFactory(
                builderProvider, new AiConfigurationService("", "none", "gemini-3.5-flash"));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> factory.withChatClient("test-key", "unsupported-model", value -> true));

        assertTrue(exception.getMessage().contains("Unsupported Gemini model"));
    }
}
