import React from 'react';
import type { WatermarkConfig, WatermarkPreset } from '../domain/types';

interface WatermarkSvgProps {
  preset: WatermarkPreset;
  customImageDataUrl?: string;
  className?: string;
}

/**
 * Generates a standalone SVG string for the selected watermark preset so both
 * React live preview and Canvas->PNG FFmpeg rasterization render identically.
 */
export function buildWatermarkSvgMarkup(preset: Exclude<WatermarkPreset, 'custom'>): string {
  if (preset === 'seal') {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <filter id="mkShadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.55" />
    </filter>
    <path id="kamilTopArc" d="M 38,124 A 82,82 0 1,1 202,124" fill="none" />
  </defs>
  <g filter="url(#mkShadow)">
    <!-- Outer architectural octagon-circle ring -->
    <circle cx="120" cy="120" r="102" fill="rgba(11, 18, 16, 0.38)" stroke="#FFFFFF" stroke-width="3.2" stroke-dasharray="510 130" stroke-dashoffset="-55" stroke-linecap="round" />
    <circle cx="120" cy="120" r="88" fill="none" stroke="#E2B86B" stroke-width="1.6" stroke-opacity="0.92" stroke-dasharray="430 120" stroke-dashoffset="-48" />

    <!-- Encircling "كامل" along the top arch -->
    <text fill="#FFFFFF" font-family="Cairo, IBM Plex Sans Arabic, sans-serif" font-weight="700" font-size="25" letter-spacing="1.5" text-anchor="middle">
      <textPath href="#kamilTopArc" startOffset="50%">كـامـل</textPath>
    </text>

    <!-- Interlocking geometric inner frame -->
    <polygon points="120,56 174,88 174,152 120,184 66,152 66,88" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.4" />

    <!-- Central bold "محمود" -->
    <text x="120" y="132" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, IBM Plex Sans Arabic, sans-serif" font-weight="800" font-size="38">محمود</text>

    <!-- Subtle "بن" keystone at bottom break -->
    <line x1="78" y1="196" x2="98" y2="196" stroke="#E2B86B" stroke-width="2" stroke-linecap="round" />
    <text x="120" y="201" text-anchor="middle" fill="#E2B86B" font-family="Cairo, IBM Plex Sans Arabic, sans-serif" font-weight="800" font-size="21">بن</text>
    <line x1="142" y1="196" x2="162" y2="196" stroke="#E2B86B" stroke-width="2" stroke-linecap="round" />
  </g>
</svg>`.trim();
  }

  if (preset === 'monogram') {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" width="240" height="180">
  <defs>
    <filter id="mkShadow2" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2.4" flood-color="#000000" flood-opacity="0.6" />
    </filter>
  </defs>
  <g filter="url(#mkShadow2)">
    <rect x="14" y="12" width="212" height="156" rx="22" fill="rgba(11, 18, 16, 0.34)" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2" />
    <!-- Interlocking MK geometric glyph -->
    <path d="M 48,106 L 48,44 L 80,82 L 112,44 L 112,106" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 134,44 L 134,106 M 184,44 L 138,75 L 188,106" fill="none" stroke="#E2B86B" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" />
    <line x1="48" y1="124" x2="192" y2="124" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.4" />
    <text x="120" y="149" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, IBM Plex Sans Arabic, sans-serif" font-weight="700" font-size="19">محمود بن كامل</text>
  </g>
</svg>`.trim();
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" style="direction:ltr" viewBox="0 0 280 96" width="280" height="96">
  <defs>
    <filter id="mkShadow3" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#000000" flood-opacity="0.65" />
    </filter>
  </defs>
  <g filter="url(#mkShadow3)">
    <rect x="8" y="10" width="264" height="76" rx="14" fill="rgba(11, 18, 16, 0.38)" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.6" />
    <polygon points="236,26 254,48 236,70 218,48" fill="none" stroke="#E2B86B" stroke-width="2.4" />
    <text x="236" y="53" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, sans-serif" font-weight="800" font-size="13">MK</text>
    <text x="202" y="45" text-anchor="end" fill="#FFFFFF" font-family="Cairo, IBM Plex Sans Arabic, sans-serif" font-weight="700" font-size="21">محمود بن كامل</text>
    <text x="202" y="69" text-anchor="end" fill="#E2B86B" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="11.5">MK DOWNLOADER</text>
  </g>
</svg>`.trim();
}

export const WatermarkGraphic: React.FC<WatermarkSvgProps> = ({
  preset,
  customImageDataUrl,
  className = 'w-full h-auto',
}) => {
  if (preset === 'custom' && customImageDataUrl) {
    return (
      <img
        src={customImageDataUrl}
        alt="الشعار المخصص للعلامة المائية"
        className={`${className} object-contain drop-shadow-md`}
      />
    );
  }

  const effectivePreset = preset === 'custom' ? 'seal' : preset;

  if (effectivePreset === 'seal') {
    return (
      <svg viewBox="0 0 240 240" className={className} aria-label="ختم محمود بن كامل الهندسي">
        <defs>
          <filter id="mkPreviewShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.55" />
          </filter>
          <path id="kamilPreviewArc" d="M 38,124 A 82,82 0 1,1 202,124" fill="none" />
        </defs>
        <g filter="url(#mkPreviewShadow)">
          <circle
            cx="120"
            cy="120"
            r="102"
            fill="rgba(11, 18, 16, 0.38)"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeDasharray="510 130"
            strokeDashoffset="-55"
            strokeLinecap="round"
          />
          <circle
            cx="120"
            cy="120"
            r="88"
            fill="none"
            stroke="#E2B86B"
            strokeWidth="1.6"
            strokeOpacity="0.92"
            strokeDasharray="430 120"
            strokeDashoffset="-48"
          />
          <text
            fill="#FFFFFF"
            fontFamily="Cairo, IBM Plex Sans Arabic, sans-serif"
            fontWeight="700"
            fontSize="25"
            letterSpacing="1.5"
            textAnchor="middle"
          >
            <textPath href="#kamilPreviewArc" startOffset="50%">
              كـامـل
            </textPath>
          </text>
          <polygon
            points="120,56 174,88 174,152 120,184 66,152 66,88"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="1.4"
          />
          <text
            x="120"
            y="132"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Cairo, IBM Plex Sans Arabic, sans-serif"
            fontWeight="800"
            fontSize="38"
          >
            محمود
          </text>
          <line x1="78" y1="196" x2="98" y2="196" stroke="#E2B86B" strokeWidth="2" strokeLinecap="round" />
          <text
            x="120"
            y="201"
            textAnchor="middle"
            fill="#E2B86B"
            fontFamily="Cairo, IBM Plex Sans Arabic, sans-serif"
            fontWeight="800"
            fontSize="21"
          >
            بن
          </text>
          <line x1="142" y1="196" x2="162" y2="196" stroke="#E2B86B" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (effectivePreset === 'monogram') {
    return (
      <svg viewBox="0 0 240 180" className={className} aria-label="شعار MK محمود بن كامل">
        <defs>
          <filter id="mkPreviewShadow2" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2.4" floodColor="#000000" floodOpacity="0.6" />
          </filter>
        </defs>
        <g filter="url(#mkPreviewShadow2)">
          <rect
            x="14"
            y="12"
            width="212"
            height="156"
            rx="22"
            fill="rgba(11, 18, 16, 0.34)"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          <path
            d="M 48,106 L 48,44 L 80,82 L 112,44 L 112,106"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 134,44 L 134,106 M 184,44 L 138,75 L 188,106"
            fill="none"
            stroke="#E2B86B"
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="48" y1="124" x2="192" y2="124" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.4" />
          <text
            x="120"
            y="149"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Cairo, IBM Plex Sans Arabic, sans-serif"
            fontWeight="700"
            fontSize="19"
          >
            محمود بن كامل
          </text>
        </g>
      </svg>
    );
  }

  return (
    <svg style={{ direction: 'ltr' }} viewBox="0 0 280 96" className={className} aria-label="شارة زاوية محمود بن كامل">
      <defs>
        <filter id="mkPreviewShadow3" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#000000" floodOpacity="0.65" />
        </filter>
      </defs>
      <g filter="url(#mkPreviewShadow3)">
        <rect
          x="8"
          y="10"
          width="264"
          height="76"
          rx="14"
          fill="rgba(11, 18, 16, 0.38)"
          stroke="#FFFFFF"
          strokeOpacity="0.4"
          strokeWidth="1.6"
        />
        <polygon points="236,26 254,48 236,70 218,48" fill="none" stroke="#E2B86B" strokeWidth="2.4" />
        <text x="236" y="53" textAnchor="middle" fill="#FFFFFF" fontFamily="Cairo, sans-serif" fontWeight="800" fontSize="13">
          MK
        </text>
        <text
          x="202"
          y="45"
          textAnchor="end"
          fill="#FFFFFF"
          fontFamily="Cairo, IBM Plex Sans Arabic, sans-serif"
          fontWeight="700"
          fontSize="21"
        >
          محمود بن كامل
        </text>
        <text
          x="202"
          y="69"
          textAnchor="end"
          fill="#E2B86B"
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="500"
          fontSize="11.5"
        >
          MK DOWNLOADER
        </text>
      </g>
    </svg>
  );
};

/**
 * Converts the active watermark preset (or custom image) into a crisp transparent PNG
 * DataURL on the client so FFmpeg on the backend overlays the exact Arabic calligraphy.
 */
export async function rasterizeWatermarkToPngDataUrl(config: WatermarkConfig): Promise<string | undefined> {
  if (!config.enabled) return undefined;

  if (config.preset === 'custom' && config.customImageDataUrl) {
    return await new Promise<string | undefined>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const targetW = 480;
        const ratio = img.height / Math.max(1, img.width);
        const targetH = Math.max(64, Math.round(targetW * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => resolve(undefined);
      img.src = config.customImageDataUrl!;
    });
  }

  const preset = config.preset === 'custom' ? 'seal' : config.preset;
  const svgMarkup = buildWatermarkSvgMarkup(preset);
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  return await new Promise<string | undefined>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const targetW = 480;
      const aspect = preset === 'seal' ? 1 : preset === 'monogram' ? 180 / 240 : 96 / 280;
      const targetH = Math.round(targetW * aspect);
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(blobUrl);
        resolve(undefined);
        return;
      }
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(blobUrl);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      resolve(undefined);
    };
    img.src = blobUrl;
  });
}
