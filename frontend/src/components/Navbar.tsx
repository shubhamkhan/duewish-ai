import React, { useState, useEffect } from 'react';
import { ShieldAlert, Building2, User, Award, RefreshCw, KeyRound, X } from 'lucide-react';
import {
  AiStatus,
  fetchAiStatus,
  getSessionAiCredentials,
  setSessionAiCredentials
} from '../services/api.js';

interface NavbarProps {
  activeTab: 'customer' | 'bank' | 'evaluation';
  setActiveTab: (tab: 'customer' | 'bank' | 'evaluation') => void;
  onResetDemo: () => void;
  isLoading: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onResetDemo,
  isLoading
}) => {
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [showAiSettings, setShowAiSettings] = useState(false);

  const inspectAiStatus = async (): Promise<AiStatus | null> => {
    try {
      return await fetchAiStatus();
    } catch (error) {
      return {
        configured: false,
        source: 'demo',
        model: 'gemini-3.5-flash',
        backendApiKeyPresent: false,
        error: error instanceof Error ? error.message : 'Could not check Gemini connection.'
      };
    }
  };

  useEffect(() => {
    let active = true;
    inspectAiStatus().then(status => {
      if (active) setAiStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3 lg:flex-nowrap lg:py-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/20">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">DUEWISE AI</span>
            </div>
          </div>

          {/* Navigation View Switcher */}
          <nav className="order-3 w-full md:order-none md:w-auto flex items-center justify-center p-1 bg-slate-950 border border-slate-800 rounded-xl">
            <button
              onClick={() => setActiveTab('customer')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'customer'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Customer</span>
            </button>

            <button
              onClick={() => setActiveTab('bank')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'bank'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Bank</span>
            </button>

            <button
              onClick={() => setActiveTab('evaluation')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'evaluation'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Evaluation</span>
            </button>
          </nav>

          {/* Action buttons */}
          <div className="ml-auto flex items-center space-x-3">
            <span className="inline-flex" title="Reset sample profile">
              <button
                onClick={onResetDemo}
                disabled={isLoading}
                aria-label="Reset sample profile"
                className="flex items-center justify-center p-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="sr-only">Reset sample profile</span>
              </button>
            </span>

            <button
              type="button"
              onClick={() => setShowAiSettings(true)}
              aria-label="Configure Gemini AI"
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                aiStatus?.source === 'backend' || aiStatus?.source === 'session'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${
                aiStatus?.source === 'backend' || aiStatus?.source === 'session'
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
              }`} />
              <span>{aiStatus?.source === 'backend'
                ? 'Gemini active · session'
                : aiStatus?.source === 'session'
                  ? 'Gemini active · session'
                  : 'Demo mode'}</span>
            </button>
          </div>
        </div>
        <div className="flex h-1 w-full" aria-hidden="true">
          <span className="w-1/4 bg-blue-500" />
          <span className="w-1/4 bg-rose-500" />
          <span className="w-1/4 bg-amber-500" />
          <span className="w-1/4 bg-emerald-500" />
        </div>
      </header>

      {showAiSettings && (
        <GeminiSettingsModal
          backendConfigured={aiStatus?.source === 'backend'}
          onClose={() => setShowAiSettings(false)}
          startupError={aiStatus?.error}
          onSave={async (apiKey, model) => {
            if (apiKey.trim()) {
              const status = await fetchAiStatus(apiKey, model);
              if (!status.configured) {
                throw new Error(status.error || 'Gemini connection failed. Check the key and model.');
              }
              setSessionAiCredentials(apiKey, model);
              setAiStatus(status);
              setShowAiSettings(false);
              return;
            }
            setSessionAiCredentials(apiKey, model);
            await inspectAiStatus().then(setAiStatus);
            setShowAiSettings(false);
          }}
        />
      )}
    </>
  );
};

interface GeminiSettingsModalProps {
  backendConfigured: boolean;
  startupError?: string;
  onClose: () => void;
  onSave: (apiKey: string, model: string) => Promise<void>;
}

const GeminiSettingsModal: React.FC<GeminiSettingsModalProps> = ({
  backendConfigured,
  startupError,
  onClose,
  onSave
}) => {
  const credentials = getSessionAiCredentials();
  const [apiKey, setApiKey] = useState(credentials.apiKey);
  const [model, setModel] = useState(credentials.model);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setValidationError(null);
    try {
      await onSave(apiKey, model);
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Gemini connection failed.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="gemini-settings-title"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 id="gemini-settings-title" className="text-lg font-bold text-slate-900">
                Gemini AI settings
              </h2>
              <p className="text-sm text-slate-600">
                {backendConfigured ? 'Using the backend configuration.' : 'Use your own Google AI Studio key.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close settings" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {backendConfigured ? (
          <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            The backend Gemini key and model take precedence. Update <code>GEMINI_API_KEY</code> and <code>GEMINI_MODEL</code> in the backend configuration to change them.
          </p>
        ) : (
          <>
            {(startupError || validationError) && (
              <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
                {validationError || `Gemini is unavailable: ${startupError}`}
              </p>
            )}
            <p className="mt-5 text-sm leading-relaxed text-slate-700">
              Enter a Gemini API key to enable live document extraction and risk explanations. The key stays in page memory, is sent only to this app’s backend, and is cleared when you reload or close the page.
            </p>
            <label htmlFor="gemini-api-key" className="mt-4 block text-sm font-semibold text-slate-800">
              Google AI Studio API key
            </label>
            <input
              id="gemini-api-key"
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="Paste API key"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
            <label htmlFor="gemini-model" className="mt-4 block text-sm font-semibold text-slate-800">
              Model
            </label>
            <select
              id="gemini-model"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
              <option value="gemini-3.6-flash">Gemini 3.6 Flash</option>
              <option value="gemini-3.8-flash">Gemini 3.8 Flash</option>
              <option value="gemini-4.0-flash">Gemini 4.0 Flash</option>
            </select>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Your API key is not saved in browser storage. Use this only with a backend you trust; a backend-configured key takes precedence.
            </p>
          </>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Close
          </button>
          {!backendConfigured && (
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
            >
              {isSaving ? 'Checking Gemini…' : apiKey.trim() ? 'Verify and enable' : 'Use demo mode'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
