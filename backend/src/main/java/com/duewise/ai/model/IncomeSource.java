package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class IncomeSource {
    private String id;
    private String name;
    private double amount;
    private int creditDay; // 1 to 30

    public IncomeSource() {}

    public IncomeSource(String id, String name, double amount, int creditDay) {
        this.id = id;
        this.name = name;
        this.amount = amount;
        this.creditDay = creditDay;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public int getCreditDay() { return creditDay; }
    public void setCreditDay(int creditDay) { this.creditDay = creditDay; }
}
