package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ForecastResult {
    private String id;
    private int horizonDays;
    private List<DailyBalancePoint> dailyTimeline = new ArrayList<>();
    private boolean hasShortfall;
    private Integer firstShortfallDay;
    private String firstShortfallDateLabel;
    private Integer daysRemaining;
    private double maxCashDeficit;
    private List<Obligation> breachedObligations = new ArrayList<>();
    private String riskLevel; // 'LOW', 'MODERATE', 'CRITICAL'
    private double totalInflow;
    private double totalOutflow;
    private double netCashFlow;
    private String summary;

    public ForecastResult() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public int getHorizonDays() { return horizonDays; }
    public void setHorizonDays(int horizonDays) { this.horizonDays = horizonDays; }

    public List<DailyBalancePoint> getDailyTimeline() { return dailyTimeline; }
    public void setDailyTimeline(List<DailyBalancePoint> dailyTimeline) { this.dailyTimeline = dailyTimeline; }

    public boolean isHasShortfall() { return hasShortfall; }
    public void setHasShortfall(boolean hasShortfall) { this.hasShortfall = hasShortfall; }

    public Integer getFirstShortfallDay() { return firstShortfallDay; }
    public void setFirstShortfallDay(Integer firstShortfallDay) { this.firstShortfallDay = firstShortfallDay; }

    public String getFirstShortfallDateLabel() { return firstShortfallDateLabel; }
    public void setFirstShortfallDateLabel(String firstShortfallDateLabel) { this.firstShortfallDateLabel = firstShortfallDateLabel; }

    public Integer getDaysRemaining() { return daysRemaining; }
    public void setDaysRemaining(Integer daysRemaining) { this.daysRemaining = daysRemaining; }

    public double getMaxCashDeficit() { return maxCashDeficit; }
    public void setMaxCashDeficit(double maxCashDeficit) { this.maxCashDeficit = maxCashDeficit; }

    public List<Obligation> getBreachedObligations() { return breachedObligations; }
    public void setBreachedObligations(List<Obligation> breachedObligations) { this.breachedObligations = breachedObligations; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public double getTotalInflow() { return totalInflow; }
    public void setTotalInflow(double totalInflow) { this.totalInflow = totalInflow; }

    public double getTotalOutflow() { return totalOutflow; }
    public void setTotalOutflow(double totalOutflow) { this.totalOutflow = totalOutflow; }

    public double getNetCashFlow() { return netCashFlow; }
    public void setNetCashFlow(double netCashFlow) { this.netCashFlow = netCashFlow; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
}
