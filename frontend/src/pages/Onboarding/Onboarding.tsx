import React, { useEffect } from 'react';
import { useStorageStore } from '../../store/storageStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useLLMStore } from '../../store/llmStore';

export const Onboarding: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { isScanning, scanResult, recommendations, runScan } = useStorageStore();
  const { ollamaStatus, isLoadingOllama, checkOllamaStatus, setupOllama } = useLLMStore();

  useEffect(() => {
    checkOllamaStatus();
  }, [checkOllamaStatus]);

  const handleStartScan = async () => {
    await runScan();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Welcome to LLM Desktop
          </h1>
          <p className="mt-3 text-xl text-gray-500">
            Let's analyze your hardware to see which models you can run locally.
          </p>
        </div>

        {!scanResult ? (
          <Card className="text-center py-12">
            <div className="mb-6">
              <div className="mx-auto h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyze Storage & RAM</h2>
            <p className="text-gray-500 mb-8">
              We'll check your disk space and memory to provide personalized recommendations.
            </p>
            <Button size="lg" onClick={handleStartScan} isLoading={isScanning}>
              Start Analysis
            </Button>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card title="Hardware Summary">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 uppercase font-semibold">Total RAM</p>
                  <p className="text-2xl font-bold text-gray-900">{scanResult.total_ram_gb} GB</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 uppercase font-semibold">Available Disk</p>
                  <p className="text-2xl font-bold text-gray-900">{scanResult.available_disk_gb} GB</p>
                </div>
              </div>
            </Card>

            <Card title="Recommended Models">
              <div className="space-y-4">
                {recommendations.map((rec) => (
                  <div key={rec.model_name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold text-gray-900">{rec.model_name}</h4>
                      <p className="text-sm text-gray-500">RAM: {rec.min_ram}GB | Disk: {rec.min_disk}GB</p>
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        rec.status === 'green' ? 'bg-green-100 text-green-700' : 
                        rec.status === 'amber' ? 'bg-yellow-100 text-yellow-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {rec.compatible ? 'Compatible' : 'Insufficient'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {!ollamaStatus?.running && recommendations.some(r => r.compatible) && (
                <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-100">
                  <h3 className="text-lg font-bold text-blue-900 mb-2">Local AI Setup Required</h3>
                  <p className="text-blue-700 mb-4 text-sm">
                    To run these models, we need to set up Ollama on your machine. We'll handle the installation and configuration for you.
                  </p>
                  <Button 
                    variant="primary" 
                    className="w-full" 
                    onClick={setupOllama} 
                    isLoading={isLoadingOllama}
                  >
                    {ollamaStatus?.installed ? 'Start Local AI Service' : 'Install & Setup Local AI'}
                  </Button>
                </div>
              )}

              <div className="mt-8 flex justify-center">
                <Button variant="primary" onClick={onComplete}>Continue to Dashboard</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
