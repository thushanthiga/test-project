import React, { useEffect } from 'react';
import { useLLMStore } from '../../store/llmStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const ModelManager: React.FC = () => {
  const { 
    localModels, isLoading, fetchLocalModels, downloadModel, unloadModel,
    ollamaStatus, isLoadingOllama, checkOllamaStatus, setupOllama 
  } = useLLMStore();

  useEffect(() => {
    fetchLocalModels();
    checkOllamaStatus();
  }, [fetchLocalModels, checkOllamaStatus]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
        <div className="h-20 w-20 border-t-4 border-l-4 border-blue-600 rounded-full animate-spin"></div>
        <p className="mt-6 text-gray-500 font-black tracking-widest uppercase text-xs">Scanning Neural Models...</p>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto animate-fade-in no-scrollbar">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-3">
            Neural <span className="premium-gradient-text">Nodes</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-lg font-medium">
            Deploy and manage local intelligence weights for sovereign processing.
          </p>
        </div>
        <div className="flex gap-4">
          {!ollamaStatus?.running && (
            <Button 
              size="lg"
              className="shadow-xl shadow-blue-500/20 hover:scale-105 transition-transform"
              onClick={setupOllama} 
              isLoading={isLoadingOllama}
            >
              {ollamaStatus?.installed ? 'Synchronize Ollama' : 'Establish Local Node'}
            </Button>
          )}
          <Button variant="outline" size="lg" className="border-gray-200 hover:bg-white/50" onClick={() => { fetchLocalModels(); checkOllamaStatus(); }}>
            Refresh Registry
          </Button>
        </div>
      </div>

      {!ollamaStatus?.running && (
        <div className="mb-12 p-6 glass-card border-amber-200 bg-amber-50/30 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
               </svg>
            </div>
            <div>
              <p className="text-amber-900 font-black text-sm uppercase tracking-wider">Interface Offline</p>
              <p className="text-amber-700/80 text-xs font-medium">The local model bridge is inactive. Intelligence instantiation is paused.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {localModels.map((model) => (
          <Card key={model.id} className="glass-card p-8 border-none group relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm border border-gray-100">
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                 </svg>
              </div>
              <span className={`text-[10px] px-3 py-1 rounded-full font-black tracking-widest uppercase shadow-sm border ${
                model.status === 'loaded' ? 'bg-green-500 text-white border-green-400' :
                model.status === 'downloading' ? 'bg-blue-500 text-white border-blue-400 animate-pulse' :
                'bg-gray-100 text-gray-400 border-gray-200'
              }`}>
                {model.status}
              </span>
            </div>

            <h3 className="text-2xl font-black text-gray-900 mb-6 group-hover:text-blue-600 transition-colors">{model.name}</h3>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-gray-400">
                <span>Registry Identifier</span>
                <span className="text-gray-900">{model.ollama_name}</span>
              </div>
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-gray-400">
                <span>Memory Allocation</span>
                <span className="text-gray-900">{model.size_gb} GB</span>
              </div>
            </div>
            
            <div className="flex gap-3">
              {model.status === 'unloaded' && (
                <Button className="flex-1 py-4 shadow-lg shadow-blue-500/20" onClick={() => downloadModel(model.id)}>
                  Manifest Weight
                </Button>
              )}
              {model.status === 'loaded' && (
                <Button variant="ghost" className="flex-1 py-4 hover:bg-red-50 hover:text-red-600" onClick={() => unloadModel(model.id)}>Purge Cache</Button>
              )}
              {(model.status === 'unloaded' || model.status === 'loaded') && (
                <Button variant="outline" className="flex-1 py-4 border-gray-200 font-bold uppercase tracking-widest text-[10px]">Adjust</Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
