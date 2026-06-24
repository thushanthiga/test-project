import React, { useState, useEffect } from 'react';
import { useChatStore } from '../../store/chatStore';
import { useLLMStore } from '../../store/llmStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { api } from '../../api/client';

export const AgentBuilder: React.FC = () => {
  const { fetchAgents } = useChatStore();
  const { localModels, fetchLocalModels } = useLLMStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful AI assistant.');
  const [providerType, setProviderType] = useState<'local' | 'cloud'>('local');
  const [localModel, setLocalModel] = useState('');
  const [ragEnabled, setRagEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchLocalModels();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      await api.post('/chat/agents/', {
        name,
        description,
        system_prompt: systemPrompt,
        provider_type: providerType,
        local_model: providerType === 'local' ? localModel : null,
        rag_enabled: ragEnabled,
      });
      fetchAgents();
      // Reset form or notify user
      alert('Agent created successfully!');
    } catch (error) {
      console.error('Failed to save agent:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="py-10 max-w-4xl mx-auto animate-fade-in no-scrollbar">
      <div className="mb-12">
        <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-3">
          Persona <span className="premium-gradient-text">Architect</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-lg font-medium">
          Define specialized neural agents with custom objectives and knowledge grounding.
        </p>
      </div>
      
      <Card className="glass-card p-10 border-none relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
        <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2">
          <span className="h-8 w-1 bg-blue-600 rounded-full"></span>
          Neural Blueprint
        </h2>

        <div className="space-y-8">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Agent Nomenclature</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-gray-900 placeholder-gray-300"
              placeholder="e.g. Quantitative Analyst"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Subject Matter/Purpose</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-gray-900"
              rows={2}
              placeholder="What specialization does this agent possess?"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Core Directives (System Prompt)</label>
            <textarea 
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-xs text-blue-600 bg-blue-50/30 border-blue-100"
              rows={6}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-white/50 rounded-2xl border border-white/80">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Neural Engine Type</label>
              <div className="flex gap-4">
                <button 
                  onClick={() => setProviderType('local')}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-black tracking-widest uppercase transition-all ${
                    providerType === 'local' 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  Local
                </button>
                <button 
                  onClick={() => setProviderType('cloud')}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-black tracking-widest uppercase transition-all ${
                    providerType === 'cloud' 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  Cloud
                </button>
              </div>
            </div>

            <div className={`p-6 bg-white/50 rounded-2xl border transition-all ${ragEnabled ? 'border-green-500 bg-green-50/30' : 'border-white/80'}`}>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">RAG Protocol</label>
              <div 
                className="flex items-center justify-between cursor-pointer group"
                onClick={() => setRagEnabled(!ragEnabled)}
              >
                <span className={`text-xs font-black tracking-widest uppercase ${ragEnabled ? 'text-green-600' : 'text-gray-400'}`}>
                  {ragEnabled ? 'Neural Grounding Active' : 'Disable Grounding'}
                </span>
                <div className={`w-12 h-6 rounded-full transition-all relative ${ragEnabled ? 'bg-green-500' : 'bg-gray-200'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${ragEnabled ? 'left-7' : 'left-1'}`}></div>
                </div>
              </div>
            </div>
          </div>

          {providerType === 'local' && (
            <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 animate-slide-up">
              <label className="block text-[10px] font-black text-blue-500 uppercase tracking-widest mb-4">Target Neural Node</label>
              <select 
                value={localModel}
                onChange={(e) => setLocalModel(e.target.value)}
                className="w-full bg-white border border-blue-100 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer font-bold text-gray-900"
              >
                <option value="">Awaiting Node Selection...</option>
                {localModels.map((m: any) => (
                  <option key={m.id} value={m.id}>{m.ollama_name} (Local)</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-6">
            <Button 
              size="lg"
              className="w-full py-5 shadow-2xl shadow-blue-500/20 hover:scale-[1.01] transition-transform text-xs font-black tracking-[0.2em] uppercase"
              onClick={handleSave} 
              isLoading={isSaving}
            >
              Construct Persona
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
