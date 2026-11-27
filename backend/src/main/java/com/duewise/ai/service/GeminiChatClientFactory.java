package com.duewise.ai.service;

import com.google.genai.Client;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.google.genai.GoogleGenAiChatModel;
import org.springframework.ai.google.genai.GoogleGenAiChatOptions;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

import java.util.function.Function;

@Service
public class GeminiChatClientFactory {

    private final ObjectProvider<ChatClient.Builder> configuredChatClientBuilder;
    private final AiConfigurationService aiConfigurationService;

    public GeminiChatClientFactory(
            ObjectProvider<ChatClient.Builder> configuredChatClientBuilder,
            AiConfigurationService aiConfigurationService
    ) {
        this.configuredChatClientBuilder = configuredChatClientBuilder;
        this.aiConfigurationService = aiConfigurationService;
    }

    public <T> T withChatClient(String requestApiKey, String requestModel, Function<ChatClient, T> action) {
        boolean hasRequestKey = requestApiKey != null && !requestApiKey.isBlank();
        if (!hasRequestKey && aiConfigurationService.isSpringAiClientConfigured()) {
            ChatClient.Builder builder = configuredChatClientBuilder.getIfAvailable();
            if (builder != null) {
                return action.apply(builder.build());
            }
        }

        String apiKey = hasRequestKey ? requestApiKey : aiConfigurationService.getConfiguredApiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("A Gemini API key is required to enable live AI.");
        }
        String model = hasRequestKey
                ? requestModel == null || requestModel.isBlank() ? "gemini-3.5-flash" : requestModel.trim()
                : aiConfigurationService.getConfiguredGeminiModel();
        if (!AiConfigurationService.isSupportedModel(model)) {
            throw new IllegalArgumentException("Unsupported Gemini model.");
        }

        try (Client client = Client.builder().apiKey(apiKey.trim()).build()) {
            GoogleGenAiChatModel chatModel = GoogleGenAiChatModel.builder()
                    .genAiClient(client)
                    .options(GoogleGenAiChatOptions.builder()
                            .model(model)
                            .temperature(0.1)
                            .build())
                    .build();
            return action.apply(ChatClient.create(chatModel));
        }
    }

    public void validateConnection(String requestApiKey, String requestModel) {
        if (!aiConfigurationService.isGeminiConfigured(requestApiKey, requestModel)) {
            throw new IllegalStateException("A valid Gemini API key and supported model are required.");
        }

        String response = withChatClient(requestApiKey, requestModel, chatClient -> chatClient.prompt()
                .user("Reply with exactly: OK")
                .call()
                .content());
        if (response == null || response.isBlank()) {
            throw new IllegalStateException("Gemini returned an empty validation response.");
        }
    }
}
