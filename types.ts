
export enum Tab {
  HOME = 'home',
  SCRIPT = 'script',
  VIDEO = 'video',
  THUMBNAIL = 'thumbnail',
  TIMELAPSE = 'timelapse',
  SPY = 'spy',
  GUIDE = 'guide',
  HISTORY = 'history',
  SETTINGS = 'settings'
}

export interface StyleOption {
  value: string;
  label: string;
  prompt: string;
}

export interface HistoryItem {
  id: number;
  text: string;
  time: string;
  type: string;
}

export interface ScriptData {
  character: string;
  background: string;
  script: string;
}

export interface SEOData {
  title: string;
  description: string;
  hashtags: string;
}

export interface SpyData {
  title: string;
  description: string;
  prompts: string;
  script: string;
  strategy?: string;
}
