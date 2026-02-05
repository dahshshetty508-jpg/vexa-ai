
import React, { useState } from 'react';
import { 
  Image as ImageIcon, 
  Video, 
  Sparkles, 
  ArrowRight, 
  Download, 
  RefreshCcw,
  Maximize2,
  Clock,
  Wand2
} from 'lucide-react';
import { GoogleGenAI, AIModelType } from '@google/genai';

interface GeneratedAsset {
  id: string;
  type: 'image' | 'video';
  url: string;
  prompt: string;
  timestamp: number;
}

const CreativeStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<'image' | 'video'>('image');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);

  const generateImage = async () => {
    setIsGenerating(true);
    setStatusMessage('Conceptualizing your vision...');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: { imageConfig: { aspectRatio: aspectRatio as any } }
      });

      let imageUrl = '';
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (imageUrl) {
        setAssets(prev => [{
          id: Date.now().toString(),
          type: 'image',
          url: imageUrl,
          prompt,
          timestamp: Date.now()
        }, ...prev]);
      }
    } catch (err) {
      console.error(err);
      alert('Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
    }
  };

  const generateVideo = async () => {
    setIsGenerating(true);
    setStatusMessage('Initializing Veo engine...');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio as any
        }
      });

      setStatusMessage('Rendering video frames (this may take a few minutes)...');
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 8000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      const blob = await response.blob();
      const videoUrl = URL.createObjectURL(blob);

      setAssets(prev => [{
        id: Date.now().toString(),
        type: 'video',
        url: videoUrl,
        prompt,
        timestamp: Date.now()
      }, ...prev]);
    } catch (err) {
      console.error(err);
      alert('Video generation failed.');
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden">
      <div className="p-8 max-w-6xl mx-auto w-full flex-1 overflow-y-auto space-y-10">
        <header className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-bold tracking-widest uppercase">
            <Sparkles className="w-3 h-3" />
            Creative Studio
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Generate Anything</h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Powered by Gemini Image and Veo Video engines. Turn your descriptions into high-fidelity visuals instantly.
          </p>
        </header>

        <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700/50 shadow-2xl space-y-6">
          <div className="flex gap-4 p-1 bg-slate-900 rounded-2xl w-fit">
            <button 
              onClick={() => setMode('image')}
              className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all font-medium ${mode === 'image' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <ImageIcon className="w-4 h-4" />
              Image
            </button>
            <button 
              onClick={() => setMode('video')}
              className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all font-medium ${mode === 'video' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Video className="w-4 h-4" />
              Video
            </button>
          </div>

          <div className="relative group">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'image' ? "A futuristic neon city with flying cars in Cyberpunk style..." : "A cinematic drone shot of misty mountains at sunrise..."}
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-all resize-none h-32"
            />
            <div className="absolute bottom-4 right-4 flex items-center gap-4">
              <select 
                value={aspectRatio} 
                onChange={(e) => setAspectRatio(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg text-xs px-2 py-1.5 focus:outline-none"
              >
                <option value="1:1">1:1 Square</option>
                <option value="16:9">16:9 Landscape</option>
                <option value="9:16">9:16 Portrait</option>
                <option value="4:3">4:3 Photo</option>
              </select>
              <button
                disabled={!prompt.trim() || isGenerating}
                onClick={mode === 'image' ? generateImage : generateVideo}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${
                  !prompt.trim() || isGenerating 
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-blue-500/30 active:scale-95'
                }`}
              >
                {isGenerating ? (
                  <RefreshCcw className="w-4 h-4 animate-spin" />
                ) : (
                  <Wand2 className="w-4 h-4" />
                )}
                {isGenerating ? 'Processing...' : `Generate ${mode === 'image' ? 'Image' : 'Video'}`}
              </button>
            </div>
          </div>
          
          {isGenerating && (
            <div className="flex flex-col items-center gap-4 py-10 text-center animate-pulse">
              <div className="w-16 h-1 bg-blue-500 rounded-full animate-progress" />
              <p className="text-blue-400 font-medium text-sm flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {statusMessage}
              </p>
            </div>
          )}
        </div>

        {assets.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Maximize2 className="w-5 h-5 text-slate-500" />
              Recent Generations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assets.map(asset => (
                <div key={asset.id} className="group relative bg-slate-800 rounded-3xl border border-slate-700/50 overflow-hidden shadow-xl hover:border-blue-500/50 transition-all">
                  {asset.type === 'image' ? (
                    <img src={asset.url} alt={asset.prompt} className="w-full aspect-[16/9] object-cover" />
                  ) : (
                    <video src={asset.url} controls className="w-full aspect-[16/9] object-cover" />
                  )}
                  <div className="p-4 space-y-2">
                    <p className="text-sm text-slate-300 line-clamp-2 italic">"{asset.prompt}"</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 uppercase tracking-wider font-bold">
                        {asset.type === 'image' ? <ImageIcon className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                        {asset.type} • {new Date(asset.timestamp).toLocaleTimeString()}
                      </span>
                      <a 
                        href={asset.url} 
                        download={`nexus-${asset.type}-${asset.id}`} 
                        className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreativeStudio;
