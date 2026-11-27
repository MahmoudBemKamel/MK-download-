import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FolderOpen,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type {
  AnalyzedVideo,
  AppSettings,
  DownloadJob,
  SocialPlatform,
  WatermarkConfig,
} from '../domain/types';
import { SUPPORTED_PLATFORMS } from '../domain/urlExtractor';
import { POSITION_LABELS_AR } from '../domain/watermarkMath';
import { PlatformIcon } from './PlatformIcons';
import { WatermarkGraphic } from './WatermarkEmblems';

interface HomeViewProps {
  settings: AppSettings;
  watermarkConfig: WatermarkConfig;
  activeJobs: DownloadJob[];
  onStartDownload: (video: AnalyzedVideo, qualityId: string, saveFolder: string) => Promise<void>;
  onNavigateWatermark: () => void;
  onNavigateDownloads: () => void;
}

const SAVE_FOLDERS = ['MK_Videos', 'Social_Reels', 'YouTube_Archive', 'Work_Clips'];

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  watermarkConfig,
  activeJobs,
  onStartDownload,
  onNavigateWatermark,
  onNavigateDownloads,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analyzedVideo, setAnalyzedVideo] = useState<AnalyzedVideo | null>(null);
  const [selectedQualityId, setSelectedQualityId] = useState(settings.defaultQualityId || '1080p');
  const [saveFolder, setSaveFolder] = useState(settings.defaultSaveFolder || 'MK_Videos');
  const [submittingDownload, setSubmittingDownload] = useState(false);

  const analyzeUrl = async (targetUrl: string) => {
    setErrorMsg(null);
    setAnalyzing(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });
      const data = (await res.json()) as { video?: AnalyzedVideo; error?: string };
      if (!res.ok || !data.video) {
        setAnalyzedVideo(null);
        setErrorMsg(data.error || 'تعذر تحليل الرابط. يرجى التحقق والمحاولة مرة أخرى.');
        return;
      }
      setAnalyzedVideo(data.video);
      const preferredExists = data.video.qualities.some((q) => q.id === settings.defaultQualityId);
      setSelectedQualityId(preferredExists ? settings.defaultQualityId : data.video.qualities[0].id);
    } catch {
      setErrorMsg('حدث خطأ في الاتصال بالخادم أثناء تحليل الرابط.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void analyzeUrl(urlInput);
  };

  const handleQuickPlatform = (platform: SocialPlatform) => {
    const sample = SUPPORTED_PLATFORMS[platform].sampleUrl;
    setUrlInput(sample);
    void analyzeUrl(sample);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput(text);
        setErrorMsg(null);
      }
    } catch {
      setErrorMsg('تعذر الوصول إلى الحافظة تلقائياً، يمكنك لصق الرابط يدوياً في الحقل.');
    }
  };

  const handleDownloadClick = async () => {
    if (!analyzedVideo || submittingDownload) return;
    setSubmittingDownload(true);
    try {
      await onStartDownload(analyzedVideo, selectedQualityId, saveFolder);
    } finally {
      setSubmittingDownload(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Analyzer Card */}
      <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 md:p-8 shadow-sm">
        <div className="max-w-3xl">
          <h1 className="font-display text-2xl md:text-4xl font-bold text-[#101B17] dark:text-[#EDF4F1] leading-snug">
            حمّل فيديوهاتك المفضلة بجودتها الأصلية مع بصمة محمود بن كامل
          </h1>
          <p className="mt-3 text-sm md:text-base text-[#4A5D55] dark:text-[#9BB0A7] leading-relaxed">
            الصق رابط الفيديو من أي منصة مدعومة لتحليل الجودات المتاحة، اختيار مجلد الحفظ، ودمج العلامة المائية بسلاسة في الخلفية.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="video-url-input" className="sr-only">
              رابط الفيديو
            </label>
            <input
              id="video-url-input"
              type="text"
              dir="ltr"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="https://www.youtube.com/watch?v=... أو رابط TikTok / X / Instagram"
              className="w-full h-13 pr-4 pl-12 rounded-2xl bg-[#F2F5F3] dark:bg-[#0D1613] border border-[#CBD6D0] dark:border-[#2A3F38] text-[#101B17] dark:text-[#EDF4F1] placeholder:text-[#6B7F77] dark:placeholder:text-[#6E857B] text-sm text-left focus:outline-none focus:ring-2 focus:ring-[#0D6E52] dark:focus:ring-[#4ADEAC] transition-colors"
            />
            <button
              type="button"
              onClick={handlePaste}
              aria-label="لصق الرابط من الحافظة"
              title="لصق الرابط"
              className="absolute left-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4A5D55] dark:text-[#9BB0A7] hover:bg-[#E2EAE6] dark:hover:bg-[#1D2D27] transition-colors"
            >
              <ClipboardPaste className="w-4 h-4" />
            </button>
          </div>

          <button
            type="submit"
            disabled={analyzing}
            className="h-13 px-6 rounded-2xl bg-[#0D6E52] hover:bg-[#0A5841] dark:bg-[#4ADEAC] dark:hover:bg-[#38C998] text-white dark:text-[#062118] font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري التحليل...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>تحليل الرابط</span>
              </>
            )}
          </button>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 p-4 rounded-2xl bg-[#FEF2F2] dark:bg-[#2C1417] border border-[#FECACA] dark:border-[#5E2329] text-[#991B1B] dark:text-[#FCA5A5] text-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick 5 Platforms Strip */}
        <div className="mt-7 pt-6 border-t border-[#E6ECE9] dark:border-[#20302A]">
          <p className="text-xs font-medium text-[#52655D] dark:text-[#8BA197] mb-3">
            المنصات المدعومة — اختر منصة لتجربة التحليل الفوري:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {(Object.keys(SUPPORTED_PLATFORMS) as SocialPlatform[]).map((key) => {
              const info = SUPPORTED_PLATFORMS[key];
              const isSelected = analyzedVideo?.platform === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleQuickPlatform(key)}
                  className={`min-h-[44px] px-3 py-2.5 rounded-2xl border text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E6F4EF] dark:bg-[#17362B] border-[#0D6E52] dark:border-[#4ADEAC] text-[#0D6E52] dark:text-[#4ADEAC]'
                      : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832] text-[#24342E] dark:text-[#D1DFD9] hover:border-[#0D6E52]/50 dark:hover:border-[#4ADEAC]/50'
                  }`}
                >
                  <PlatformIcon platform={key} className="w-4 h-4 shrink-0" />
                  <span>{info.nameAr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Background Jobs Banner */}
      {activeJobs.length > 0 && (
        <section
          aria-label="التحميلات الجارية في الخلفية"
          className="rounded-3xl bg-[#EDF5F1] dark:bg-[#142620] border border-[#CBE0D6] dark:border-[#27463B] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 className="font-display text-base font-bold text-[#0D6E52] dark:text-[#4ADEAC]">
              التحميلات الجارية في الخلفية ({activeJobs.length})
            </h2>
            <button
              type="button"
              onClick={onNavigateDownloads}
              className="text-xs font-semibold text-[#0D6E52] dark:text-[#4ADEAC] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>عرض صفحة التحميلات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {activeJobs.map((job) => (
              <div key={job.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-4 text-xs">
                  <span className="font-medium text-[#101B17] dark:text-[#EDF4F1] truncate">
                    {job.video.title} — {job.stageLabelAr}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#0D6E52] dark:text-[#4ADEAC] shrink-0">
                    {job.progress}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#D5E4DC] dark:bg-[#0D1A15] overflow-hidden">
                  <div
                    className="h-full bg-[#0D6E52] dark:bg-[#4ADEAC] transition-all duration-300"
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Analyzed Video Result & Download Options */}
      {analyzedVideo && (
        <section
          data-testid="analyzed-video-card"
          className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 md:p-8 shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Preview Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="relative rounded-2xl overflow-hidden bg-[#101B17] aspect-video flex items-center justify-center">
                <img
                  src={analyzedVideo.thumbnailUrl}
                  alt={analyzedVideo.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between text-white text-xs">
                  <span className="font-medium flex items-center gap-1.5">
                    <PlatformIcon platform={analyzedVideo.platform} className="w-4 h-4" />
                    <span>{analyzedVideo.platformNameAr}</span>
                  </span>
                  <span className="font-mono-tabular bg-black/60 px-2 py-0.5 rounded-md">
                    {analyzedVideo.durationFormatted}
                  </span>
                </div>
              </div>

              <div>
                <h2 dir="auto" className="font-display text-lg font-bold text-[#101B17] dark:text-[#EDF4F1] leading-snug">
                  {analyzedVideo.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#52655D] dark:text-[#8BA197]">
                  <span dir="auto">{analyzedVideo.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{analyzedVideo.platformNameAr}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {analyzedVideo.aspectRatio === '9:16' ? 'عمودي 9:16' : 'أفقي 16:9'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quality, Folder & Watermark Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-[#101B17] dark:text-[#EDF4F1] mb-2.5">
                    اختر جودة الفيديو المتاحة
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analyzedVideo.qualities.map((q) => {
                      const active = selectedQualityId === q.id;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setSelectedQualityId(q.id)}
                          className={`min-h-[52px] px-4 py-3 rounded-2xl border text-right flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E6F4EF] dark:bg-[#17362B] border-[#0D6E52] dark:border-[#4ADEAC] text-[#0D6E52] dark:text-[#4ADEAC]'
                              : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832] text-[#101B17] dark:text-[#EDF4F1] hover:border-[#0D6E52]/40'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-semibold">{q.label}</div>
                            <div dir="ltr" className="text-xs text-[#52655D] dark:text-[#8BA197] font-mono-tabular text-right">
                              {q.resolution}
                            </div>
                          </div>
                          <div dir="ltr" className="text-xs font-mono-tabular font-semibold">
                            {q.estimatedSizeMb} MB
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Folder & Watermark Summary Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="save-folder-select"
                      className="block text-xs font-semibold text-[#52655D] dark:text-[#8BA197] mb-1.5"
                    >
                      مجلد الحفظ
                    </label>
                    <div className="relative">
                      <select
                        id="save-folder-select"
                        value={saveFolder}
                        onChange={(e) => setSaveFolder(e.target.value)}
                        className="w-full h-11 pr-9 pl-3 rounded-xl bg-[#F2F5F3] dark:bg-[#0D1613] border border-[#CBD6D0] dark:border-[#2A3F38] text-sm text-[#101B17] dark:text-[#EDF4F1] focus:outline-none focus:ring-2 focus:ring-[#0D6E52] dark:focus:ring-[#4ADEAC]"
                      >
                        {SAVE_FOLDERS.map((folder) => (
                          <option key={folder} value={folder}>
                            Movies/{folder}
                          </option>
                        ))}
                      </select>
                      <FolderOpen className="w-4 h-4 text-[#52655D] dark:text-[#8BA197] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7FAF8] dark:bg-[#172520] border border-[#DCE4E0] dark:border-[#263832]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#101B17] p-1 shrink-0 flex items-center justify-center">
                        <WatermarkGraphic
                          preset={watermarkConfig.preset}
                          customImageDataUrl={watermarkConfig.customImageDataUrl}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#101B17] dark:text-[#EDF4F1] truncate">
                          {watermarkConfig.enabled ? 'العلامة المائية مفعّلة' : 'العلامة المائية متوقفة'}
                        </div>
                        <div className="text-[11px] text-[#52655D] dark:text-[#8BA197] truncate">
                          {watermarkConfig.enabled
                            ? `${POSITION_LABELS_AR[watermarkConfig.position]} · شفافية ${watermarkConfig.opacityPercent}%`
                            : 'سيتم الحفظ بدون شعار'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onNavigateWatermark}
                      className="text-xs font-semibold text-[#0D6E52] dark:text-[#4ADEAC] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      تعديل
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6ECE9] dark:border-[#20302A]">
                <div className="flex items-center gap-2 text-xs text-[#52655D] dark:text-[#8BA197]">
                  <ShieldCheck className="w-4 h-4 text-[#0D6E52] dark:text-[#4ADEAC]" />
                  <span>معالجة FFmpeg مع الحفاظ على جودة الفيديو الأصلية</span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadClick}
                  disabled={submittingDownload}
                  className="h-12 px-7 rounded-2xl bg-[#0D6E52] hover:bg-[#0A5841] dark:bg-[#4ADEAC] dark:hover:bg-[#38C998] text-white dark:text-[#062118] font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-60"
                >
                  {submittingDownload ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري البدء...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>تحميل الفيديو</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Subtle Value Grid when no video is analyzed yet */}
      {!analyzedVideo && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6">
            <div className="w-10 h-10 rounded-xl bg-[#E6F4EF] dark:bg-[#17362B] text-[#0D6E52] dark:text-[#4ADEAC] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
              دعم 5 منصات كبرى
            </h2>
            <p className="mt-1.5 text-sm text-[#52655D] dark:text-[#8BA197] leading-relaxed">
              تحليل فوري لروابط X وفيسبوك وإنستغرام وتيك توك ويوتيوب مع خيارات متعددة للدقة أو الصوت فقط.
            </p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6">
            <div className="w-10 h-10 rounded-xl bg-[#FBF4E6] dark:bg-[#2A2213] text-[#B5893A] dark:text-[#E2B86B] flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
              ختم محمود بن كامل الهندسي
            </h2>
            <p className="mt-1.5 text-sm text-[#52655D] dark:text-[#8BA197] leading-relaxed">
              شعار متداخل أنيق يلتف فيه «كامل» حول «محمود» مع «بن» في الأسفل، مع تحكم كامل بالحجم والشفافية والموضع.
            </p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6">
            <div className="w-10 h-10 rounded-xl bg-[#E6F4EF] dark:bg-[#17362B] text-[#0D6E52] dark:text-[#4ADEAC] flex items-center justify-center mb-4">
              <Download className="w-5 h-5" />
            </div>
            <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
              معالجة FFmpeg في الخلفية
            </h2>
            <p className="mt-1.5 text-sm text-[#52655D] dark:text-[#8BA197] leading-relaxed">
              دمج فعّال للعلامة المائية بدون استهلاك مفرط للمعالج مع سجل محفوظ للمشاهدة والمشاركة في أي وقت.
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
