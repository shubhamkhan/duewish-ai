import { FinancialProfile, ForecastResult, AICopilotExplanation, ScenarioSimulation, BorrowerAlert, EvaluationReport, Obligation } from '../types.js';

const API_BASE = '/api';

if (typeof localStorage !== 'undefined') {
  localStorage.removeItem('duewise_gemini_api_key');
}

export interface AiStatus {
  configured: boolean;
  source: 'backend' | 'session' | 'demo';
  model: string;
  backendApiKeyPresent: boolean;
  error?: string;
}

export interface SessionAiCredentials {
  apiKey: string;
  model: string;
}

let sessionAiCredentials: SessionAiCredentials = {
  apiKey: '',
  model: 'gemini-3.5-flash'
};
let backendAiStatusRequest: Promise<AiStatus> | null = null;

export function getSessionAiCredentials(): SessionAiCredentials {
  return sessionAiCredentials;
}

export function setSessionAiCredentials(apiKey: string, model: string): void {
  sessionAiCredentials = {
    apiKey: apiKey.trim(),
    model: model.trim() || 'gemini-3.5-flash'
  };
}

function getHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json'
  };
}

function getAiHeaders(
  jsonRequest = true,
  apiKey = sessionAiCredentials.apiKey,
  model = sessionAiCredentials.model
): HeadersInit {
  const headers: Record<string, string> = {};
  if (jsonRequest) headers['Content-Type'] = 'application/json';
  if (apiKey) {
    headers['x-gemini-api-key'] = apiKey;
    headers['x-gemini-model'] = model;
  }
  return headers;
}

export function fetchAiStatus(apiKey?: string, model?: string): Promise<AiStatus> {
  const fetchStatus = async (): Promise<AiStatus> => {
    const headers = apiKey === undefined
      ? getAiHeaders()
      : getAiHeaders(true, apiKey.trim(), model?.trim() || 'gemini-3.5-flash');
    const res = await fetch(`${API_BASE}/ai/status`, { headers, cache: 'no-store' });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to retrieve AI status');
    }
    return {
      configured: Boolean(data.geminiConfigured),
      source: data.source,
      model: data.model,
      backendApiKeyPresent: Boolean(data.backendApiKeyPresent),
      error: data.error
    };
  };

  if (apiKey !== undefined) {
    return fetchStatus();
  }
  if (!backendAiStatusRequest) {
    backendAiStatusRequest = fetchStatus().finally(() => {
      backendAiStatusRequest = null;
    });
  }
  return backendAiStatusRequest;
}

export async function fetchSampleProfile(): Promise<FinancialProfile> {
  const res = await fetch(`${API_BASE}/synthetic/sample-profile`);
  const data = await res.json();
  return data.profile;
}

export async function fetchSampleDocuments(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/synthetic/sample-documents`);
  const data = await res.json();
  return data.documents;
}

export async function extractDocument(params: {
  sampleDocId?: string;
  rawText?: string;
  file?: File;
}): Promise<{ obligations: Obligation[]; extractedBy: string }> {
  let res: globalThis.Response;

  if (params.file) {
    const formData = new FormData();
    formData.append('file', params.file);
    res = await fetch(`${API_BASE}/documents/extract`, {
      method: 'POST',
      headers: getAiHeaders(false),
      body: formData
    });
  } else {
    res = await fetch(`${API_BASE}/documents/extract`, {
      method: 'POST',
      headers: getAiHeaders(),
      body: JSON.stringify({
        sampleDocId: params.sampleDocId,
        rawText: params.rawText
      })
    });
  }

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to extract document');
  }
  return { obligations: data.obligations, extractedBy: data.extractedBy };
}

export async function saveFinancialProfile(profile: FinancialProfile): Promise<string> {
  const res = await fetch(`${API_BASE}/financial-profile`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(profile)
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to save financial profile');
  }
  return data.profileId;
}

export async function getForecast(id: string): Promise<ForecastResult> {
  const res = await fetch(`${API_BASE}/forecast/${id}`, {
    method: 'GET',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to retrieve forecast');
  }
  return data.forecast;
}

export async function calculateForecast(profile: FinancialProfile): Promise<ForecastResult> {
  const res = await fetch(`${API_BASE}/forecast`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ profile })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to calculate forecast');
  }
  return data.forecast;
}

export async function generateAIExplanation(
  profile: FinancialProfile,
  forecast: ForecastResult
): Promise<AICopilotExplanation> {
  const res = await fetch(`${API_BASE}/ai/explain`, {
    method: 'POST',
    headers: getAiHeaders(),
    body: JSON.stringify({ profile, forecast })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to generate AI explanation');
  }
  return data.explanation;
}

export async function simulateScenarios(
  profile: FinancialProfile,
  forecast: ForecastResult
): Promise<ScenarioSimulation[]> {
  const res = await fetch(`${API_BASE}/scenarios/simulate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ profile, forecast })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to simulate scenarios');
  }
  return data.scenarios;
}

export async function fetchBankAlerts(): Promise<BorrowerAlert[]> {
  const res = await fetch(`${API_BASE}/bank/risk-alerts`);
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch bank alerts');
  }
  return data.alerts;
}

export async function fetchEvaluationMetrics(): Promise<EvaluationReport> {
  const res = await fetch(`${API_BASE}/evaluation/metrics`);
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch evaluation metrics');
  }
  return data.report;
}
