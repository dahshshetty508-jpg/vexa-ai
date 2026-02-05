
import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Zap, 
  Brain, 
  Globe, 
  MapPin, 
  Code,
  Trash2,
  Share2,
  Copy
} from 'lucide-react';
import { AIModelType, Message } from '../types';
import { GoogleGenAI } from '@google/genai';

interface ChatInterfaceProps {
  selectedModel: AIModelType;
  onModelChange: (model: AIModelType) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ selectedModel, onModelChange }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const tools: any[] = [];
      if (useSearch) tools.push({ googleSearch: {} });
      if (useMaps) tools.push({ googleMaps: {} });

      // Build context from history
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: [...history, { role: 'user', parts: [{ text: userMessage.content }] }],
        config: {
          tools: tools.length > 0 ? tools : undefined,
          thinkingConfig: selectedModel === AIModelType.CHAT_PRO ? { thinkingBudget: 32768 } : undefined,
          systemInstruction: "You are OmniNexus, an advanced AI hub. You can mimic the reasoning of Llama (concise), ChatGPT (structured), or Claude (nuanced) if asked, but your core engine is Gemini 3. Provide accurate, helpful, and safe information. If using search/maps, cite sources.",
        }
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text || "No response generated.",
        timestamp: Date.now(),
        metadata: {
          grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
        }
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Error: Failed to generate response. Please check your connection or API status.",
        timestamp: Date.now(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900">
      {/* Header */}
      <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-800 p-1 rounded-lg">
            <button 
              onClick={() => onModelChange(AIModelType.CHAT_PRO)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all text-xs font-medium ${selectedModel === AIModelType.CHAT_PRO ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Brain className="w-3.5 h-3.5" />
              Intelligence (Pro)
            </button>
            <button 
              onClick={() => onModelChange(AIModelType.CHAT_FLASH)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-all text-xs font-medium ${selectedModel === AIModelType.CHAT_FLASH ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Zap className="w-3.5 h-3.5" />
              Speed (Flash)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setUseSearch(!useSearch)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-medium ${useSearch ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
          >
            <Globe className="w-3.5 h-3.5" />
            Web Search
          </button>
          <button 
            onClick={() => setUseMaps(!useMaps)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-medium ${useMaps ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Maps
          </button>
          <div className="w-px h-6 bg-slate-700 mx-1" />
          <button 
            onClick={() => setMessages([])}
            className="p-2 text-slate-500 hover:text-red-400 transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-40 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Welcome to OmniNexus Chat</h3>
            <p className="text-sm">
              I can help with coding, creative writing, research, and data analysis.
              Enable Web Search or Maps for real-time grounding.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-4 max-w-4xl mx-auto ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-slate-700' : 'bg-blue-600 shadow-lg shadow-blue-500/20'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`group relative flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-slate-800 text-slate-100 rounded-tr-none' 
                    : 'bg-slate-800/50 text-slate-200 border border-slate-700/50 rounded-tl-none'
                }`}>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  
                  {msg.metadata?.grounding?.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2">Sources & References</p>
                      <div className="flex flex-wrap gap-2">
                        {msg.metadata.grounding.map((chunk: any, i: number) => {
                          const uri = chunk.web?.uri || chunk.maps?.uri;
                          const title = chunk.web?.title || chunk.maps?.title || 'Source';
                          if (!uri) return null;
                          return (
                            <a 
                              key={i} 
                              href={uri} 
                              target="_blank" 
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-700/50 hover:bg-slate-700 rounded-md text-[11px] text-blue-400 transition-colors"
                            >
                              <Globe className="w-3 h-3" />
                              {title.length > 25 ? title.substring(0, 25) + '...' : title}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1 hover:text-blue-400" onClick={() => navigator.clipboard.writeText(msg.content)}>
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1 hover:text-blue-400">
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex gap-4 max-w-4xl mx-auto">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-800/30 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-700/50 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-gradient-to-t from-slate-900 via-slate-900 to-transparent">
        <form 
          onSubmit={handleSendMessage}
          className="max-w-4xl mx-auto relative group"
        >
          <div className="absolute inset-0 bg-blue-500/5 rounded-2xl blur-xl group-focus-within:bg-blue-500/10 transition-all" />
          <div className="relative flex flex-col bg-slate-800 border border-slate-700 rounded-2xl shadow-xl overflow-hidden focus-within:border-blue-500/50 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask anything... (Shift+Enter for new line)"
              className="w-full bg-transparent px-4 py-4 text-slate-100 placeholder:text-slate-500 focus:outline-none resize-none min-h-[60px] max-h-[200px]"
              rows={1}
            />
            <div className="flex items-center justify-between px-3 py-2 bg-slate-800/80 border-t border-slate-700/50">
              <div className="flex gap-1">
                <button type="button" className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-all" title="Add Image">
                  <Bot className="w-4 h-4" />
                </button>
                <button type="button" className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-all" title="Code snippet">
                  <Code className="w-4 h-4" />
                </button>
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`p-2 rounded-xl transition-all ${
                  !input.trim() || isLoading 
                    ? 'text-slate-600 bg-slate-700/50 cursor-not-allowed' 
                    : 'text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/20 active:scale-95'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </form>
        <p className="text-[10px] text-center text-slate-600 mt-4 uppercase tracking-widest font-medium">
          Powered by Gemini 3 Reasoning Engine • Multi-Modal Architecture
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
