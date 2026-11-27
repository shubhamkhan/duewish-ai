package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class DailyBalanceEvent {
    private String name;
    private double amount;
    private String type; // 'income', 'obligation', 'essential'
    private String category;

    public DailyBalanceEvent() {}

    public DailyBalanceEvent(String name, double amount, String type, String category) {
        this.name = name;
        this.amount = amount;
        this.type = type;
        this.category = category;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
