package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class FinancialProfile {
    private String id;
    private double openingBalance;
    private double safetyBuffer;
    private double dailyEssentialExpense;
    private List<IncomeSource> incomes = new ArrayList<>();
    private List<Obligation> obligations = new ArrayList<>();

    public FinancialProfile() {}

    public FinancialProfile(double openingBalance, double safetyBuffer, double dailyEssentialExpense, List<IncomeSource> incomes, List<Obligation> obligations) {
        this.openingBalance = openingBalance;
        this.safetyBuffer = safetyBuffer;
        this.dailyEssentialExpense = dailyEssentialExpense;
        this.incomes = incomes != null ? incomes : new ArrayList<>();
        this.obligations = obligations != null ? obligations : new ArrayList<>();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public double getOpeningBalance() { return openingBalance; }
    public void setOpeningBalance(double openingBalance) { this.openingBalance = openingBalance; }

    public double getSafetyBuffer() { return safetyBuffer; }
    public void setSafetyBuffer(double safetyBuffer) { this.safetyBuffer = safetyBuffer; }

    public double getDailyEssentialExpense() { return dailyEssentialExpense; }
    public void setDailyEssentialExpense(double dailyEssentialExpense) { this.dailyEssentialExpense = dailyEssentialExpense; }

    public List<IncomeSource> getIncomes() { return incomes; }
    public void setIncomes(List<IncomeSource> incomes) { this.incomes = incomes; }

    public List<Obligation> getObligations() { return obligations; }
    public void setObligations(List<Obligation> obligations) { this.obligations = obligations; }
}
