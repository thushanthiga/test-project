import React from 'react';

interface SidebarItemProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ label, icon, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-all rounded-xl mb-1 group ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
        : 'text-gray-500 hover:bg-white/50 hover:text-blue-600'
    }`}
  >
    <span className={`${active ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'} transition-colors`}>
      {icon}
    </span>
    {label}
  </button>
);

export const Layout: React.FC<{ children: React.ReactNode; activePage: string; setPage: (p: string) => void }> = ({ 
  children, 
  activePage, 
  setPage 
}) => {
  return (
    <div className="flex h-screen bg-transparent overflow-hidden">
      <aside className="w-72 glass-card m-4 mr-0 flex flex-col p-6 border-none">
        <div className="flex items-center gap-3 mb-10 px-2 py-4">
          <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg">L</div>
          <div>
            <span className="text-xl font-black text-gray-900 tracking-tighter block leading-none">LLM</span>
            <span className="text-[10px] font-black text-blue-500 tracking-[0.2em] uppercase">Desktop</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarItem 
            label="Dashboard" 
            active={activePage === 'dashboard'} 
            onClick={() => setPage('dashboard')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
          />
          <SidebarItem 
            label="Neural Exchange" 
            active={activePage === 'chat'} 
            onClick={() => setPage('chat')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>}
          />
          <SidebarItem 
            label="Knowledge Vault" 
            active={activePage === 'documents'} 
            onClick={() => setPage('documents')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          />
          <SidebarItem 
            label="Agent Builder" 
            active={activePage === 'agent-builder'} 
            onClick={() => setPage('agent-builder')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>}
          />
        </nav>

        <div className="pt-6 mt-6 border-t border-gray-100/50 space-y-2">
          <SidebarItem 
            label="Neural Nodes" 
            active={activePage === 'models'} 
            onClick={() => setPage('models')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.691.31a2 2 0 00-1.132 1.847v4.148h-4v-4.148a2 2 0 00-1.132-1.847l-.691-.31a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547V10a2 2 0 012-2h14a2 2 0 012 2v5.428z" /></svg>}
          />
          <SidebarItem 
            label="Settings" 
            active={activePage === 'settings'} 
            onClick={() => setPage('settings')}
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          />
          <button 
            onClick={() => setPage('workspaces')}
            className="w-full flex items-center justify-center gap-2 px-4 py-4 mt-4 text-xs font-black tracking-widest text-blue-600 bg-blue-50/50 hover:bg-blue-100 transition-colors rounded-xl uppercase"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
            Switch Workspace
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-4 md:p-8 no-scrollbar">
        {children}
      </main>
    </div>
  );
};
