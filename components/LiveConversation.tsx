
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Mic, 
  MicOff, 
  Activity, 
  Volume2, 
  History,
  Info,
  Waves
} from 'lucide-react';
import { GoogleGenAI, Modality } from '@google/genai';

const LiveConversation: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcriptions, setTranscriptions] = useState<string[]>([]);
  const [currentTranscription, setCurrentTranscription] = useState('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const startSession = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
            setIsActive(true);
          },
          onmessage: async (message) => {
            // Audio Output
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              const decoded = decode(audioData);
              const buffer = await decodeAudioData(decoded, outputCtx, 24000, 1);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            // Transcription
            if (message.serverContent?.outputTranscription) {
              setCurrentTranscription(prev => prev + message.serverContent.outputTranscription.text);
            }
            if (message.serverContent?.turnComplete) {
              setTranscriptions(prev => [...prev, currentTranscription]);
              setCurrentTranscription('');
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error("Live Error:", e),
          onclose: () => setIsActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          outputAudioTranscription: {},
          systemInstruction: 'You are OmniNexus Voice, a helpful real-time AI assistant. Be concise, warm, and natural.'
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to start session:", err);
      alert("Microphone permission denied or connection failed.");
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsActive(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 p-8">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col gap-8">
        <header className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">Live Conversation</h1>
            <p className="text-sm text-slate-500">Low-latency, human-like voice interaction</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <Activity className="w-3 h-3 text-emerald-500" />
            Gemini 2.5 Native Audio
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center relative">
          {/* Animated Background Rings */}
          <div className={`absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none transition-all duration-1000 ${isActive ? 'scale-100 rotate-180' : 'scale-50 opacity-0'}`}>
             <div className="absolute w-[400px] h-[400px] border border-blue-500 rounded-full animate-ping" />
             <div className="absolute w-[300px] h-[300px] border border-indigo-500 rounded-full animate-ping [animation-delay:-0.5s]" />
          </div>

          <div className="z-10 text-center space-y-8">
            <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 relative ${
              isActive 
                ? 'bg-blue-600 shadow-[0_0_80px_rgba(37,99,235,0.4)] scale-110' 
                : 'bg-slate-900 border border-slate-800'
            }`}>
              {isActive ? (
                <div className="flex items-end gap-1.5">
                  <div className="w-2 bg-white rounded-full animate-[pulse_1s_infinite] h-8" />
                  <div className="w-2 bg-white rounded-full animate-[pulse_0.7s_infinite] h-12" />
                  <div className="w-2 bg-white rounded-full animate-[pulse_1.2s_infinite] h-16" />
                  <div className="w-2 bg-white rounded-full animate-[pulse_0.9s_infinite] h-12" />
                  <div className="w-2 bg-white rounded-full animate-[pulse_1.1s_infinite] h-8" />
                </div>
              ) : (
                <Mic className="w-16 h-16 text-slate-700" />
              )}
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-medium">
                {isActive ? 'Listening...' : 'Ready to talk?'}
              </h2>
              <button
                onClick={isActive ? stopSession : startSession}
                className={`px-10 py-4 rounded-2xl font-bold text-lg transition-all shadow-xl active:scale-95 ${
                  isActive 
                    ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white' 
                    : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-blue-500/20'
                }`}
              >
                {isActive ? 'End Call' : 'Start Session'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 h-48">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">
              <Waves className="w-3 h-3" />
              Real-time Transcription
            </div>
            <div className="flex-1 overflow-y-auto text-sm text-slate-300 italic">
              {isActive ? (currentTranscription || 'Speak now...') : 'Start session to see transcriptions.'}
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">
              <History className="w-3 h-3" />
              History
            </div>
            <div className="flex-1 overflow-y-auto text-xs text-slate-500 space-y-2">
              {transcriptions.map((t, i) => (
                <p key={i} className="pb-1 border-b border-slate-800/50">{t}</p>
              ))}
              {transcriptions.length === 0 && <p className="opacity-30">No history yet.</p>}
            </div>
          </div>
        </div>

        <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex gap-3 items-start">
          <Info className="w-4 h-4 text-blue-400 mt-0.5" />
          <p className="text-[10px] text-blue-300 leading-relaxed">
            The Live API uses advanced neural audio models for extremely low latency. It processes raw PCM data streams to provide natural-sounding dialogue.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LiveConversation;
