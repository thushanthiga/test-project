import React, { useEffect, useState } from 'react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface SetupStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  action?: string;
}

export const WorkspaceGallery: React.FC = () => {
  const { workspaces, fetchWorkspaces, setCurrentWorkspace, currentWorkspace, createWorkspace } = useWorkspaceStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newWs, setNewWs] = useState({ name: '', description: '' });
  const [showSetup, setShowSetup] = useState(false);
  const [createdWorkspace, setCreatedWorkspace] = useState<any>(null);

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const setupSteps: SetupStep[] = [
    {
      id: 'llm',
      title: 'Deploy Neural Nodes',
      description: 'Download and manage Ollama models for local AI processing',
      completed: false,
      action: 'Configure Nodes'
    },
    {
      id: 'api-keys',
      title: 'Configure API Keys',
      description: 'Set up API keys for cloud providers (OpenAI, Anthropic, etc.)',
      completed: false,
      action: 'Configure API Keys'
    },
    {
      id: 'documents',
      title: 'Secure Knowledge Vault',
      description: 'Add documents to build your knowledge base for RAG',
      completed: false,
      action: 'Access Vault'
    },
    {
      id: 'agent',
      title: 'Create Your First Agent',
      description: 'Build an AI agent with custom prompts and RAG capabilities',
      completed: false,
      action: 'Create Agent'
    },
    {
      id: 'chat',
      title: 'Initiate Neural Exchange',
      description: 'Begin conversations with your AI agents in a high-fidelity environment',
      completed: false,
      action: 'Start Exchange'
    }
  ];

  const handleCreate = async () => {
    if (!newWs.name) return;
    const ws = await createWorkspace(newWs.name, newWs.description);
    setCreatedWorkspace(ws);
    setIsModalOpen(false);
    setShowSetup(true);
    setNewWs({ name: '', description: '' });
  };

  const handleStepAction = (step: SetupStep) => {
    // Navigate to appropriate page based on step
    switch (step.id) {
      case 'llm':
        window.location.hash = 'models';
        break;
      case 'api-keys':
        window.location.hash = 'settings';
        break;
      case 'documents':
        window.location.hash = 'documents';
        break;
      case 'agent':
        window.location.hash = 'agent-builder';
        break;
      case 'chat':
        window.location.hash = 'chat';
        break;
    }
  };

  if (showSetup && createdWorkspace) {
    return (
      <div className="p-8 max-w-4xl mx-auto animate-fade-in">
        <div className="mb-12">
          <Button variant="ghost" onClick={() => setShowSetup(false)} className="mb-6 hover:translate-x-[-4px] transition-transform">
            ← Back to Workspaces
          </Button>
          <h1 className="text-5xl font-extrabold tracking-tight mb-4">
            Welcome to <span className="premium-gradient-text">{createdWorkspace.name}</span>
          </h1>
          <p className="text-xl text-gray-500">Let's get your workspace configured and ready to use.</p>
        </div>

        <div className="space-y-8">
          <Card className="glass-card p-8 border-none" title="Setup Checklist">
            <p className="text-gray-600 mb-8">Follow these steps to unlock the full potential of your workspace:</p>
            
            <div className="space-y-4">
              {setupSteps.map((step, index) => (
                <div key={step.id} className="flex items-center justify-between p-5 bg-white/50 rounded-xl border border-white/20 hover:bg-white/80 transition-colors">
                  <div className="flex items-center gap-5">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm ${
                      step.completed ? 'bg-green-500 text-white' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {step.completed ? '✓' : index + 1}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{step.title}</h3>
                      <p className="text-sm text-gray-500">{step.description}</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant={step.completed ? 'outline' : 'primary'}
                    onClick={() => handleStepAction(step)}
                    disabled={step.completed}
                  >
                    {step.completed ? 'Completed' : step.action}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="glass-card p-6 border-none bg-blue-50/50">
              <h3 className="text-lg font-bold text-blue-900 mb-3 text-center">Quick Documents</h3>
              <p className="text-blue-700/80 mb-6 text-sm">
                Upload your files immediately to start building your private knowledge base.
              </p>
              <Button className="w-full shadow-lg shadow-blue-500/20" onClick={() => window.location.hash = 'documents'}>
                Upload Documents
              </Button>
            </Card>
            <Card className="glass-card p-6 border-none bg-purple-50/50">
              <h3 className="text-lg font-bold text-purple-900 mb-3 text-center">New AI Agent</h3>
              <p className="text-purple-700/80 mb-6 text-sm">
                Define your agent's personality and instructions for better results.
              </p>
              <Button variant="outline" className="w-full border-purple-200 hover:bg-purple-100" onClick={() => window.location.hash = 'agent-builder'}>
                Create Agent
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-12 max-w-7xl mx-auto animate-fade-in no-scrollbar">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-3">
            Your <span className="premium-gradient-text">Workspaces</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-lg font-medium">
            Centralized hubs for your documents, models, and custom AI agents.
          </p>
        </div>
        <Button size="lg" className="shadow-xl shadow-blue-500/20 hover:scale-105 transition-transform" onClick={() => setIsModalOpen(true)}>
          Create New Workspace
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {workspaces.map((ws) => (
          <Card 
            key={ws.id} 
            className={`glass-card cursor-pointer p-8 group border-2 ${
              currentWorkspace?.id === ws.id ? 'border-blue-500/50' : 'border-white/20'
            }`}
            onClick={() => setCurrentWorkspace(ws)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              {currentWorkspace?.id === ws.id && (
                <span className="bg-blue-600 text-white text-[10px] px-3 py-1 rounded-full font-black tracking-widest uppercase">ACTIVE</span>
              )}
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{ws.name}</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed line-clamp-2">
              {ws.description || 'Powering intelligence with specialized data and models.'}
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 00-2 2z" />
              </svg>
              {new Date(ws.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </Card>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <Card className="w-full max-w-xl p-10 glass-card border-none shadow-2xl" title="Build Your Workspace">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Namespace</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={newWs.name}
                  onChange={(e) => setNewWs({...newWs, name: e.target.value})}
                  placeholder="e.g. Legal Research Assistant"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Briefing</label>
                <textarea 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  rows={4}
                  value={newWs.description}
                  onChange={(e) => setNewWs({...newWs, description: e.target.value})}
                  placeholder="What's the primary focus of this workspace?"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button variant="ghost" className="flex-1 hover:bg-gray-100 py-4" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button className="flex-1 py-4 shadow-xl shadow-blue-500/20" onClick={handleCreate}>Construct Workspace</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
