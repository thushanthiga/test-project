import React, { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../../store/chatStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const ChatPage: React.FC = () => {
  const { agents, conversations, currentConversation, messages, isStreaming, fetchAgents, fetchConversations, setCurrentConversation, sendMessage, createConversation } = useChatStore();
  const [input, setInput] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState('');
  const [newChatTitle, setNewChatTitle] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAgents();
    fetchConversations();
  }, [fetchAgents, fetchConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (input.trim() && currentConversation && !isStreaming) {
      sendMessage(currentConversation.id, input);
      setInput('');
    }
  };

  const handleCreateChat = async () => {
    if (selectedAgent && newChatTitle.trim()) {
      await createConversation(selectedAgent, newChatTitle);
      setShowNewChatModal(false);
      setSelectedAgent('');
      setNewChatTitle('');
    }
  };

  return (
    <div className="flex h-full bg-transparent overflow-hidden rounded-3xl relative animate-fade-in no-scrollbar">
      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-6">
          <Card className="w-full max-w-xl p-10 glass-card border-none shadow-2xl" title="Initialize Session">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-widest">Select Intelligence</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer"
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                >
                  <option value="">Awaiting selection...</option>
                  {agents.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-widest">Session Label</label>
                <input 
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={newChatTitle}
                  onChange={(e) => setNewChatTitle(e.target.value)}
                  placeholder="e.g. Deep Research Phase 1"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button variant="ghost" className="flex-1 py-4 hover:bg-gray-100" onClick={() => setShowNewChatModal(false)}>Abort</Button>
                <Button className="flex-1 py-4 shadow-xl shadow-blue-500/20" onClick={handleCreateChat} disabled={!selectedAgent || !newChatTitle.trim()}>Engage</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Sidebar for Conversations */}
      <div className="w-80 glass-card m-0 mr-4 flex flex-col border-none shadow-sm">
        <div className="p-6">
          <Button className="w-full py-4 shadow-lg shadow-blue-500/10 hover:scale-[1.02] transition-transform text-[10px] font-black tracking-widest uppercase" onClick={() => setShowNewChatModal(true)}>
            + NEW SESSION
          </Button>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-2 no-scrollbar">
          {conversations.map(c => (
            <button 
              key={c.id} 
              onClick={() => setCurrentConversation(c)}
              className={`w-full text-left p-4 rounded-2xl transition-all group ${
                currentConversation?.id === c.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 translate-x-1' 
                  : 'hover:bg-white/50 text-gray-600'
              }`}
            >
              <p className="font-bold truncate text-sm mb-1">{c.title}</p>
              <p className={`text-[10px] font-black uppercase tracking-widest truncate ${
                currentConversation?.id === c.id ? 'text-blue-100/80' : 'text-gray-400 group-hover:text-blue-500'
              }`}>
                {c.agent.name}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass-card border-none shadow-sm overflow-hidden">
        <div className="flex-1 overflow-auto p-8 space-y-8 no-scrollbar bg-white/30">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 animate-fade-in opacity-50">
               <div className="h-20 w-20 bg-blue-100 rounded-3xl flex items-center justify-center text-blue-500 mb-6">
                 <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                 </svg>
               </div>
               <h3 className="text-2xl font-black text-gray-900 mb-2">Awaiting Commands</h3>
               <p className="text-gray-500 font-medium max-w-sm">Synchronize with your agent and begin the neural exchange.</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`max-w-3xl px-6 py-5 rounded-3xl shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-blue-500/20' 
                    : 'bg-white/80 border border-white/50 text-gray-900 backdrop-blur-sm'
                }`}>
                  <p className={`text-[9px] font-black uppercase tracking-[0.2em] mb-3 opacity-60 ${
                    m.role === 'user' ? 'text-blue-50' : 'text-blue-600'
                  }`}>
                    {m.role === 'user' ? 'Direct Input' : 'Neural Response'}
                  </p>
                  <div className="prose prose-sm font-medium leading-relaxed whitespace-pre-wrap">{m.content}</div>
                  {m.sources && m.sources.length > 0 && (
                    <div className={`mt-5 pt-4 border-t space-y-2 ${
                      m.role === 'user' ? 'border-white/10' : 'border-gray-100'
                    }`}>
                      <p className={`text-[8px] font-black uppercase tracking-[0.2em] ${
                         m.role === 'user' ? 'text-white/40' : 'text-gray-400'
                      }`}>Verified Citations</p>
                      <div className="flex flex-wrap gap-2">
                        {m.sources.map((s: any, j: number) => (
                          <span key={j} className={`text-[9px] px-2 py-1 rounded-md font-bold italic ${
                            m.role === 'user' ? 'bg-white/10 text-white/80' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {s.document_title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-8 bg-white/50 border-t border-white/20">
          <div className="max-w-4xl mx-auto flex gap-4 items-end bg-white p-2 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-white">
            <textarea 
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Inject command into workspace..."
              className="flex-1 resize-none bg-transparent border-none p-4 focus:ring-0 text-sm font-semibold text-gray-900 placeholder-gray-400 no-scrollbar"
            />
            <button 
              onClick={handleSend} 
              disabled={!currentConversation || isStreaming}
              className={`h-12 w-12 rounded-full flex items-center justify-center transition-all ${
                !currentConversation || isStreaming 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:scale-105 active:scale-95'
              }`}
            >
              <svg className="w-5 h-5 translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar for Agent Details */}
      <div className="w-80 glass-card m-0 ml-4 p-8 flex flex-col border-none shadow-sm overflow-hidden">
        {currentConversation ? (
          <div className="space-y-10 animate-fade-in">
            <div className="text-center">
              <div className="h-24 w-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-[2.5rem] mx-auto flex items-center justify-center text-blue-600 mb-6 shadow-sm border-4 border-white">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-black text-gray-900">{currentConversation.agent.name}</h3>
              <p className="text-[10px] font-black text-blue-500 tracking-[0.2em] uppercase mt-2">Active Specialist</p>
            </div>

            <div className="space-y-6">
              <div className="p-5 bg-white/50 rounded-2xl border border-white/50">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3">Model Engine</p>
                <div className="flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                   <span className="text-sm font-bold text-gray-700">{currentConversation.agent.llm_model}</span>
                </div>
              </div>

              {currentConversation.agent.rag_enabled && (
                 <div className="p-5 bg-green-500 text-white rounded-2xl shadow-lg shadow-green-500/20">
                  <p className="text-[9px] font-black uppercase tracking-widest mb-2 opacity-80">RAG PROTOCOL</p>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-white/20 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <span className="text-xs font-black tracking-wide">Knowledge Enabled</span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="pt-6 border-t border-gray-100">
               <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-4">Neural Complexity</p>
               <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                 <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
               </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center opacity-30">
            <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs font-black tracking-widest uppercase">Awaiting Neural Link</p>
          </div>
        )}
      </div>
    </div>
  );
};
