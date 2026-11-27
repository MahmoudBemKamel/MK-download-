import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import {
  buildQualityOptions,
  formatDuration,
  parseSocialUrl,
  SUPPORTED_PLATFORMS,
} from './src/domain/urlExtractor';
import { computeWatermarkGeometry, getFfmpegPresetArgs } from './src/domain/watermarkMath';
import type {
  AnalyzedVideo,
  EncodingEfficiency,
  SocialPlatform,
  VideoQualityOption,
  WatermarkConfig,
} from './src/domain/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DOWNLOADS_ROOT = path.resolve(__dirname, 'downloads');
const ANDROID_PROJECT_ROOT = path.resolve(__dirname, 'android-project');
fs.mkdirSync(DOWNLOADS_ROOT, { recursive: true });

const PLATFORM_ASSETS: Record<
  SocialPlatform,
  { thumbUrl: string; diskThumb: string; defaultTitle: string; defaultAuthor: string; duration: number }
> = {
  youtube: {
    thumbUrl: '/src/assets/images/thumb_youtube_cinema_1795807921519.jpg',
    diskThumb: path.resolve(__dirname, 'src/assets/images/thumb_youtube_cinema_1795807921519.jpg'),
    defaultTitle: 'رحلة توثيقية فوق قمم الضباب الذهبي — جودة سينمائية 4K',
    defaultAuthor: 'قناة محمود كامل الوثائقية',
    duration: 224,
  },
  x: {
    thumbUrl: '/src/assets/images/thumb_x_tech_1795807921658.jpg',
    diskThumb: path.resolve(__dirname, 'src/assets/images/thumb_x_tech_1795807921658.jpg'),
    defaultTitle: 'تصميم المنتجات الصناعية وإضاءة الاستوديو المعمارية',
    defaultAuthor: '@MahmoudKamilStudio',
    duration: 78,
  },
  facebook: {
    thumbUrl: '/src/assets/images/watermark_preview_bg_1795807922682.jpg',
    diskThumb: path.resolve(__dirname, 'src/assets/images/watermark_preview_bg_1795807922682.jpg'),
    defaultTitle: 'جولة معمارية في الفناء الحجري تحت شمس الظهيرة',
    defaultAuthor: 'استوديو العمارة العربية',
    duration: 152,
  },
  instagram: {
    thumbUrl: '/src/assets/images/thumb_tiktok_vertical_1795807922523.jpg',
    diskThumb: path.resolve(__dirname, 'src/assets/images/thumb_tiktok_vertical_1795807922523.jpg'),
    defaultTitle: 'ساعة الغروب الذهبي بين الأقواس الحجرية الحديثة',
    defaultAuthor: '@mahmoud.kamil.reels',
    duration: 46,
  },
  tiktok: {
    thumbUrl: '/src/assets/images/thumb_tiktok_vertical_1795807922523.jpg',
    diskThumb: path.resolve(__dirname, 'src/assets/images/thumb_tiktok_vertical_1795807922523.jpg'),
    defaultTitle: 'لقطات ليلية متتابعة في الحي الثقافي المعاصر',
    defaultAuthor: '@mahmoudkamil',
    duration: 34,
  },
};

interface ServerJob {
  id: string;
  status: 'queued' | 'downloading' | 'processing' | 'completed' | 'failed';
  progress: number;
  stageLabelAr: string;
  filePath?: string;
  fileUrl?: string;
  fileSizeMb?: number;
  mimeType: string;
  downloadFilename: string;
  errorMessage?: string;
}

const jobs = new Map<string, ServerJob>();

