
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import CreativeStudio from './components/CreativeStudio';
import LiveConversation from './components/LiveConversation';
import Settings from './components/Settings';
import { AppMode, AIModelType } from './types';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>('chat');
  const [selectedModel, setSelectedModel] = useState<AIModelType>(AIModelType.CHAT_PRO);
  const [hasKey, setHasKey] = useState<boolean>(false);

  useEffect(() => {
    // Check for Veo-required API key if window.aistudio is available
    if (typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
      (window as any).aistudio.hasSelectedApiKey().then((result: boolean) => {
        setHasKey(result);
      });
    } else {
      // In non-aistudio environments, assume process.env.API_KEY is handled
      setHasKey(true);
    }
  }, []);

  const handleOpenKeyPicker = async () => {
    if (typeof (window as any).aistudio?.openSelectKey === 'function') {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true); // Assume success per guidelines
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden">
      <Sidebar 
        activeMode={activeMode} 
        setActiveMode={setActiveMode} 
      />
      
      <main className="flex-1 relative flex flex-col h-full overflow-hidden">
        {!hasKey && activeMode === 'creative' && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm">
            <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-2xl max-w-md text-center">
              <h2 className="text-2xl font-bold mb-4">Premium Model Access</h2>
              <p className="text-slate-400 mb-6">
                Creative tools and high-quality generation require a selected API key from a paid GCP project.
              </p>
              <button 
                onClick={handleOpenKeyPicker}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-blue-500/20"
              >
                Select API Key
              </button>
              <p className="mt-4 text-xs text-slate-500">
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-slate-300">
                  Read more about billing and API keys
                </a>
              </p>
            </div>
          </div>
        )}

        {activeMode === 'chat' && (
          <ChatInterface selectedModel={selectedModel} onModelChange={setSelectedModel} />
        )}
        
        {activeMode === 'creative' && (
          <CreativeStudio />
        )}
        
        {activeMode === 'live' && (
          <LiveConversation />
        )}
        
        {activeMode === 'settings' && (
          <Settings />
        )}
      </main>
    </div>
  );
};

export default App;
