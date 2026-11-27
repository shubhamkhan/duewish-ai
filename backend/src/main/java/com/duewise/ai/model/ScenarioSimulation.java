package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ScenarioSimulation {
    private String id;
    private String title;
    private String description;
    private ForecastResult forecast;
    private double cashCushionRestored;
    private Integer shortfallDelayedByDays;
    private boolean resolved;
    private String tradeoffAnalysis;

    public ScenarioSimulation() {}

    public ScenarioSimulation(String id, String title, String description, ForecastResult forecast, double cashCushionRestored, Integer shortfallDelayedByDays, boolean resolved, String tradeoffAnalysis) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.forecast = forecast;
        this.cashCushionRestored = cashCushionRestored;
        this.shortfallDelayedByDays = shortfallDelayedByDays;
        this.resolved = resolved;
        this.tradeoffAnalysis = tradeoffAnalysis;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public ForecastResult getForecast() { return forecast; }
    public void setForecast(ForecastResult forecast) { this.forecast = forecast; }

    public double getCashCushionRestored() { return cashCushionRestored; }
    public void setCashCushionRestored(double cashCushionRestored) { this.cashCushionRestored = cashCushionRestored; }

    public Integer getShortfallDelayedByDays() { return shortfallDelayedByDays; }
    public void setShortfallDelayedByDays(Integer shortfallDelayedByDays) { this.shortfallDelayedByDays = shortfallDelayedByDays; }

    public boolean isResolved() { return resolved; }
    public void setResolved(boolean resolved) { this.resolved = resolved; }

    public String getTradeoffAnalysis() { return tradeoffAnalysis; }
    public void setTradeoffAnalysis(String tradeoffAnalysis) { this.tradeoffAnalysis = tradeoffAnalysis; }
}
