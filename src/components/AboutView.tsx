import React, { useEffect, useState } from 'react';
import { Check, Code2, Copy, Download, GitBranch, Layers } from 'lucide-react';
import { WatermarkGraphic } from './WatermarkEmblems';

interface AndroidProjectFile {
  path: string;
  content: string;
}

const MODULES = [
  {
    num: '01.',
    title: 'استخراج بيانات الفيديو (VideoExtractor)',
    desc: 'التعرف الذكي على روابط X وFacebook وInstagram وTikTok وYouTube واستخراج الدقة والمدة.',
  },
  {
    num: '02.',
    title: 'تنزيل الملف في الخلفية (DownloadWorker)',
    desc: 'مهام WorkManager مدعومة بإشعارات أمامية لنسبة الإنجاز دون انقطاع.',
  },
  {
    num: '03.',
    title: 'معالجة الفيديو الفعّالة (VideoProcessor)',
    desc: 'أوامر FFmpegKit محسّنة تدمج المسار المرئي مع نسخ الصوت (-c:a copy) لتقليل استهلاك المعالج.',
  },
  {
    num: '04.',
    title: 'محرك العلامة المائية (WatermarkEngine)',
    desc: 'توليد شعار محمود بن كامل بدقة عالية وحساب إحداثيات الزوايا نسبياً لأي دقة فيديو.',
  },
  {
    num: '05.',
    title: 'إدارة الملفات والتخزين (MediaFileManager)',
    desc: 'حفظ مباشر عبر Android MediaStore مع دعم التشغيل والمشاركة والحذف الآمن.',
  },
  {
    num: '06.',
    title: 'واجهة المستخدم (Material 3 Compose UI)',
    desc: 'تصميم عربي RTL بالكامل متوافق مع الوضع الليلي والفاتح ومهيأ لتجربة اللمس السلسة.',
  },
];

