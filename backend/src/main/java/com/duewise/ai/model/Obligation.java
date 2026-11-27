package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Obligation {
    private String id;
    private String name;
    private String category; // 'credit_card', 'loan_emi', 'bnpl', 'rent', 'utility', 'essential', 'other'
    private double amount;
    private int dueDay; // 1 to 30
    private Double minimumDue;
    private Boolean flexible;
    private Double interestRate;
    private String source; // 'manual', 'gemini_extracted', 'text_extracted'
    private String notes;

    public Obligation() {}

    public Obligation(String id, String name, String category, double amount, int dueDay, Double minimumDue, Boolean flexible, Double interestRate, String source, String notes) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.amount = amount;
        this.dueDay = dueDay;
        this.minimumDue = minimumDue;
        this.flexible = flexible;
        this.interestRate = interestRate;
        this.source = source;
        this.notes = notes;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public int getDueDay() { return dueDay; }
    public void setDueDay(int dueDay) { this.dueDay = dueDay; }

    public Double getMinimumDue() { return minimumDue; }
    public void setMinimumDue(Double minimumDue) { this.minimumDue = minimumDue; }

    public Boolean getFlexible() { return flexible; }
    public void setFlexible(Boolean flexible) { this.flexible = flexible; }

    public Double getInterestRate() { return interestRate; }
    public void setInterestRate(Double interestRate) { this.interestRate = interestRate; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
