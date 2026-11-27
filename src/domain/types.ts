export type SocialPlatform = 'x' | 'facebook' | 'instagram' | 'tiktok' | 'youtube';

export type WatermarkPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export type WatermarkPreset = 'seal' | 'monogram' | 'minimal' | 'custom';

export type EncodingEfficiency = 'fast' | 'balanced' | 'quality';

export interface VideoQualityOption {
  id: string;
  label: string;
  resolution: string;
  width: number;
  height: number;
  format: 'mp4' | 'mp3';
  estimatedSizeMb: number;
  fps?: number;
}

export interface AnalyzedVideo {
  id: string;
  url: string;
  platform: SocialPlatform;
  platformNameAr: string;
  title: string;
  author: string;
  durationSeconds: number;
  durationFormatted: string;
  aspectRatio: '16:9' | '9:16';
  thumbnailUrl: string;
  qualities: VideoQualityOption[];
}

export interface WatermarkConfig {
  enabled: boolean;
  preset: WatermarkPreset;
  scalePercent: number; // 8 to 28 (% of video width)
  opacityPercent: number; // 15 to 100
  position: WatermarkPosition;
  customImageDataUrl?: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultSaveFolder: string;
  defaultQualityId: string;
  backgroundNotifications: boolean;
  encodingEfficiency: EncodingEfficiency;
}

export interface DownloadJob {
  id: string;
  video: AnalyzedVideo;
  quality: VideoQualityOption;
  saveFolder: string;
  watermarkApplied: boolean;
  watermarkPreset?: WatermarkPreset;
  status: 'queued' | 'downloading' | 'processing' | 'completed' | 'failed';
  progress: number; // 0..100
  stageLabelAr: string;
  fileUrl?: string;
  fileSizeMb?: number;
  createdAt: string;
  errorMessage?: string;
}
