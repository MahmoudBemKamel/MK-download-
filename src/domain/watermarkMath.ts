import type { EncodingEfficiency, WatermarkConfig, WatermarkPosition } from './types';

export interface WatermarkOverlayGeometry {
  targetWidthPx: number;
  marginXPx: number;
  marginYPx: number;
  opacityAlpha: number;
  ffmpegOverlayExpr: string;
  ffmpegFilterComplex: string;
}

export const POSITION_LABELS_AR: Record<WatermarkPosition, string> = {
  'top-right': 'أعلى اليمين',
  'top-left': 'أعلى اليسار',
  'bottom-right': 'أسفل اليمين',
  'bottom-left': 'أسفل اليسار',
};

/**
 * Computes deterministic, aspect-ratio-safe watermark geometry so the logo
 * stays crisp and small without covering central video subjects across
 * both 16:9 landscape and 9:16 vertical resolutions.
 */
export function computeWatermarkGeometry(
  videoWidth: number,
  videoHeight: number,
  config: WatermarkConfig,
): WatermarkOverlayGeometry {
  const safeW = Math.max(320, Math.round(videoWidth));
  const safeH = Math.max(320, Math.round(videoHeight));
  const shortSide = Math.min(safeW, safeH);

  // Clamp scale between 8% and 28% relative to the shorter side so vertical videos don't get oversized logos
  const clampedScale = Math.min(28, Math.max(8, config.scalePercent));
  const targetWidthPx = Math.max(44, Math.round((shortSide * clampedScale) / 100));

  // Safe margin: 3.5% of shorter side (minimum 14px)
  const margin = Math.max(14, Math.round(shortSide * 0.035));

  const clampedOpacity = Math.min(100, Math.max(15, config.opacityPercent));
  const opacityAlpha = Number((clampedOpacity / 100).toFixed(2));

  let ffmpegOverlayExpr: string;
  switch (config.position) {
    case 'top-left':
      ffmpegOverlayExpr = `${margin}:${margin}`;
      break;
    case 'top-right':
      ffmpegOverlayExpr = `W-w-${margin}:${margin}`;
      break;
    case 'bottom-left':
      ffmpegOverlayExpr = `${margin}:H-h-${margin}`;
      break;
    case 'bottom-right':
    default:
      ffmpegOverlayExpr = `W-w-${margin}:H-h-${margin}`;
      break;
  }

  const ffmpegFilterComplex = `[1:v]scale=${targetWidthPx}:-1:flags=lanczos,format=rgba,colorchannelmixer=aa=${opacityAlpha}[wm];[0:v][wm]overlay=${ffmpegOverlayExpr}:format=auto`;

  return {
    targetWidthPx,
    marginXPx: margin,
    marginYPx: margin,
    opacityAlpha,
    ffmpegOverlayExpr,
    ffmpegFilterComplex,
  };
}

export function getFfmpegPresetArgs(efficiency: EncodingEfficiency): { preset: string; crf: string } {
  switch (efficiency) {
    case 'fast':
      return { preset: 'ultrafast', crf: '23' };
    case 'quality':
      return { preset: 'medium', crf: '18' };
    case 'balanced':
    default:
      return { preset: 'veryfast', crf: '20' };
  }
}
