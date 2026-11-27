export type ObligationCategory = 
  | 'credit_card' 
  | 'loan_emi' 
  | 'bnpl' 
  | 'rent' 
  | 'utility' 
  | 'essential' 
  | 'other';

export interface Obligation {
  id: string;
  name: string;
  category: ObligationCategory;
  amount: number;
  dueDay: number; // Day 1 to 30
  minimumDue?: number;
  flexible?: boolean;
  interestRate?: number;
  source?: 'manual' | 'gemini_extracted' | 'text_extracted';
  notes?: string;
}

export interface IncomeSource {
  id: string;
  name: string;
  amount: number;
  creditDay: number; // Day 1 to 30
}

export interface FinancialProfile {
  openingBalance: number;
  safetyBuffer: number;
  dailyEssentialExpense: number; // Daily baseline grocery/transport
  incomes: IncomeSource[];
  obligations: Obligation[];
}

export interface DailyBalanceEvent {
  name: string;
  amount: number;
  type: 'income' | 'obligation' | 'essential';
  category?: ObligationCategory | 'income' | 'essential';
}

export interface DailyBalancePoint {
  day: number;
  dateLabel: string;
  openingBalance: number;
  inflow: number;
  outflow: number;
  closingBalance: number;
  isBreach: boolean; // below safety buffer
  isNegative: boolean; // below 0
  deficit: number;
  events: DailyBalanceEvent[];
}

export interface ForecastResult {
  horizonDays: number;
  dailyTimeline: DailyBalancePoint[];
  hasShortfall: boolean;
  firstShortfallDay: number | null;
  firstShortfallDateLabel: string | null;
  daysRemaining: number | null;
  maxCashDeficit: number;
  breachedObligations: Obligation[];
  riskLevel: 'LOW' | 'MODERATE' | 'CRITICAL';
  totalInflow: number;
  totalOutflow: number;
  netCashFlow: number;
  summary: string;
}

export interface AICopilotExplanation {
  headline: string;
  collisionAnalysis: string;
  contributingFactors: string[];
  actionableInterventions: Array<{
    action: string;
    impact: string;
    tradeoff: string;
  }>;
  cautionaryNotice: string;
}

export interface ScenarioSimulation {
  id: string;
  title: string;
  description: string;
  forecast: ForecastResult;
  cashCushionRestored: number;
  shortfallDelayedByDays: number | null;
  resolved: boolean;
  tradeoffAnalysis: string;
}

export interface BorrowerAlert {
  borrowerId: string;
  name: string;
  accountNumber: string;
  riskTier: 'CRITICAL' | 'MODERATE' | 'LOW';
  openingBalance: number;
  monthlyIncome: number;
  totalMonthlyDebt: number;
  firstShortfallDay: number | null;
  deficitAmount: number;
  primaryCollidingObligation: string;
  creditScore: number;
  suggestedOutreach: string;
  detailedProfile: FinancialProfile;
}

export interface EvaluationMetrics {
  totalTests: number;
  passedTests: number;
  evaluationDurationMs: number;
}

export interface EvaluationTestCase {
  name: string;
  expectedShortfallDay: number | null;
  actualShortfallDay: number | null;
  expectedDeficit: number;
  actualDeficit: number;
  status: 'PASS' | 'FAIL';
}

export interface EvaluationReport {
  timestamp: string;
  metrics: EvaluationMetrics;
  testCases: EvaluationTestCase[];
}
