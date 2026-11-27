package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class DocumentExtractResponse {
    private boolean success;
    private List<Obligation> obligations = new ArrayList<>();
    private String extractedBy;
    private String error;

    public DocumentExtractResponse() {}

    public DocumentExtractResponse(boolean success, List<Obligation> obligations, String extractedBy) {
        this.success = success;
        this.obligations = obligations != null ? obligations : new ArrayList<>();
        this.extractedBy = extractedBy;
    }

    public static DocumentExtractResponse fail(String error) {
        DocumentExtractResponse res = new DocumentExtractResponse();
        res.setSuccess(false);
        res.setError(error);
        return res;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public List<Obligation> getObligations() { return obligations; }
    public void setObligations(List<Obligation> obligations) { this.obligations = obligations; }

    public String getExtractedBy() { return extractedBy; }
    public void setExtractedBy(String extractedBy) { this.extractedBy = extractedBy; }

    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
}
