import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Home,
  Info,
  Moon,
  Settings,
  Shield,
  Sun,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AboutView } from './components/AboutView';
import { DownloadsView } from './components/DownloadsView';
import { HomeView } from './components/HomeView';
import { SettingsView } from './components/SettingsView';
import { rasterizeWatermarkToPngDataUrl } from './components/WatermarkEmblems';
import { WatermarkSettingsView } from './components/WatermarkSettingsView';
import type {
  AnalyzedVideo,
  AppSettings,
  DownloadJob,
  WatermarkConfig,
} from './domain/types';

type TabId = 'home' | 'downloads' | 'watermark' | 'settings' | 'about';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultSaveFolder: 'MK_Videos',
  defaultQualityId: '1080p',
  backgroundNotifications: true,
  encodingEfficiency: 'balanced',
};

const DEFAULT_WATERMARK: WatermarkConfig = {
  enabled: true,
  preset: 'seal',
  scalePercent: 14,
  opacityPercent: 80,
  position: 'bottom-right',
};

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function readStoredJobs(): DownloadJob[] {
  try {
    const raw = localStorage.getItem('mk_download_jobs_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [settings, setSettings] = useState<AppSettings>(() =>
    readStoredJson('mk_settings_v1', DEFAULT_SETTINGS),
  );
  const [watermarkConfig, setWatermarkConfig] = useState<WatermarkConfig>(() =>
    readStoredJson('mk_watermark_v1', DEFAULT_WATERMARK),
  );
  const [jobs, setJobs] = useState<DownloadJob[]>(() => readStoredJobs());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const pollingTimers = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    try {
      localStorage.setItem('mk_settings_v1', JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('mk_watermark_v1', JSON.stringify(watermarkConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [watermarkConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('mk_download_jobs_v1', JSON.stringify(jobs));
    } catch {
      // Ignore storage quota errors
    }
  }, [jobs]);

  useEffect(() => {
    return () => {
      pollingTimers.current.forEach((timerId) => window.clearInterval(timerId));
      pollingTimers.current.clear();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((current) => (current === msg ? null : current));
    }, 4500);
  };

  const notifyCompletion = (title: string) => {
    showToast(`اكتمل تحميل ومعالجة: ${title}`);
    if (
      settings.backgroundNotifications &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification('MK Video Downloader', {
          body: `تم حفظ الفيديو بنجاح: ${title}`,
        });
      } catch {
        // Ignore notification errors in headless contexts
      }
    }
  };

  const pollJobStatus = (jobId: string, videoTitle: string) => {
    if (pollingTimers.current.has(jobId)) return;

    const timerId = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (!res.ok) {
          window.clearInterval(timerId);
          pollingTimers.current.delete(jobId);
          return;
        }
        const data = (await res.json()) as {
          status: DownloadJob['status'];
          progress: number;
          stageLabelAr: string;
          fileUrl?: string;
          fileSizeMb?: number;
          errorMessage?: string;
        };

        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: data.status,
                  progress: data.progress,
                  stageLabelAr: data.stageLabelAr,
                  fileUrl: data.fileUrl ?? j.fileUrl,
                  fileSizeMb: data.fileSizeMb ?? j.fileSizeMb,
                  errorMessage: data.errorMessage ?? j.errorMessage,
                }
              : j,
          ),
        );

        if (data.status === 'completed' || data.status === 'failed') {
          window.clearInterval(timerId);
          pollingTimers.current.delete(jobId);
          if (data.status === 'completed') {
            notifyCompletion(videoTitle);
          }
        }
      } catch {
        // Keep polling on transient error
      }
    }, 450);

    pollingTimers.current.set(jobId, timerId);
  };

  const handleStartDownload = async (
    video: AnalyzedVideo,
    qualityId: string,
    saveFolder: string,
  ) => {
    const quality = video.qualities.find((q) => q.id === qualityId) || video.qualities[0];
    const watermarkPngBase64 =
      quality.format === 'mp4' && watermarkConfig.enabled
        ? await rasterizeWatermarkToPngDataUrl(watermarkConfig)
        : undefined;

    const res = await fetch('/api/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        video,
        quality,
        saveFolder,
        watermarkConfig,
        watermarkPngBase64,
        encodingEfficiency: settings.encodingEfficiency,
      }),
    });

    const data = (await res.json()) as { jobId?: string; error?: string };
    if (!res.ok || !data.jobId) {
      showToast(data.error || 'تعذر بدء مهمة التحميل.');
      return;
    }

    const newJob: DownloadJob = {
      id: data.jobId,
      video,
      quality,
      saveFolder,
      watermarkApplied: quality.format === 'mp4' && watermarkConfig.enabled,
      watermarkPreset: watermarkConfig.preset,
      status: 'queued',
      progress: 5,
      stageLabelAr: 'في قائمة الانتظار...',
      createdAt: new Date().toISOString(),
    };

    setJobs((prev) => [newJob, ...prev]);
    showToast('بدأ التحميل في الخلفية...');
    pollJobStatus(data.jobId, video.title);
  };

  const handleDeleteJob = async (jobId: string) => {
    const timer = pollingTimers.current.get(jobId);
    if (timer) {
      window.clearInterval(timer);
      pollingTimers.current.delete(jobId);
    }
    try {
      await fetch(`/api/files/${jobId}`, { method: 'DELETE' });
    } catch {
      // Remove local record even if server restarted
    }
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  const activeJobs = jobs.filter(
    (j) => j.status === 'queued' || j.status === 'downloading' || j.status === 'processing',
  );

  const navItems: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: <Home className="w-5 h-5" /> },
    {
      id: 'downloads',
      label: activeJobs.length > 0 ? `التحميلات (${activeJobs.length})` : 'التحميلات',
      shortLabel: 'التحميلات',
      icon: <Download className="w-5 h-5" />,
    },
    {
      id: 'watermark',
      label: 'العلامة المائية',
      shortLabel: 'الشعار',
      icon: <Shield className="w-5 h-5" />,
    },
    { id: 'settings', label: 'الإعدادات', shortLabel: 'الإعدادات', icon: <Settings className="w-5 h-5" /> },
    { id: 'about', label: 'حول التطبيق', shortLabel: 'التطبيق', icon: <Info className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-10">
      {/* Sticky Top App Bar (3-zone contract on desktop, compact 52px on mobile) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/90 dark:bg-[#0E1714]/90 backdrop-blur-md border-b border-[#DCE4E0] dark:border-[#1E2E28]">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('home');
            }}
            className="font-display text-base md:text-lg font-extrabold tracking-tight text-[#101B17] dark:text-[#EDF4F1] whitespace-nowrap shrink-0"
          >
            MK Video Downloader
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0D6E52] dark:border-[#4ADEAC] text-[#0D6E52] dark:text-[#4ADEAC]'
                      : 'border-transparent text-[#4A5D55] dark:text-[#9BB0A7] hover:text-[#101B17] dark:hover:text-[#EDF4F1]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action (Theme Switch) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              aria-label={settings.theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الليلي'}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EDF2EF] dark:bg-[#1A2924] text-[#101B17] dark:text-[#EDF4F1] hover:bg-[#DFE8E3] dark:hover:bg-[#233730] text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#E2B86B]" />
                  <span>الوضع الفاتح</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#0D6E52]" />
                  <span>الوضع الليلي</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 pt-6 md:pt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'home' && (
              <HomeView
                settings={settings}
                watermarkConfig={watermarkConfig}
                activeJobs={activeJobs}
                onStartDownload={handleStartDownload}
                onNavigateWatermark={() => setActiveTab('watermark')}
                onNavigateDownloads={() => setActiveTab('downloads')}
              />
            )}
            {activeTab === 'downloads' && (
              <DownloadsView
                jobs={jobs}
                onDeleteJob={handleDeleteJob}
                onNavigateHome={() => setActiveTab('home')}
              />
            )}
            {activeTab === 'watermark' && (
              <WatermarkSettingsView
                config={watermarkConfig}
                onChange={setWatermarkConfig}
              />
            )}
            {activeTab === 'settings' && (
              <SettingsView settings={settings} onChange={setSettings} />
            )}
            {activeTab === 'about' && <AboutView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Material 3 Snackbar / Background Notification Banner */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:max-w-md z-50 rounded-2xl bg-[#101B17] dark:bg-[#EDF4F1] text-white dark:text-[#101B17] px-4 py-3 shadow-lg flex items-center gap-3 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4ADEAC] dark:text-[#0D6E52] shrink-0" />
          <span dir="auto" className="truncate">{toastMsg}</span>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Thumb Zone, 64px height <= 15% cap) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-[#0E1714]/95 backdrop-blur-md border-t border-[#DCE4E0] dark:border-[#1E2E28] grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                active
                  ? 'text-[#0D6E52] dark:text-[#4ADEAC]'
                  : 'text-[#52655D] dark:text-[#8BA197]'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-semibold whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
