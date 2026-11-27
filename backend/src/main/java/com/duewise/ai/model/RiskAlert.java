package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class RiskAlert {
    private String borrowerId;
    private String name;
    private String accountNumber;
    private String riskTier; // 'CRITICAL', 'MODERATE', 'LOW'
    private double openingBalance;
    private double monthlyIncome;
    private double totalMonthlyDebt;
    private Integer firstShortfallDay;
    private double deficitAmount;
    private String primaryCollidingObligation;
    private int creditScore;
    private String suggestedOutreach;
    private FinancialProfile detailedProfile;

    public RiskAlert() {}

    public RiskAlert(String borrowerId, String name, String accountNumber, String riskTier, double openingBalance, double monthlyIncome, double totalMonthlyDebt, Integer firstShortfallDay, double deficitAmount, String primaryCollidingObligation, int creditScore, String suggestedOutreach, FinancialProfile detailedProfile) {
        this.borrowerId = borrowerId;
        this.name = name;
        this.accountNumber = accountNumber;
        this.riskTier = riskTier;
        this.openingBalance = openingBalance;
        this.monthlyIncome = monthlyIncome;
        this.totalMonthlyDebt = totalMonthlyDebt;
        this.firstShortfallDay = firstShortfallDay;
        this.deficitAmount = deficitAmount;
        this.primaryCollidingObligation = primaryCollidingObligation;
        this.creditScore = creditScore;
        this.suggestedOutreach = suggestedOutreach;
        this.detailedProfile = detailedProfile;
    }

    public String getBorrowerId() { return borrowerId; }
    public void setBorrowerId(String borrowerId) { this.borrowerId = borrowerId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }

    public String getRiskTier() { return riskTier; }
    public void setRiskTier(String riskTier) { this.riskTier = riskTier; }

    public double getOpeningBalance() { return openingBalance; }
    public void setOpeningBalance(double openingBalance) { this.openingBalance = openingBalance; }

    public double getMonthlyIncome() { return monthlyIncome; }
    public void setMonthlyIncome(double monthlyIncome) { this.monthlyIncome = monthlyIncome; }

    public double getTotalMonthlyDebt() { return totalMonthlyDebt; }
    public void setTotalMonthlyDebt(double totalMonthlyDebt) { this.totalMonthlyDebt = totalMonthlyDebt; }

    public Integer getFirstShortfallDay() { return firstShortfallDay; }
    public void setFirstShortfallDay(Integer firstShortfallDay) { this.firstShortfallDay = firstShortfallDay; }

    public double getDeficitAmount() { return deficitAmount; }
    public void setDeficitAmount(double deficitAmount) { this.deficitAmount = deficitAmount; }

    public String getPrimaryCollidingObligation() { return primaryCollidingObligation; }
    public void setPrimaryCollidingObligation(String primaryCollidingObligation) { this.primaryCollidingObligation = primaryCollidingObligation; }

    public int getCreditScore() { return creditScore; }
    public void setCreditScore(int creditScore) { this.creditScore = creditScore; }

    public String getSuggestedOutreach() { return suggestedOutreach; }
    public void setSuggestedOutreach(String suggestedOutreach) { this.suggestedOutreach = suggestedOutreach; }

    public FinancialProfile getDetailedProfile() { return detailedProfile; }
    public void setDetailedProfile(FinancialProfile detailedProfile) { this.detailedProfile = detailedProfile; }
}
