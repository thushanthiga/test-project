import { useState, useEffect } from "react";
import "./App.css";
import { Layout } from "./components/Layout";
import { ModelManager } from "./pages/Models/ModelManager";
import { APIKeySettings } from "./pages/Settings/APIKeySettings";
import { DocumentLibrary } from "./pages/Documents/DocumentLibrary";
import { ChatPage } from "./pages/Chat/ChatPage";
import { AgentBuilder } from "./pages/Chat/AgentBuilder";
import { Dashboard } from "./pages/Dashboard/Dashboard";
import { WorkspaceGallery } from "./pages/Workspaces/WorkspaceGallery";
import { useWorkspaceStore } from "./store/workspaceStore";

function App() {
  const { currentWorkspace } = useWorkspaceStore();
  const [activePage, setActivePage] = useState('dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setActivePage(hash);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSetPage = (page: string) => {
    setActivePage(page);
    window.location.hash = page;
  };

  // Direct to workspace selection if no workspace is active
  if (!currentWorkspace) {
    return (
      <div className="min-h-screen bg-transparent no-scrollbar overflow-y-auto">
        <WorkspaceGallery />
      </div>
    );
  }

  const renderPage = () => {
    switch(activePage) {
      case 'dashboard': return <Dashboard />;
      case 'models': return <ModelManager />;
      case 'documents': return <DocumentLibrary />;
      case 'chat': return <ChatPage />;
      case 'agent-builder': return <AgentBuilder />;
      case 'settings': return <APIKeySettings />;
      case 'workspaces': return <WorkspaceGallery />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout activePage={activePage} setPage={handleSetPage}>
      <div className="animate-fade-in no-scrollbar h-full">
        {renderPage()}
      </div>
    </Layout>
  );
}

export default App;
