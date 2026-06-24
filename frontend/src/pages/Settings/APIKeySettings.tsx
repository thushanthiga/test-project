import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const APIKeySettings: React.FC = () => {
  const [keys, setKeys] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newKey, setNewKey] = useState({ provider: 'openai', label: '', key: '' });

  const fetchKeys = async () => {
    setIsLoading(true);
    try {
      const data = await api.get('/llm/keys/');
      setKeys(data);
    } catch (error) {
      console.error('Failed to fetch keys:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleAddKey = async () => {
    try {
      await api.post('/llm/keys/', newKey);
      setNewKey({ provider: 'openai', label: '', key: '' });
      fetchKeys();
    } catch (error) {
      console.error('Failed to add key:', error);
    }
  };

  const handleDeleteKey = async (id: string) => {
    try {
      await api.delete(`/llm/keys/${id}/`);
      fetchKeys();
    } catch (error) {
      console.error('Failed to delete key:', error);
    }
  };

  if (isLoading && keys.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
        <div className="h-20 w-20 border-t-4 border-l-4 border-blue-600 rounded-full animate-spin"></div>
        <p className="mt-6 text-gray-500 font-black tracking-widest uppercase text-xs">Securing Vault Keys...</p>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto animate-fade-in no-scrollbar">
      <div className="mb-12">
        <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-3">
          Neural <span className="premium-gradient-text">Credentials</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-lg font-medium">
          Manage your cloud intelligence provider keys locally and securely.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <Card className="glass-card p-10 border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
          <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2">
            <span className="h-8 w-1 bg-blue-600 rounded-full"></span>
            Establish Link
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Provider</label>
              <select 
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer font-bold text-gray-900"
                value={newKey.provider}
                onChange={(e) => setNewKey({...newKey, provider: e.target.value})}
              >
                <option value="openai">OpenAI Neural Engine</option>
                <option value="anthropic">Anthropic Claude</option>
                <option value="cohere">Cohere Intelligence</option>
                <option value="custom">Custom (OpenAI Compatible)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Internal Identifier</label>
              <input 
                type="text" 
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold placeholder-gray-300"
                value={newKey.label}
                onChange={(e) => setNewKey({...newKey, label: e.target.value})}
                placeholder="e.g. Master Production Key"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Access Fragment (Encrypted)</label>
              <input 
                type="password" 
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold"
                value={newKey.key}
                onChange={(e) => setNewKey({...newKey, key: e.target.value})}
                placeholder="••••••••••••••••••••"
              />
            </div>
            <Button className="w-full py-4 shadow-xl shadow-blue-500/20 hover:scale-[1.02] transition-transform" onClick={handleAddKey}>
              Save Credential
            </Button>
          </div>
        </Card>

        <Card className="glass-card p-10 border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
          <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-2">
            <span className="h-8 w-1 bg-purple-600 rounded-full"></span>
            Active Registries
          </h2>
          
          <div className="space-y-4 max-h-[400px] overflow-auto no-scrollbar">
            {keys.length === 0 ? (
              <div className="text-center py-20 animate-fade-in">
                <div className="h-16 w-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto mb-4">
                   <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                   </svg>
                </div>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No keys active</p>
              </div>
            ) : (
              keys.map((k) => (
                <div key={k.id} className="flex items-center justify-between p-6 bg-white/50 rounded-2xl border border-white/80 group/item hover:bg-white transition-all shadow-sm">
                  <div>
                    <h4 className="font-black text-gray-900 capitalize text-lg">{k.provider}</h4>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{k.label}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteKey(k.id)} className="text-gray-400 hover:text-red-500 hover:bg-red-50 py-2 px-4 font-bold uppercase tracking-widest text-[9px]">
                    Revoke
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
