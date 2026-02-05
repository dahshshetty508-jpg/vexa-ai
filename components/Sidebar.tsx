
import React from 'react';
import { 
  MessageSquare, 
  Sparkles, 
  Mic2, 
  Settings as SettingsIcon,
  LayoutGrid
} from 'lucide-react';
import { AppMode } from '../types';

interface SidebarProps {
  activeMode: AppMode;
  setActiveMode: (mode: AppMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeMode, setActiveMode }) => {
  const menuItems = [
    { id: 'chat', label: 'Chat', icon: MessageSquare, description: 'Text, Code & Reasoning' },
    { id: 'creative', label: 'Creative', icon: Sparkles, description: 'Image & Video Studio' },
    { id: 'live', label: 'Live API', icon: Mic2, description: 'Real-time Voice' },
  ];

  return (
    <aside className="w-64 flex flex-col bg-slate-950 border-r border-slate-800">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <LayoutGrid className="text-white w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          OmniNexus
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveMode(item.id as AppMode)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeMode === item.id 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-[0_0_20px_rgba(37,99,235,0.1)]' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${activeMode === item.id ? 'text-blue-500' : 'text-slate-500'}`} />
            <div className="text-left">
              <p className="font-medium text-sm">{item.label}</p>
              <p className="text-[10px] opacity-60 leading-tight">{item.description}</p>
            </div>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={() => setActiveMode('settings')}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
            activeMode === 'settings' 
              ? 'bg-slate-800 text-white' 
              : 'text-slate-400 hover:bg-slate-900'
          }`}
        >
          <SettingsIcon className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
