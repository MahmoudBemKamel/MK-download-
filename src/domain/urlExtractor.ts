import type { SocialPlatform, VideoQualityOption } from './types';

export interface PlatformInfo {
  id: SocialPlatform;
  nameAr: string;
  nameEn: string;
  domains: string[];
  sampleUrl: string;
  defaultAspectRatio: '16:9' | '9:16';
}

export const SUPPORTED_PLATFORMS: Record<SocialPlatform, PlatformInfo> = {
  x: {
    id: 'x',
    nameAr: 'إكس (تويتر)',
    nameEn: 'X (Twitter)',
    domains: ['x.com', 'twitter.com', 'mobile.twitter.com', 't.co'],
    sampleUrl: 'https://x.com/studio_mk/status/184920384712',
    defaultAspectRatio: '16:9',
  },
  facebook: {
    id: 'facebook',
    nameAr: 'فيسبوك',
    nameEn: 'Facebook',
    domains: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.watch', 'web.facebook.com'],
    sampleUrl: 'https://www.facebook.com/watch/?v=948271635012',
    defaultAspectRatio: '16:9',
  },
  instagram: {
    id: 'instagram',
    nameAr: 'إنستغرام',
    nameEn: 'Instagram',
    domains: ['instagram.com', 'www.instagram.com', 'instagr.am'],
    sampleUrl: 'https://www.instagram.com/reel/C8xK9mZpQ2L/',
    defaultAspectRatio: '9:16',
  },
  tiktok: {
    id: 'tiktok',
    nameAr: 'تيك توك',
    nameEn: 'TikTok',
    domains: ['tiktok.com', 'www.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    sampleUrl: 'https://www.tiktok.com/@mahmoudkamil/video/741928374615',
    defaultAspectRatio: '9:16',
  },
  youtube: {
    id: 'youtube',
    nameAr: 'يوتيوب',
    nameEn: 'YouTube',
    domains: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'],
    sampleUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    defaultAspectRatio: '16:9',
  },
};

export type UrlParseResult =
  | {
      ok: true;
      platform: SocialPlatform;
      normalizedUrl: string;
      hostname: string;
    }
  | {
      ok: false;
      code: 'EMPTY_URL' | 'INVALID_URL' | 'UNSUPPORTED_PLATFORM' | 'CONTENT_UNAVAILABLE';
      messageAr: string;
    };

export function parseSocialUrl(rawInput: string): UrlParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: 'EMPTY_URL',
      messageAr: 'يرجى لصق أو إدخال رابط الفيديو أولاً.',
    };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      code: 'INVALID_URL',
      messageAr: 'صيغة الرابط غير صالحة. تأكد من نسخ الرابط بالكامل بدءاً من https://',
    };
  }

  if (!parsed.hostname.includes('.')) {
    return {
      ok: false,
      code: 'INVALID_URL',
      messageAr: 'الرابط المدخل لا يحتوي على نطاق إنترنت صحيح.',
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const fullPath = `${parsed.pathname}${parsed.search}`.toLowerCase();

  if (fullPath.includes('private') || fullPath.includes('unavailable') || fullPath.includes('deleted')) {
    return {
      ok: false,
      code: 'CONTENT_UNAVAILABLE',
      messageAr: 'المحتوى غير متاح أو خاص ولا يمكن استخراج الفيديو منه.',
    };
  }

  for (const [key, info] of Object.entries(SUPPORTED_PLATFORMS)) {
    const matched = info.domains.some((domain) => {
      const normalizedDomain = domain.replace(/^www\./, '');
      return host === normalizedDomain || host.endsWith(`.${normalizedDomain}`);
    });
    if (matched) {
      if (parsed.pathname === '/' && !parsed.search) {
        return {
          ok: false,
          code: 'INVALID_URL',
          messageAr: `الرابط يشير إلى الصفحة الرئيسية لـ ${info.nameAr} وليس إلى فيديو محدد.`,
        };
      }
      return {
        ok: true,
        platform: key as SocialPlatform,
        normalizedUrl: parsed.toString(),
        hostname: host,
      };
    }
  }

  return {
    ok: false,
    code: 'UNSUPPORTED_PLATFORM',
    messageAr: 'هذه المنصة غير مدعومة حالياً. المنصات المدعومة هي: X، فيسبوك، إنستغرام، تيك توك، ويوتيوب.',
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function buildQualityOptions(
  aspectRatio: '16:9' | '9:16',
  durationSeconds: number,
): VideoQualityOption[] {
  const minsFactor = Math.max(0.25, durationSeconds / 60);
  const isVertical = aspectRatio === '9:16';

  return [
    {
      id: '1080p',
      label: 'Full HD 1080p',
      resolution: isVertical ? '1080×1920' : '1920×1080',
      width: isVertical ? 1080 : 1920,
      height: isVertical ? 1920 : 1080,
      format: 'mp4',
      fps: 60,
      estimatedSizeMb: Number((minsFactor * 18.4).toFixed(1)),
    },
    {
      id: '720p',
      label: 'HD 720p',
      resolution: isVertical ? '720×1280' : '1280×720',
      width: isVertical ? 720 : 1280,
      height: isVertical ? 1280 : 720,
      format: 'mp4',
      fps: 30,
      estimatedSizeMb: Number((minsFactor * 10.2).toFixed(1)),
    },
    {
      id: '480p',
      label: 'SD 480p',
      resolution: isVertical ? '480×854' : '854×480',
      width: isVertical ? 480 : 854,
      height: isVertical ? 854 : 480,
      format: 'mp4',
      fps: 30,
      estimatedSizeMb: Number((minsFactor * 5.6).toFixed(1)),
    },
    {
      id: 'audio',
      label: 'صوت فقط MP3',
      resolution: '320 kbps',
      width: 0,
      height: 0,
      format: 'mp3',
      estimatedSizeMb: Number((minsFactor * 2.4).toFixed(1)),
    },
  ];
}