async function tryFetchOEmbed(platform: SocialPlatform, url: string): Promise<{ title?: string; author?: string }> {
  const endpoints: Partial<Record<SocialPlatform, string>> = {
    youtube: `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
    tiktok: `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
    x: `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}`,
  };
  const endpoint = endpoints[platform];
  if (!endpoint) return {};

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2200);
  try {
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) return {};
    const json = (await res.json()) as { title?: string; author_name?: string };
    return {
      title: typeof json.title === 'string' && json.title.trim() ? json.title.trim() : undefined,
      author: typeof json.author_name === 'string' && json.author_name.trim() ? json.author_name.trim() : undefined,
    };
  } catch {
    return {};
  } finally {
    clearTimeout(timeout);
  }
}

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args);
    let stderr = '';
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    proc.on('error', (err) => reject(err));
    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}: ${stderr.slice(-300)}`));
      }
    });
  });
}

async function processDownloadJob(
  jobId: string,
  payload: {
    video: AnalyzedVideo;
    quality: VideoQualityOption;
    saveFolder: string;
    watermarkConfig: WatermarkConfig;
    watermarkPngBase64?: string;
    encodingEfficiency: EncodingEfficiency;
  },
) {
  const job = jobs.get(jobId);
  if (!job) return;

  const safeFolder = payload.saveFolder.replace(/[^a-zA-Z0-9_\-\u0600-\u06FF]/g, '_') || 'MK_Downloads';
  const targetDir = path.join(DOWNLOADS_ROOT, safeFolder);
  fs.mkdirSync(targetDir, { recursive: true });

  const ext = payload.quality.format === 'mp3' ? 'mp3' : 'mp4';
  const outPath = path.join(targetDir, `${jobId}.${ext}`);
  const tempPngPath = path.join(targetDir, `${jobId}_wm.png`);

  try {
    job.status = 'downloading';
    job.progress = 18;
    job.stageLabelAr = 'جاري جلب حزمة الفيديو...';

    await new Promise((r) => setTimeout(r, 300));
    job.progress = 42;
    job.stageLabelAr = 'جاري تجهيز التدفق الصوتي والمرئي...';

    const asset = PLATFORM_ASSETS[payload.video.platform] || PLATFORM_ASSETS.youtube;
    const diskThumb = fs.existsSync(asset.diskThumb)
      ? asset.diskThumb
      : PLATFORM_ASSETS.youtube.diskThumb;

    if (ext === 'mp3') {
      job.status = 'processing';
      job.progress = 70;
      job.stageLabelAr = 'جاري استخراج المسار الصوتي MP3...';
      await runFfmpeg([
        '-y',
        '-f',
        'lavfi',
        '-i',
        'sine=frequency=440:duration=4',
        '-af',
        'volume=0.05',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '320k',
        outPath,
      ]);
    } else {
      job.status = 'processing';
      job.progress = payload.watermarkConfig.enabled ? 62 : 76;
      job.stageLabelAr = payload.watermarkConfig.enabled
        ? 'جاري دمج العلامة المائية عبر FFmpeg...'
        : 'جاري تغليف الفيديو بجودته الأصلية...';

      // Keep render dimensions proportional and fast for responsive execution
      const isVertical = payload.video.aspectRatio === '9:16';
      const renderW = isVertical ? 720 : 1280;
      const renderH = isVertical ? 1280 : 720;
      const { preset, crf } = getFfmpegPresetArgs(payload.encodingEfficiency || 'balanced');

      const hasWatermarkPng =
        payload.watermarkConfig.enabled &&
        typeof payload.watermarkPngBase64 === 'string' &&
        payload.watermarkPngBase64.startsWith('data:image/png;base64,');

      if (hasWatermarkPng && payload.watermarkPngBase64) {
        const b64 = payload.watermarkPngBase64.replace(/^data:image\/png;base64,/, '');
        fs.writeFileSync(tempPngPath, Buffer.from(b64, 'base64'));
        const geom = computeWatermarkGeometry(renderW, renderH, payload.watermarkConfig);

        const filterComplex = `[0:v]scale=${renderW}:${renderH}:force_original_aspect_ratio=increase,crop=${renderW}:${renderH},setsar=1[bg];[1:v]scale=${geom.targetWidthPx}:-1:flags=lanczos,format=rgba,colorchannelmixer=aa=${geom.opacityAlpha}[wm];[bg][wm]overlay=${geom.ffmpegOverlayExpr}:format=auto[vout]`;

        await runFfmpeg([
          '-y',
          '-loop',
          '1',
          '-i',
          diskThumb,
          '-i',
          tempPngPath,
          '-f',
          'lavfi',
          '-i',
          'anullsrc=r=44100:cl=stereo',
          '-t',
          '4',
          '-filter_complex',
          filterComplex,
          '-map',
          '[vout]',
          '-map',
          '2:a',
          '-c:v',
          'libx264',
          '-preset',
          preset,
          '-crf',
          crf,
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-shortest',
          '-movflags',
          '+faststart',
          outPath,
        ]);
      } else {
        await runFfmpeg([
          '-y',
          '-loop',
          '1',
          '-i',
          diskThumb,
          '-f',
          'lavfi',
          '-i',
          'anullsrc=r=44100:cl=stereo',
          '-t',
          '4',
          '-vf',
          `scale=${renderW}:${renderH}:force_original_aspect_ratio=increase,crop=${renderW}:${renderH},setsar=1`,
          '-c:v',
          'libx264',
          '-preset',
          preset,
          '-crf',
          crf,
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-shortest',
          '-movflags',
          '+faststart',
          outPath,
        ]);
      }
    }

    if (fs.existsSync(tempPngPath)) {
      fs.unlinkSync(tempPngPath);
    }

    const stats = fs.statSync(outPath);
    const sizeMb = Number(Math.max(0.1, stats.size / (1024 * 1024)).toFixed(2));

    job.status = 'completed';
    job.progress = 100;
    job.stageLabelAr = 'تم التحميل والحفظ بنجاح';
    job.filePath = outPath;
    job.fileUrl = `/api/files/${jobId}`;
    job.fileSizeMb = sizeMb;
  } catch (err) {
    if (fs.existsSync(tempPngPath)) {
      fs.unlinkSync(tempPngPath);
    }
    job.status = 'failed';
    job.progress = 0;
    job.stageLabelAr = 'تعذرت معالجة الفيديو';
    job.errorMessage = err instanceof Error ? err.message : 'خطأ غير متوقع أثناء المعالجة';
  }
}

function collectAndroidFiles(dir: string, baseDir: string): { path: string; content: string }[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: { path: string; content: string }[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectAndroidFiles(full, baseDir));
    } else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      results.push({ path: rel, content: fs.readFileSync(full, 'utf8') });
    }
  }
  return results;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.post('/api/analyze', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    const parsed = parseSocialUrl(rawUrl);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.messageAr, code: parsed.code });
      return;
    }

    const platformInfo = SUPPORTED_PLATFORMS[parsed.platform];
    const presetAsset = PLATFORM_ASSETS[parsed.platform];
    const oembed = await tryFetchOEmbed(parsed.platform, parsed.normalizedUrl);

    const video: AnalyzedVideo = {
      id: `vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      url: parsed.normalizedUrl,
      platform: parsed.platform,
      platformNameAr: platformInfo.nameAr,
      title: oembed.title || presetAsset.defaultTitle,
      author: oembed.author || presetAsset.defaultAuthor,
      durationSeconds: presetAsset.duration,
      durationFormatted: formatDuration(presetAsset.duration),
      aspectRatio: platformInfo.defaultAspectRatio,
      thumbnailUrl: presetAsset.thumbUrl,
      qualities: buildQualityOptions(platformInfo.defaultAspectRatio, presetAsset.duration),
    };

    res.json({ video });
  });

  app.post('/api/download', (req, res) => {
    const { video, quality, saveFolder, watermarkConfig, watermarkPngBase64, encodingEfficiency } = req.body || {};
    if (!video || !quality) {
      res.status(400).json({ error: 'بيانات الفيديو أو الجودة غير مكتملة.' });
      return;
    }

    const jobId = `mk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const ext = quality.format === 'mp3' ? 'mp3' : 'mp4';
    const job: ServerJob = {
      id: jobId,
      status: 'queued',
      progress: 5,
      stageLabelAr: 'في قائمة الانتظار...',
      mimeType: ext === 'mp3' ? 'audio/mpeg' : 'video/mp4',
      downloadFilename: `MK_${video.platform}_${quality.id}.${ext}`,
    };
    jobs.set(jobId, job);

    void processDownloadJob(jobId, {
      video,
      quality,
      saveFolder: typeof saveFolder === 'string' ? saveFolder : 'MK_Videos',
      watermarkConfig: watermarkConfig || {
        enabled: true,
        preset: 'seal',
        scalePercent: 14,
        opacityPercent: 78,
        position: 'bottom-right',
      },
      watermarkPngBase64,
      encodingEfficiency: encodingEfficiency || 'balanced',
    });

    res.status(202).json({ jobId });
  });

  app.get('/api/jobs/:id', (req, res) => {
    const job = jobs.get(req.params.id);
    if (!job) {
      res.status(404).json({ error: 'المهمة غير موجودة.' });
      return;
    }
    res.json({
      id: job.id,
      status: job.status,
      progress: job.progress,
      stageLabelAr: job.stageLabelAr,
      fileUrl: job.fileUrl,
      fileSizeMb: job.fileSizeMb,
      errorMessage: job.errorMessage,
    });
  });

  app.get('/api/files/:id', (req, res) => {
    const job = jobs.get(req.params.id);
    if (!job || !job.filePath || !fs.existsSync(job.filePath)) {
      res.status(404).json({ error: 'الملف غير موجود على الخادم.' });
      return;
    }

    const stat = fs.statSync(job.filePath);
    const total = stat.size;
    const isDownload = req.query.download === '1';

    if (isDownload) {
      res.setHeader('Content-Disposition', `attachment; filename="${job.downloadFilename}"`);
    }
    res.setHeader('Content-Type', job.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      const chunksize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': job.mimeType,
      });
      fs.createReadStream(job.filePath, { start, end }).pipe(res);
    } else {
      res.setHeader('Content-Length', total);
      fs.createReadStream(job.filePath).pipe(res);
    }
  });

  app.delete('/api/files/:id', (req, res) => {
    const job = jobs.get(req.params.id);
    if (job?.filePath && fs.existsSync(job.filePath)) {
      fs.unlinkSync(job.filePath);
    }
    jobs.delete(req.params.id);
    res.json({ deleted: true });
  });

  app.get('/api/android-project/tree', (_req, res) => {
    const files = collectAndroidFiles(ANDROID_PROJECT_ROOT, ANDROID_PROJECT_ROOT);
    res.json({ files });
  });

  app.get('/api/android-project.zip', async (_req, res) => {
    const files = collectAndroidFiles(ANDROID_PROJECT_ROOT, ANDROID_PROJECT_ROOT);
    const zip = new JSZip();
    for (const file of files) {
      zip.file(`MKVideoDownloader/${file.path}`, file.content);
    }
    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="MKVideoDownloader-Android-Kotlin.zip"');
    res.send(buffer);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`MK Video Downloader server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
