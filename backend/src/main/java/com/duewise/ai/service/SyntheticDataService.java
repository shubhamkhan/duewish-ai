package com.duewise.ai.service;

import com.duewise.ai.engine.DeterministicCashFlowEngine;
import com.duewise.ai.model.*;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SyntheticDataService {

    private final DeterministicCashFlowEngine engine;

    public SyntheticDataService(DeterministicCashFlowEngine engine) {
        this.engine = engine;
    }

    public FinancialProfile getShubhamProfile() {
        FinancialProfile p = new FinancialProfile();
        p.setId("profile-shubham");
        p.setOpeningBalance(20000.0);
        p.setSafetyBuffer(4000.0);
        p.setDailyEssentialExpense(500.0);

        List<IncomeSource> incomes = new ArrayList<>();
        incomes.add(new IncomeSource("inc-1", "Monthly Corporate Salary (Tech Corp)", 75000.0, 6));
        p.setIncomes(incomes);

        List<Obligation> obs = new ArrayList<>();
        obs.add(new Obligation("ob-1", "House Rent (Apartment 402)", "rent", 12000.0, 2, null, false, null, "manual", null));
        obs.add(new Obligation("ob-2", "Credit Card A (HDFC Millennia)", "credit_card", 15000.0, 4, 1500.0, true, 42.0, "gemini_extracted", null));
        obs.add(new Obligation("ob-3", "Simpl BNPL (Electronics & Food)", "bnpl", 5000.0, 7, 5000.0, false, null, "gemini_extracted", null));
        obs.add(new Obligation("ob-4", "Personal Loan EMI (Bajaj Finance)", "loan_emi", 12000.0, 10, 12000.0, false, 14.5, "gemini_extracted", null));
        obs.add(new Obligation("ob-5", "Credit Card B (ICICI Coral)", "credit_card", 18000.0, 15, 1800.0, true, 40.8, "manual", null));
        p.setObligations(obs);

        return p;
    }

    public List<Map<String, Object>> getSampleDocuments() {
        List<Map<String, Object>> docs = new ArrayList<>();

        Map<String, Object> doc1 = new HashMap<>();
        doc1.put("id", "doc-hdfc-cc");
        doc1.put("title", "HDFC Bank Credit Card Statement (Shubham)");
        doc1.put("type", "credit_card");
        doc1.put("filename", "HDFC_Millennia_Statement_Nov2026.pdf");
        doc1.put("rawText", """
                =====================================================
                HDFC BANK CREDIT CARD STATEMENT - CONFIDENTIAL
                Cardholder Name: SHUBHAM
                Account No: **** **** **** 4819
                Statement Date: 20 Nov 2026
                Payment Due Date: Day 4 (24 Nov 2026)
                Total Amount Due: Rs. 15,000.00
                Minimum Amount Due: Rs. 1,500.00
                Credit Limit: Rs. 1,20,000.00
                Available Credit: Rs. 1,05,000.00
                Finance Charges: 3.5% per month (42% p.a.)
                Notice: Avoid late payment fee and interest by paying Total Amount Due before Due Date.
                =====================================================""");
        docs.add(doc1);

        Map<String, Object> doc2 = new HashMap<>();
        doc2.put("id", "doc-bajaj-loan");
        doc2.put("title", "Bajaj Finance Personal Loan Repayment Schedule");
        doc2.put("type", "loan_emi");
        doc2.put("filename", "Bajaj_Loan_Sanction_Schedule.pdf");
        doc2.put("rawText", """
                =====================================================
                BAJAJ FINSERV CONSUMER FINANCE
                Loan Account No: LN-99201481
                Customer: SHUBHAM
                Sanction Amount: Rs. 3,50,000
                Monthly EMI Amount: Rs. 12,000.00
                Auto-Debit / ECS Date: 10th of every month (Day 10)
                Tenure Remaining: 24 Months
                Interest Rate: 14.5% reducing
                Penalty for Bounce: Rs. 500 + GST
                Mandatory: Ensure sufficient bank balance 2 days prior to debit date.
                =====================================================""");
        docs.add(doc2);

        Map<String, Object> doc3 = new HashMap<>();
        doc3.put("id", "doc-simpl-bnpl");
        doc3.put("title", "Simpl BNPL Bill Summary");
        doc3.put("type", "bnpl");
        doc3.put("filename", "Simpl_PayLater_Bill_Nov.pdf");
        doc3.put("rawText", """
                =====================================================
                SIMPL PAY LATER - BILL GENERATION
                User: Shubham (Registered Mobile: +91 98*** 12345)
                Billing Period: 1st Nov - 15th Nov
                Total Bill Due: Rs. 5,000.00
                Due Date: Day 7 (27 Nov 2026)
                Merchant Transactions:
                 - Zomato: Rs. 2,140
                 - Blinkit: Rs. 1,860
                 - Uber: Rs. 1,000
                Note: No partial payment allowed on standard BNPL orders.
                =====================================================""");
        docs.add(doc3);

        return docs;
    }

    public List<RiskAlert> getSyntheticPortfolioAlerts() {
        List<FinancialProfile> profiles = new ArrayList<>();

        // 1. Shubham
        profiles.add(getShubhamProfile());

        // 2. Priya Venkatesh
        FinancialProfile p2 = new FinancialProfile(14000.0, 5000.0, 400.0,
                List.of(new IncomeSource("i1", "Salary", 62000.0, 7)),
                List.of(
                        new Obligation("o1", "Credit Card Bill", "credit_card", 16000.0, 3, 1600.0, true, 42.0, "manual", null),
                        new Obligation("o2", "House Rent", "rent", 14000.0, 5, null, false, null, "manual", null),
                        new Obligation("o3", "Car Loan EMI", "loan_emi", 9500.0, 12, null, false, null, "manual", null)
                ));
        p2.setId("profile-priya");
        profiles.add(p2);

        // 3. Amit Patel
        FinancialProfile p3 = new FinancialProfile(8000.0, 4000.0, 400.0,
                List.of(new IncomeSource("i1", "Consulting Fee", 50000.0, 10)),
                List.of(
                        new Obligation("o1", "Personal Loan EMI", "loan_emi", 11000.0, 2, null, false, null, "manual", null),
                        new Obligation("o2", "Amazon Pay Card", "credit_card", 12000.0, 5, 1200.0, true, null, "manual", null),
                        new Obligation("o3", "LazyPay BNPL", "bnpl", 4500.0, 8, null, false, null, "manual", null)
                ));
        p3.setId("profile-amit");
        profiles.add(p3);

        // 4. Sunita Rao (Safe / Healthy director)
        FinancialProfile p4 = new FinancialProfile(65000.0, 10000.0, 800.0,
                List.of(new IncomeSource("i1", "Director Salary", 180000.0, 1)),
                List.of(
                        new Obligation("o1", "Home Loan EMI", "loan_emi", 45000.0, 5, null, false, null, "manual", null),
                        new Obligation("o2", "Amex Platinum Card", "credit_card", 30000.0, 15, null, true, null, "manual", null)
                ));
        p4.setId("profile-sunita");
        profiles.add(p4);

        // 5. Vikram Malhotra
        FinancialProfile p5 = new FinancialProfile(6000.0, 5000.0, 400.0,
                List.of(new IncomeSource("i1", "Logistics Salary", 48000.0, 8)),
                List.of(
                        new Obligation("o1", "Two-Wheeler Loan", "loan_emi", 6500.0, 3, null, false, null, "manual", null),
                        new Obligation("o2", "RBL Bank Card", "credit_card", 9000.0, 4, null, true, null, "manual", null),
                        new Obligation("o3", "ZestMoney BNPL", "bnpl", 7200.0, 6, null, false, null, "manual", null)
                ));
        p5.setId("profile-vikram");
        profiles.add(p5);

        // 6. Ananya Deshmukh
        FinancialProfile p6 = new FinancialProfile(25000.0, 6000.0, 500.0,
                List.of(new IncomeSource("i1", "Marketing Salary", 82000.0, 5)),
                List.of(
                        new Obligation("o1", "SBI SimplyCLICK Card", "credit_card", 14000.0, 4, 1400.0, true, null, "manual", null),
                        new Obligation("o2", "Rent", "rent", 18000.0, 6, null, false, null, "manual", null),
                        new Obligation("o3", "Education Loan EMI", "loan_emi", 12000.0, 18, null, false, null, "manual", null)
                ));
        p6.setId("profile-ananya");
        profiles.add(p6);

        // 7. Karan Mehra
        FinancialProfile p7 = new FinancialProfile(40000.0, 8000.0, 600.0,
                List.of(new IncomeSource("i1", "Product Manager Salary", 110000.0, 1)),
                List.of(
                        new Obligation("o1", "Auto Loan EMI", "loan_emi", 18000.0, 10, null, false, null, "manual", null),
                        new Obligation("o2", "Axis Bank Card", "credit_card", 22000.0, 16, null, true, null, "manual", null)
                ));
        p7.setId("profile-karan");
        profiles.add(p7);

        // 8. Deepak Verma
        FinancialProfile p8 = new FinancialProfile(4000.0, 5000.0, 400.0,
                List.of(new IncomeSource("i1", "Agency Retainer", 45000.0, 9)),
                List.of(
                        new Obligation("o1", "Paytm Postpaid", "bnpl", 6000.0, 2, null, false, null, "manual", null),
                        new Obligation("o2", "IDFC First Card", "credit_card", 11000.0, 4, null, true, null, "manual", null),
                        new Obligation("o3", "Gold Loan Interest", "loan_emi", 3500.0, 7, null, false, null, "manual", null)
                ));
        p8.setId("profile-deepak");
        profiles.add(p8);

        // 9. Meera Nambiar
        FinancialProfile p9 = new FinancialProfile(32000.0, 6000.0, 500.0,
                List.of(new IncomeSource("i1", "Medical Staff Salary", 70000.0, 2)),
                List.of(
                        new Obligation("o1", "Rent", "rent", 15000.0, 5, null, false, null, "manual", null),
                        new Obligation("o2", "Kotak Card", "credit_card", 12000.0, 12, null, true, null, "manual", null)
                ));
        p9.setId("profile-meera");
        profiles.add(p9);

        // 10. Sanjay Gupta
        FinancialProfile p10 = new FinancialProfile(12000.0, 5000.0, 450.0,
                List.of(new IncomeSource("i1", "Retail Business Payout", 65000.0, 12)),
                List.of(
                        new Obligation("o1", "Shop Rent", "rent", 16000.0, 3, null, false, null, "manual", null),
                        new Obligation("o2", "Business Credit Card", "credit_card", 14000.0, 6, null, true, null, "manual", null),
                        new Obligation("o3", "Mudra Loan EMI", "loan_emi", 7000.0, 10, null, false, null, "manual", null)
                ));
        p10.setId("profile-sanjay");
        profiles.add(p10);

        List<RiskAlert> alerts = new ArrayList<>();
        String[] names = {
                "Shubham (Case Study)", "Priya Venkatesh", "Amit Patel", "Sunita Rao",
                "Vikram Malhotra", "Ananya Deshmukh", "Karan Mehra", "Deepak Verma", "Meera Nambiar", "Sanjay Gupta"
        };
        int[] scores = { 742, 715, 680, 790, 645, 728, 760, 630, 755, 695 };
        String[] accs = { "ACC-889104", "ACC-671290", "ACC-441908", "ACC-312948", "ACC-904128", "ACC-512034", "ACC-774019", "ACC-229103", "ACC-839210", "ACC-190482" };

        for (int i = 0; i < profiles.size(); i++) {
            FinancialProfile p = profiles.get(i);
            ForecastResult forecast = engine.calculateForecast(p, 30);
            double totalDebt = p.getObligations().stream().mapToDouble(Obligation::getAmount).sum();
            double monthlyIncome = p.getIncomes().stream().mapToDouble(IncomeSource::getAmount).sum();

            String outreach;
            if ("CRITICAL".equals(forecast.getRiskLevel())) {
                outreach = String.format("Proactive Outreach: Contact borrower before Day %d to offer 7-day payment due date realignment or minimum due restructuring.",
                        forecast.getFirstShortfallDay() != null ? forecast.getFirstShortfallDay() : 4);
            } else if ("MODERATE".equals(forecast.getRiskLevel())) {
                outreach = "Soft notification: Recommend optional due-date alignment for upcoming EMI.";
            } else {
                outreach = "Standard surveillance; maintain healthy cushion.";
            }

            String primaryColliding = !forecast.getBreachedObligations().isEmpty() ?
                    forecast.getBreachedObligations().get(0).getName() : "Overlapping credit dues";

            alerts.add(new RiskAlert(
                    "b-" + (i + 1),
                    names[i],
                    accs[i],
                    forecast.getRiskLevel(),
                    p.getOpeningBalance(),
                    monthlyIncome,
                    totalDebt,
                    forecast.getFirstShortfallDay(),
                    forecast.getMaxCashDeficit(),
                    primaryColliding,
                    scores[i],
                    outreach,
                    p
            ));
        }

        return alerts;
    }
}
