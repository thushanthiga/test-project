import React, { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { Card } from '../../components/ui/Card';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/core/dashboard-stats/').then(setStats).catch(console.error);
  }, []);

  if (!stats) return (
    <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
      <div className="h-20 w-20 border-t-4 border-l-4 border-blue-600 rounded-full animate-spin"></div>
      <p className="mt-6 text-gray-500 font-black tracking-widest uppercase text-xs">Syncing Intelligence Stats...</p>
    </div>
  );

  return (
    <div className="py-10 max-w-7xl mx-auto animate-fade-in no-scrollbar">
      <div className="mb-12">
        <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-3">
          Dashboard <span className="premium-gradient-text">Overview</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-lg font-medium">
          Unified command center for your intelligence nodes and data clusters.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
        <StatCard label="LLM Catalog" value={stats.total_models} subtext="Global library" color="blue" />
        <StatCard label="Local Nodes" value={stats.downloaded_models} subtext="Active & ready" color="purple" />
        <StatCard label="Data Clusters" value={stats.documents_indexed} subtext="Knowledge shards" color="green" />
        <StatCard label="Neural Agents" value={stats.active_agents} subtext="Configured units" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <Card className="glass-card p-10 border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
          <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
            <span className="h-8 w-1 bg-blue-600 rounded-full"></span>
            Operational Protocol
          </h2>
          <p className="text-gray-600 mb-8 leading-relaxed font-medium">Welcome to your private AI environment. Ground your agents in specialized knowledge using deterministic RAG.</p>
          <div className="space-y-4">
            <ProtocolItem label="Sync local or remote document libraries" />
            <ProtocolItem label="Instantiate agents with custom instructions" />
            <ProtocolItem label="Execute queries across knowledge graphs" />
          </div>
        </Card>

        <Card className="glass-card p-10 border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
          <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
            <span className="h-8 w-1 bg-green-500 rounded-full"></span>
            System Latency & Status
          </h2>
          <div className="space-y-4">
            <StatusRow label="Central Backend" status="Operational" color="green" />
            <StatusRow label="Local LLM Engine (Ollama)" status="Connected" color="blue" />
            <StatusRow label="Sync Sessions" status={`${stats.conversations} Active`} color="gray" />
          </div>
        </Card>
      </div>
    </div>
  );
};

const ProtocolItem: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex items-center gap-4 group">
    <div className="h-2 w-2 rounded-full bg-blue-500/30 group-hover:bg-blue-600 transition-colors"></div>
    <span className="text-sm font-semibold text-gray-700">{label}</span>
  </div>
);

const StatusRow: React.FC<{ label: string; status: string; color: string }> = ({ label, status, color }) => (
  <div className="flex justify-between items-center py-4 border-b border-gray-100 last:border-0">
    <span className="text-sm font-bold text-gray-600 uppercase tracking-widest">{label}</span>
    <span className={`text-[10px] px-3 py-1 bg-${color}-50 text-${color}-600 rounded-full font-black tracking-widest uppercase border border-${color}-100`}>
      {status}
    </span>
  </div>
);

const StatCard: React.FC<{ label: string; value: number; subtext: string; color: string }> = ({ label, value, subtext, color }) => (
  <Card className="glass-card p-8 border-none group">
    <div className={`h-10 w-10 bg-${color}-50 rounded-xl flex items-center justify-center mb-6 text-${color}-600 group-hover:bg-${color}-600 group-hover:text-white transition-all duration-300`}>
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    </div>
    <p className={`text-[10px] font-black uppercase tracking-[0.2em] text-${color}-600/70 mb-2`}>{label}</p>
    <p className="text-5xl font-black text-gray-900 mb-2 tracking-tighter">{value}</p>
    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{subtext}</p>
  </Card>
);
