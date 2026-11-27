import React, { useState } from 'react';
import {
  Download,
  FolderOpen,
  Play,
  Share2,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import type { DownloadJob } from '../domain/types';
import { PlatformIcon } from './PlatformIcons';

interface DownloadsViewProps {
  jobs: DownloadJob[];
  onDeleteJob: (jobId: string) => Promise<void>;
  onNavigateHome: () => void;
}

export const DownloadsView: React.FC<DownloadsViewProps> = ({
  jobs,
  onDeleteJob,
  onNavigateHome,
}) => {
  const [playingJob, setPlayingJob] = useState<DownloadJob | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const activeJobs = jobs.filter(
    (j) => j.status === 'queued' || j.status === 'downloading' || j.status === 'processing',
  );
  const finishedJobs = jobs.filter((j) => j.status === 'completed' || j.status === 'failed');

  const handleShare = async (job: DownloadJob) => {
    const shareUrl = `${window.location.origin}${job.fileUrl || ''}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: job.video.title,
          text: `${job.video.title} — تم التحميل عبر MK Video Downloader`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback(`تم نسخ رابط الفيديو «${job.video.title}» للمشاركة.`);
        setTimeout(() => setShareFeedback(null), 3500);
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101B17] dark:text-[#EDF4F1]">
            سجل التحميلات
          </h1>
          <p className="mt-1 text-sm text-[#52655D] dark:text-[#8BA197]">
            إدارة الفيديوهات المحفوظة، تشغيلها بالعلامة المائية، مشاركتها، أو حذفها.
          </p>
        </div>
        <div className="text-xs font-mono-tabular text-[#52655D] dark:text-[#8BA197]">
          إجمالي العناصر: {jobs.length}
        </div>
      </div>

      {shareFeedback && (
        <div
          role="status"
          className="p-3.5 rounded-2xl bg-[#E6F4EF] dark:bg-[#17362B] border border-[#0D6E52]/30 dark:border-[#4ADEAC]/30 text-sm text-[#0D6E52] dark:text-[#4ADEAC]"
        >
          {shareFeedback}
        </div>
      )}

      {/* Active Queue */}
      {activeJobs.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
            قيد التحميل والمعالجة ({activeJobs.length})
          </h2>
          <div className="space-y-4">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-2xl bg-[#F7FAF8] dark:bg-[#172520] border border-[#DCE4E0] dark:border-[#263832] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlatformIcon platform={job.video.platform} className="w-4 h-4 shrink-0 text-[#0D6E52] dark:text-[#4ADEAC]" />
                    <span className="font-semibold text-sm text-[#101B17] dark:text-[#EDF4F1] truncate">
                      {job.video.title}
                    </span>
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-[#0D6E52] dark:text-[#4ADEAC] shrink-0">
                    {job.progress}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#DCE4E0] dark:bg-[#0D1613] overflow-hidden">
                  <div
                    className="h-full bg-[#0D6E52] dark:bg-[#4ADEAC] transition-all duration-300"
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#52655D] dark:text-[#8BA197]">
                  <span>{job.stageLabelAr}</span>
                  <span>
                    {job.quality.label} · Movies/{job.saveFolder}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Completed History */}
      {finishedJobs.length === 0 && activeJobs.length === 0 ? (
        <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#EDF2EF] dark:bg-[#1A2924] text-[#0D6E52] dark:text-[#4ADEAC] flex items-center justify-center mx-auto mb-4">
            <Video className="w-7 h-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#101B17] dark:text-[#EDF4F1]">
            لا توجد فيديوهات محمّلة بعد
          </h2>
          <p className="mt-2 text-sm text-[#52655D] dark:text-[#8BA197] max-w-md mx-auto">
            ابدأ بلصق رابط فيديو في الصفحة الرئيسية وسيظهر هنا فور انتهاء التحميل ومعالجة العلامة المائية.
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-6 h-11 px-6 rounded-2xl bg-[#0D6E52] hover:bg-[#0A5841] dark:bg-[#4ADEAC] dark:hover:bg-[#38C998] text-white dark:text-[#062118] font-semibold text-sm cursor-pointer transition-colors"
          >
            الانتقال لتحليل رابط
          </button>
        </section>
      ) : (
        finishedJobs.length > 0 && (
          <section className="space-y-3" data-testid="downloads-history-list">
            {finishedJobs.map((job) => (
              <article
                key={job.id}
                className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-28 sm:w-32 aspect-video rounded-2xl overflow-hidden bg-[#101B17] shrink-0 relative">
                    <img
                      src={job.video.thumbnailUrl}
                      alt={job.video.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 dir="auto" className="font-display font-bold text-sm sm:text-base text-[#101B17] dark:text-[#EDF4F1] truncate">
                      {job.video.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#52655D] dark:text-[#8BA197]">
                      <span>{job.video.platformNameAr}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono-tabular">{job.quality.label}</span>
                      {job.fileSizeMb && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono-tabular">{job.fileSizeMb} MB</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>
                        {job.watermarkApplied ? 'بشعار محمود بن كامل' : 'بدون علامة مائية'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#52655D] dark:text-[#8BA197]">
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono-tabular">Movies/{job.saveFolder}</span>
                    </div>
                    {job.status === 'failed' && (
                      <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                        فشل التحميل: {job.errorMessage || 'خطأ غير معروف'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {job.status === 'completed' && job.fileUrl && (
                    <>
                      <button
                        type="button"
                        onClick={() => setPlayingJob(job)}
                        aria-label={`تشغيل ${job.video.title}`}
                        className="min-h-[44px] px-4 rounded-xl bg-[#0D6E52] hover:bg-[#0A5841] dark:bg-[#4ADEAC] dark:hover:bg-[#38C998] text-white dark:text-[#062118] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Play className="w-4 h-4" />
                        <span>تشغيل</span>
                      </button>

                      <a
                        href={`${job.fileUrl}?download=1`}
                        download
                        aria-label={`حفظ ملف ${job.video.title}`}
                        className="min-h-[44px] px-3.5 rounded-xl bg-[#EDF2EF] dark:bg-[#1A2924] text-[#101B17] dark:text-[#EDF4F1] hover:bg-[#DCE5DF] dark:hover:bg-[#233730] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>حفظ</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleShare(job)}
                        aria-label={`مشاركة ${job.video.title}`}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-[#EDF2EF] dark:bg-[#1A2924] text-[#101B17] dark:text-[#EDF4F1] hover:bg-[#DCE5DF] dark:hover:bg-[#233730] flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteJob(job.id)}
                    aria-label={`حذف ${job.video.title}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FEF2F2] dark:bg-[#2C1417] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEE2E2] dark:hover:bg-[#3D1D21] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </section>
        )
      )}

      {/* Video Player Modal */}
      {playingJob && playingJob.fileUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`مشغل الفيديو: ${playingJob.video.title}`}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-3xl rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6ECE9] dark:border-[#20302A]">
              <h3 dir="auto" className="font-display font-bold text-sm sm:text-base text-[#101B17] dark:text-[#EDF4F1] truncate">
                {playingJob.video.title}
              </h3>
              <button
                type="button"
                onClick={() => setPlayingJob(null)}
                aria-label="إغلاق المشغل"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#52655D] dark:text-[#8BA197] hover:bg-[#EDF2EF] dark:hover:bg-[#1D2D27] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center p-2">
              {playingJob.quality.format === 'mp3' ? (
                <div className="w-full p-8 flex flex-col items-center gap-4 text-white">
                  <p className="text-sm">{playingJob.video.title}</p>
                  <audio controls autoPlay src={playingJob.fileUrl} className="w-full max-w-md" />
                </div>
              ) : (
                <video
                  controls
                  autoPlay
                  loop
                  playsInline
                  src={playingJob.fileUrl}
                  className="w-full max-h-[70vh] rounded-xl"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
