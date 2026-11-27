package com.duewise.ai.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class AICopilotExplanation {
    private String headline;
    private String collisionAnalysis;
    private List<String> contributingFactors = new ArrayList<>();
    private List<ActionableIntervention> actionableInterventions = new ArrayList<>();
    private String cautionaryNotice;

    public AICopilotExplanation() {}

    public static class ActionableIntervention {
        private String action;
        private String impact;
        private String tradeoff;

        public ActionableIntervention() {}
        public ActionableIntervention(String action, String impact, String tradeoff) {
            this.action = action;
            this.impact = impact;
            this.tradeoff = tradeoff;
        }

        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }
        public String getImpact() { return impact; }
        public void setImpact(String impact) { this.impact = impact; }
        public String getTradeoff() { return tradeoff; }
        public void setTradeoff(String tradeoff) { this.tradeoff = tradeoff; }
    }

    public String getHeadline() { return headline; }
    public void setHeadline(String headline) { this.headline = headline; }

    public String getCollisionAnalysis() { return collisionAnalysis; }
    public void setCollisionAnalysis(String collisionAnalysis) { this.collisionAnalysis = collisionAnalysis; }

    public List<String> getContributingFactors() { return contributingFactors; }
    public void setContributingFactors(List<String> contributingFactors) { this.contributingFactors = contributingFactors; }

    public List<ActionableIntervention> getActionableInterventions() { return actionableInterventions; }
    public void setActionableInterventions(List<ActionableIntervention> actionableInterventions) { this.actionableInterventions = actionableInterventions; }

    public String getCautionaryNotice() { return cautionaryNotice; }
    public void setCautionaryNotice(String cautionaryNotice) { this.cautionaryNotice = cautionaryNotice; }
}
