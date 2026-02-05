
export enum AIModelType {
  CHAT_FLASH = 'gemini-3-flash-preview',
  CHAT_PRO = 'gemini-3-pro-preview',
  IMAGE = 'gemini-2.5-flash-image',
  IMAGE_PRO = 'gemini-3-pro-image-preview',
  VIDEO = 'veo-3.1-fast-generate-preview',
  TTS = 'gemini-2.5-flash-preview-tts',
  LIVE = 'gemini-2.5-flash-native-audio-preview-12-2025'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  type?: 'text' | 'image' | 'video' | 'audio';
  metadata?: any;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  icon: string;
}

export type AppMode = 'chat' | 'creative' | 'live' | 'settings';
