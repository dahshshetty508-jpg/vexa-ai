
import React from 'react';
import { 
  Shield, 
  Key, 
  Cpu, 
  Database,
  ExternalLink
} from 'lucide-react';

const Settings: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-y-auto p-12">
      <div className="max-w-3xl mx-auto w-full space-y-12">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">Platform Configuration</h1>
          <p className="text-slate-400">Manage your OmniNexus preferences and API connections.</p>
        </header>

        <section className="space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            Active Intelligence
          </h2>
          <div className="grid gap-4">
            <div className="p-5 bg-slate-800 border border-slate-700 rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-100">Primary Core</p>
                <p className="text-sm text-slate-400">Gemini 3 Pro Preview (Experimental)</p>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full uppercase">Operational</span>
            </div>
            <div className="p-5 bg-slate-800 border border-slate-700 rounded-2xl flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-100">Creative Engine</p>
                <p className="text-sm text-slate-400">Veo 3.1 & Gemini 2.5 Flash Image</p>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full uppercase">Operational</span>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Key className="w-4 h-4" />
            Security & Authentication
          </h2>
          <div className="p-6 bg-slate-800 border border-slate-700 rounded-3xl space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="font-bold">API Key Selection</p>
                <p className="text-sm text-slate-400 mb-4">You are using the project-assigned API key. Some features may require a custom billing-enabled key.</p>
                <button 
                  onClick={() => (window as any).aistudio?.openSelectKey()}
                  className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-medium transition-colors"
                >
                  Change Provider Key
                </button>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-700">
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-blue-400 text-sm flex items-center gap-1.5 hover:underline">
                View billing documentation <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Database className="w-4 h-4" />
            Storage
          </h2>
          <div className="p-5 bg-slate-800/50 border border-dashed border-slate-700 rounded-2xl text-center">
            <p className="text-sm text-slate-500 italic">Conversation history is currently stored locally in your browser session.</p>
          </div>
        </section>

        <footer className="pt-10 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
          <p>© 2025 OmniNexus Intelligent Systems</p>
          <p>Version 2.5.0-Preview</p>
        </footer>
      </div>
    </div>
  );
};

export default Settings;
