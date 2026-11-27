package com.duewise.ai.model;

import java.util.List;

public record FinancialExtractionResult(List<ExtractedObligation> obligations) {

    public record ExtractedObligation(
            String name,
            String category,
            Double amount,
            Integer dueDay,
            Double minimumDue,
            Double interestRate,
            Boolean flexible,
            String notes
    ) {}
}