export const AboutView: React.FC = () => {
  const [androidFiles, setAndroidFiles] = useState<AndroidProjectFile[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('');
  const [copiedGitCmd, setCopiedGitCmd] = useState(false);

  const gitInitSnippet = [
    'git init',
    'git add .',
    'git commit -m "Initial MK Video Downloader Android project"',
    'git branch -M main',
    'git remote add origin https://github.com/USERNAME/MKVideoDownloader.git',
    'git push -u origin main',
  ].join('\n');

  const handleCopyGitCmd = async () => {
    try {
      await navigator.clipboard.writeText(gitInitSnippet);
      setCopiedGitCmd(true);
      setTimeout(() => setCopiedGitCmd(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  useEffect(() => {
    fetch('/api/android-project/tree')
      .then((r) => r.json())
      .then((data: { files?: AndroidProjectFile[] }) => {
        if (Array.isArray(data.files) && data.files.length > 0) {
          setAndroidFiles(data.files);
          const mainKt = data.files.find((f) => f.path.endsWith('WatermarkEngine.kt'));
          setSelectedFilePath(mainKt ? mainKt.path : data.files[0].path);
        }
      })
      .catch(() => {
        // Non-fatal
      });
  }, []);

  const activeFile = androidFiles.find((f) => f.path === selectedFilePath);

  return (
    <div className="space-y-8">
      {/* Brand Identity Card */}
      <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src="/src/assets/images/app_logo_mk_1795807920503.jpg"
              alt="شعار MK Video Downloader"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover shadow-md shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#101B17] dark:text-[#EDF4F1]">
                MK Video Downloader
              </h1>
              <p className="mt-1 text-sm text-[#52655D] dark:text-[#8BA197]">
                الهوية الرسمية لمحمود بن كامل · تصميم Material 3 · مشروع Android Native جاهز للبناء (APK)
              </p>
            </div>
          </div>

          <a
            href="/api/android-project.zip"
            download="MKVideoDownloader-Android-Kotlin.zip"
            className="min-h-[48px] px-6 rounded-2xl bg-[#0D6E52] hover:bg-[#0A5841] dark:bg-[#4ADEAC] dark:hover:bg-[#38C998] text-white dark:text-[#062118] font-semibold text-sm flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>تحميل مشروع Android (ZIP)</span>
          </a>
        </div>

        {/* Showcase of the 3 Geometric Marks */}
        <div className="mt-8 pt-6 border-t border-[#E6ECE9] dark:border-[#20302A]">
          <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1] mb-4">
            الهوية البصرية لشعار «محمود بن كامل»
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#0F1B17] p-5 flex flex-col items-center gap-3 text-center">
              <div className="w-24 h-24">
                <WatermarkGraphic preset="seal" className="w-full h-full" />
              </div>
              <div className="text-xs font-medium text-[#D1DFD9]">الختم الهندسي المترابط</div>
            </div>
            <div className="rounded-2xl bg-[#0F1B17] p-5 flex flex-col items-center gap-3 text-center">
              <div className="w-28 h-24 flex items-center justify-center">
                <WatermarkGraphic preset="monogram" className="w-full h-auto" />
              </div>
              <div className="text-xs font-medium text-[#D1DFD9]">شعار MK الأيقوني</div>
            </div>
            <div className="rounded-2xl bg-[#0F1B17] p-5 flex flex-col items-center gap-3 text-center">
              <div className="w-36 h-24 flex items-center justify-center">
                <WatermarkGraphic preset="minimal" className="w-full h-auto" />
              </div>
              <div className="text-xs font-medium text-[#D1DFD9]">توقيع الزاوية الخطي</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Layer Modular Architecture */}
      <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-[#0D6E52] dark:text-[#4ADEAC]" />
          <h2 className="font-display text-lg font-bold text-[#101B17] dark:text-[#EDF4F1]">
            البنية التقنية المعيارية للتطبيق (Kotlin + Jetpack Compose)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => (
            <div
              key={m.num}
              className="p-4 rounded-2xl bg-[#F7FAF8] dark:bg-[#172520] border border-[#DCE4E0] dark:border-[#263832]"
            >
              <div dir="ltr" className="inline-block text-xs font-mono-tabular font-semibold text-[#B5893A] dark:text-[#E2B86B]">
                {m.num}
              </div>
              <h3 className="mt-1 font-display text-sm font-bold text-[#101B17] dark:text-[#EDF4F1]">
                {m.title}
              </h3>
              <p className="mt-1.5 text-xs text-[#52655D] dark:text-[#8BA197] leading-relaxed">
                {m.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* GitHub Actions APK Build Guide */}
      <section
        data-testid="github-build-guide"
        className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 md:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GitBranch className="w-5 h-5 text-[#0D6E52] dark:text-[#4ADEAC]" />
            <h2 className="font-display text-lg font-bold text-[#101B17] dark:text-[#EDF4F1]">
              تعليمات بناء ملف APK تلقائياً عبر GitHub
            </h2>
          </div>
          <span dir="ltr" className="text-xs font-mono-tabular text-[#52655D] dark:text-[#8BA197]">
            .github/workflows/build-apk.yml
          </span>
        </div>

        <p className="text-sm text-[#52655D] dark:text-[#8BA197] leading-relaxed">
          حزمة المشروع المضغوطة (ZIP) تحتوي بالفعل على ملف <span dir="ltr" className="font-mono-tabular font-semibold">build-apk.yml</span> لبناء ملفات Debug وRelease APK سحابياً على خوادم GitHub دون الحاجة لتثبيت Android Studio على جهازك.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#F7FAF8] dark:bg-[#172520] border border-[#DCE4E0] dark:border-[#263832] space-y-2.5">
            <div dir="ltr" className="inline-block text-xs font-mono-tabular font-semibold text-[#B5893A] dark:text-[#E2B86B]">
              01.
            </div>
            <h3 className="font-display text-sm font-bold text-[#101B17] dark:text-[#EDF4F1]">
              فك الضغط ورفع المشروع إلى GitHub
            </h3>
            <p className="text-xs text-[#52655D] dark:text-[#8BA197] leading-relaxed">
              حمّل حزمة المشروع من الزر بالأعلى، فك الضغط داخل مجلد، ثم ارفع الملفات إلى مستودع GitHub جديد عبر الأوامر المقابلة.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7FAF8] dark:bg-[#172520] border border-[#DCE4E0] dark:border-[#263832] space-y-2.5">
            <div dir="ltr" className="inline-block text-xs font-mono-tabular font-semibold text-[#B5893A] dark:text-[#E2B86B]">
              02.
            </div>
            <h3 className="font-display text-sm font-bold text-[#101B17] dark:text-[#EDF4F1]">
              تشغيل البناء وتحميل ملف APK
            </h3>
            <p className="text-xs text-[#52655D] dark:text-[#8BA197] leading-relaxed">
              انتقل إلى تبويب <span className="font-semibold">Actions</span> في المستودع واختر <span dir="ltr" className="font-mono-tabular">Build Android APK</span>. بعد انتهاء التشغيل ستجد ملفات APK جاهزة في قسم <span dir="ltr" className="font-mono-tabular">Artifacts</span>.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7FAF8] dark:bg-[#172520] border border-[#DCE4E0] dark:border-[#263832] space-y-2.5">
            <div dir="ltr" className="inline-block text-xs font-mono-tabular font-semibold text-[#B5893A] dark:text-[#E2B86B]">
              03.
            </div>
            <h3 className="font-display text-sm font-bold text-[#101B17] dark:text-[#EDF4F1]">
              تفعيل التوقيع التلقائي للنسخة النهائية (اختياري)
            </h3>
            <p className="text-xs text-[#52655D] dark:text-[#8BA197] leading-relaxed">
              لتوقيع نسخة Release تلقائياً، أضف أسرار المستودع في <span dir="ltr" className="font-mono-tabular">Settings · Secrets · Actions</span> وهي: <span dir="ltr" className="font-mono-tabular">SIGNING_KEY_BASE64</span> و<span dir="ltr" className="font-mono-tabular">KEY_ALIAS</span> و<span dir="ltr" className="font-mono-tabular">KEY_STORE_PASSWORD</span> و<span dir="ltr" className="font-mono-tabular">KEY_PASSWORD</span>.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B1210] text-[#D8E6E0] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#9BB0A7]">أوامر الرفع السريع إلى GitHub</span>
              <button
                type="button"
                onClick={handleCopyGitCmd}
                className="min-h-[32px] px-2.5 rounded-lg bg-[#1A2924] hover:bg-[#233730] text-[#EDF4F1] text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {copiedGitCmd ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4ADEAC]" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ الأوامر</span>
                  </>
                )}
              </button>
            </div>
            <pre dir="ltr" className="text-[11px] font-mono-tabular leading-relaxed overflow-x-auto text-[#D8E6E0]">
              <code>{gitInitSnippet}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Android Kotlin Source Code Browser */}
      {androidFiles.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 md:p-8 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Code2 className="w-5 h-5 text-[#0D6E52] dark:text-[#4ADEAC]" />
              <h2 className="font-display text-lg font-bold text-[#101B17] dark:text-[#EDF4F1]">
                استعراض ملفات مشروع Android الجاهز للبناء
              </h2>
            </div>
            <span className="text-xs font-mono-tabular text-[#52655D] dark:text-[#8BA197]">
              {androidFiles.length} ملفاً
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-1.5 max-h-80 overflow-y-auto pl-1">
              {androidFiles.map((file) => {
                const active = file.path === selectedFilePath;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFilePath(file.path)}
                    dir="ltr"
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono-tabular truncate cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#E6F4EF] dark:bg-[#17362B] text-[#0D6E52] dark:text-[#4ADEAC] font-semibold'
                        : 'text-[#4A5D55] dark:text-[#9BB0A7] hover:bg-[#F2F5F3] dark:hover:bg-[#1A2924]'
                    }`}
                  >
                    {file.path}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 rounded-2xl bg-[#0B1210] text-[#D8E6E0] p-4 overflow-x-auto max-h-80">
              <pre dir="ltr" className="text-xs font-mono-tabular leading-relaxed">
                <code>{activeFile?.content || ''}</code>
              </pre>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
