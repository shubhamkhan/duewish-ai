package com.duewise.ai.service;

import com.duewise.ai.model.FinancialProfile;
import com.duewise.ai.model.ForecastResult;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory demo storage for borrower profiles and forecasts. Data is lost when the
 * application stops; this service does not connect to Google Cloud Firestore.
 */
@Service
public class FirestoreService {

    private final Map<String, FinancialProfile> profileStore = new ConcurrentHashMap<>();
    private final Map<String, ForecastResult> forecastStore = new ConcurrentHashMap<>();

    public String saveProfile(FinancialProfile profile) {
        String id = profile.getId();
        if (id == null || id.trim().isEmpty()) {
            id = "fp-" + UUID.randomUUID().toString().substring(0, 8);
            profile.setId(id);
        }
        profileStore.put(id, profile);
        return id;
    }

    public FinancialProfile getProfile(String id) {
        return profileStore.get(id);
    }

    public String saveForecast(ForecastResult forecast) {
        String id = forecast.getId();
        if (id == null || id.trim().isEmpty()) {
            id = "fc-" + UUID.randomUUID().toString().substring(0, 8);
            forecast.setId(id);
        }
        forecastStore.put(id, forecast);
        return id;
    }

    public ForecastResult getForecast(String id) {
        return forecastStore.get(id);
    }
}
