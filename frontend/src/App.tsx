import React, { lazy, Suspense, useState, useEffect } from 'react';
import { Navbar } from './components/Navbar.js';
import { ShortfallHeroBanner } from './components/CustomerView/ShortfallHeroBanner.js';
import { ProfileSummary } from './components/CustomerView/ProfileSummary.js';
import { ObligationsList } from './components/CustomerView/ObligationsList.js';
import { DocumentUploadModal } from './components/CustomerView/DocumentUploadModal.js';
import { AICopilotExplanation } from './components/CustomerView/AICopilotExplanation.js';
import { ScenarioSimulator } from './components/CustomerView/ScenarioSimulator.js';

import { FinancialProfile, ForecastResult, AICopilotExplanation as ExplanationType, Obligation } from './types.js';
import { fetchSampleProfile, calculateForecast, generateAIExplanation } from './services/api.js';

const ForecastChart = lazy(() => import('./components/CustomerView/ForecastChart.js')
  .then(module => ({ default: module.ForecastChart })));
const BankPortfolioDashboard = lazy(() => import('./components/BankView/BankPortfolioDashboard.js')
  .then(module => ({ default: module.BankPortfolioDashboard })));
const BenchmarkModal = lazy(() => import('./components/EvaluationView/BenchmarkModal.js')
  .then(module => ({ default: module.BenchmarkModal })));

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'customer' | 'bank' | 'evaluation'>('customer');
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [explanation, setExplanation] = useState<ExplanationType | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load the default sample profile.
  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const initialProfile = await fetchSampleProfile();
      setProfile(initialProfile);

      const initialForecast = await calculateForecast(initialProfile);
      setForecast(initialForecast);

      const initialExplanation = await generateAIExplanation(initialProfile, initialForecast);
      setExplanation(initialExplanation);
    } catch (err) {
      console.error('Initialization error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Update profile and recalculate forecast + explanation
  const handleUpdateProfile = async (newProfile: FinancialProfile) => {
    setProfile(newProfile);
    try {
      const newForecast = await calculateForecast(newProfile);
      setForecast(newForecast);
      const newExplanation = await generateAIExplanation(newProfile, newForecast);
      setExplanation(newExplanation);
    } catch (err) {
      console.error('Error updating forecast:', err);
    }
  };

  const handleAddObligation = (newOb: Obligation) => {
    if (!profile) return;
    handleUpdateProfile({
      ...profile,
      obligations: [...profile.obligations, newOb]
    });
  };

  const handleUpdateObligation = (updatedOb: Obligation) => {
    if (!profile) return;
    handleUpdateProfile({
      ...profile,
      obligations: profile.obligations.map(o => o.id === updatedOb.id ? updatedOb : o)
    });
  };

  const handleDeleteObligation = (id: string) => {
    if (!profile) return;
    handleUpdateProfile({
      ...profile,
      obligations: profile.obligations.filter(o => o.id !== id)
    });
  };

  const handleConfirmExtracted = (extractedObs: Obligation[]) => {
    if (!profile) return;
    handleUpdateProfile({
      ...profile,
      obligations: [...profile.obligations, ...extractedObs]
    });
  };

  const handleApplyScenario = (modifiedProfile: FinancialProfile) => {
    handleUpdateProfile(modifiedProfile);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onResetDemo={loadInitialData}
        isLoading={isLoading}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <Suspense fallback={
          <div className="rounded-2xl border border-slate-800 bg-white p-8 text-center text-sm text-slate-400" role="status">
            Loading dashboard...
          </div>
        }>
          {activeTab === 'customer' && profile && (
            <>
              <ShortfallHeroBanner
                forecast={forecast}
                profile={profile}
                onOpenSimulator={() => {
                  const el = document.getElementById('scenario-engine-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              />

              <ForecastChart forecast={forecast} profile={profile} />

              <div className="space-y-6">
                <ProfileSummary
                  profile={profile}
                  onUpdateProfile={handleUpdateProfile}
                />

                <ObligationsList
                  obligations={profile.obligations}
                  onAddObligation={handleAddObligation}
                  onUpdateObligation={handleUpdateObligation}
                  onDeleteObligation={handleDeleteObligation}
                  onOpenUploadModal={() => setIsUploadModalOpen(true)}
                />
              </div>

              <AICopilotExplanation
                explanation={explanation}
                forecast={forecast}
                profile={profile}
                onUpdateExplanation={setExplanation}
              />

              <div id="scenario-engine-section">
                <ScenarioSimulator
                  profile={profile}
                  forecast={forecast}
                  onApplyScenario={handleApplyScenario}
                />
              </div>
            </>
          )}

          {activeTab === 'bank' && profile && forecast && (
            <BankPortfolioDashboard customerProfile={profile} customerForecast={forecast} />
          )}
          {activeTab === 'evaluation' && <BenchmarkModal />}
        </Suspense>
      </main>

      {isUploadModalOpen && (
        <DocumentUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onConfirmObligations={handleConfirmExtracted}
        />
      )}

      <footer className="mt-auto border-t border-slate-200 bg-white py-3 text-center text-sm text-slate-600">
        <div className="max-w-7xl mx-auto px-4">
          © {new Date().getFullYear()}{' '}
          <a
            href="https://www.linkedin.com/in/shubhamkhan/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-700 underline-offset-2 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Shubham Khan
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;
