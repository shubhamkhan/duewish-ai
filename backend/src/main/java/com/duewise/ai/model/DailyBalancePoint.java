package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class DailyBalancePoint {
    private int day;
    private String dateLabel;
    private double openingBalance;
    private double inflow;
    private double outflow;
    private double closingBalance;
    private boolean isBreach;
    private boolean isNegative;
    private double deficit;
    private List<DailyBalanceEvent> events = new ArrayList<>();

    public DailyBalancePoint() {}

    public DailyBalancePoint(int day, String dateLabel, double openingBalance, double inflow, double outflow, double closingBalance, boolean isBreach, boolean isNegative, double deficit, List<DailyBalanceEvent> events) {
        this.day = day;
        this.dateLabel = dateLabel;
        this.openingBalance = openingBalance;
        this.inflow = inflow;
        this.outflow = outflow;
        this.closingBalance = closingBalance;
        this.isBreach = isBreach;
        this.isNegative = isNegative;
        this.deficit = deficit;
        this.events = events != null ? events : new ArrayList<>();
    }

    public int getDay() { return day; }
    public void setDay(int day) { this.day = day; }

    public String getDateLabel() { return dateLabel; }
    public void setDateLabel(String dateLabel) { this.dateLabel = dateLabel; }

    public double getOpeningBalance() { return openingBalance; }
    public void setOpeningBalance(double openingBalance) { this.openingBalance = openingBalance; }

    public double getInflow() { return inflow; }
    public void setInflow(double inflow) { this.inflow = inflow; }

    public double getOutflow() { return outflow; }
    public void setOutflow(double outflow) { this.outflow = outflow; }

    public double getClosingBalance() { return closingBalance; }
    public void setClosingBalance(double closingBalance) { this.closingBalance = closingBalance; }

    public boolean isBreach() { return isBreach; }
    public void setBreach(boolean breach) { isBreach = breach; }

    public boolean isNegative() { return isNegative; }
    public void setNegative(boolean negative) { isNegative = negative; }

    public double getDeficit() { return deficit; }
    public void setDeficit(double deficit) { this.deficit = deficit; }

    public List<DailyBalanceEvent> getEvents() { return events; }
    public void setEvents(List<DailyBalanceEvent> events) { this.events = events; }
}
