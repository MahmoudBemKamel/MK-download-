import React from 'react';
import { Bell, Cpu, FolderOpen, Moon, Sun } from 'lucide-react';
import type { AppSettings, EncodingEfficiency } from '../domain/types';

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

const EFFICIENCY_MODES: { id: EncodingEfficiency; title: string; desc: string }[] = [
  {
    id: 'fast',
    title: 'توفير البطارية والمعالج (Fast)',
    desc: 'أسرع معالجة ممكنة بأقل استهلاك لموارد الهاتف',
  },
  {
    id: 'balanced',
    title: 'متوازن (الموصى به)',
    desc: 'توازن مثالي بين سرعة FFmpeg والحفاظ على دقة الإطارات',
  },
  {
    id: 'quality',
    title: 'أقصى جودة بصرية',
    desc: 'ضغط أدق للحفاظ على التفاصيل الدقيقة في مقاطع 1080p',
  },
];

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onChange }) => {
  const handleToggleNotifications = async () => {
    const nextValue = !settings.backgroundNotifications;
    if (nextValue && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore permission prompt errors in restricted iframes
      }
    }
    onChange({ ...settings, backgroundNotifications: nextValue });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#101B17] dark:text-[#EDF4F1]">
          إعدادات التطبيق
        </h1>
        <p className="mt-1 text-sm text-[#52655D] dark:text-[#8BA197]">
          تخصيص المظهر، مجلد الحفظ الافتراضي، الإشعارات، وكفاءة معالجة الفيديو عبر FFmpeg.
        </p>
      </div>

      {/* Theme Section */}
      <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
          المظهر العام (Material 3)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChange({ ...settings, theme: 'light' })}
            className={`min-h-[56px] p-4 rounded-2xl border flex items-center gap-3 text-right cursor-pointer transition-colors ${
              settings.theme === 'light'
                ? 'bg-[#E6F4EF] border-[#0D6E52] text-[#0D6E52]'
                : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832] text-[#101B17] dark:text-[#EDF4F1]'
            }`}
          >
            <Sun className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-sm font-semibold">الوضع الفاتح</div>
              <div className="text-xs opacity-80">تباين نهاري مريح وواضح</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...settings, theme: 'dark' })}
            className={`min-h-[56px] p-4 rounded-2xl border flex items-center gap-3 text-right cursor-pointer transition-colors ${
              settings.theme === 'dark'
                ? 'bg-[#17362B] border-[#4ADEAC] text-[#4ADEAC]'
                : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832] text-[#101B17] dark:text-[#EDF4F1]'
            }`}
          >
            <Moon className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-sm font-semibold">الوضع الليلي</div>
              <div className="text-xs opacity-80">مريح للعين وموفر لشاشات AMOLED</div>
            </div>
          </button>
        </div>
      </section>

      {/* Storage & Quality */}
      <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
          التخزين والجودة الافتراضية
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="default-folder-input"
              className="block text-xs font-semibold text-[#52655D] dark:text-[#8BA197] mb-1.5"
            >
              مجلد الحفظ الافتراضي
            </label>
            <div className="relative">
              <input
                id="default-folder-input"
                type="text"
                dir="ltr"
                value={settings.defaultSaveFolder}
                onChange={(e) => onChange({ ...settings, defaultSaveFolder: e.target.value })}
                className="w-full h-11 pr-10 pl-3 rounded-xl bg-[#F2F5F3] dark:bg-[#0D1613] border border-[#CBD6D0] dark:border-[#2A3F38] text-sm text-[#101B17] dark:text-[#EDF4F1] focus:outline-none focus:ring-2 focus:ring-[#0D6E52] dark:focus:ring-[#4ADEAC]"
              />
              <FolderOpen className="w-4 h-4 text-[#52655D] dark:text-[#8BA197] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label
              htmlFor="default-quality-select"
              className="block text-xs font-semibold text-[#52655D] dark:text-[#8BA197] mb-1.5"
            >
              الجودة المفضلة تلقائياً
            </label>
            <select
              id="default-quality-select"
              value={settings.defaultQualityId}
              onChange={(e) => onChange({ ...settings, defaultQualityId: e.target.value })}
              className="w-full h-11 px-3 rounded-xl bg-[#F2F5F3] dark:bg-[#0D1613] border border-[#CBD6D0] dark:border-[#2A3F38] text-sm text-[#101B17] dark:text-[#EDF4F1] focus:outline-none focus:ring-2 focus:ring-[#0D6E52] dark:focus:ring-[#4ADEAC]"
            >
              <option value="1080p">Full HD 1080p</option>
              <option value="720p">HD 720p</option>
              <option value="480p">SD 480p</option>
              <option value="audio">صوت فقط MP3</option>
            </select>
          </div>
        </div>

        {/* Notifications toggle */}
        <div className="pt-4 border-t border-[#E6ECE9] dark:border-[#20302A] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDF2EF] dark:bg-[#1A2924] text-[#0D6E52] dark:text-[#4ADEAC] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#101B17] dark:text-[#EDF4F1]">
                إشعارات التحميل في الخلفية
              </div>
              <div className="text-xs text-[#52655D] dark:text-[#8BA197]">
                إظهار تنبيه عند اكتمال تحميل ومعالجة الفيديو
              </div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.backgroundNotifications}
            onClick={handleToggleNotifications}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              settings.backgroundNotifications
                ? 'bg-[#0D6E52] dark:bg-[#4ADEAC] text-white dark:text-[#062118]'
                : 'bg-[#EDF2EF] dark:bg-[#1A2924] text-[#52655D] dark:text-[#8BA197]'
            }`}
          >
            {settings.backgroundNotifications ? 'مفعّل' : 'متوقف'}
          </button>
        </div>
      </section>

      {/* FFmpeg Efficiency Mode */}
      <section className="rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-[#0D6E52] dark:text-[#4ADEAC]" />
          <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
            كفاءة معالجة الفيديو (FFmpeg)
          </h2>
        </div>

        <div className="space-y-2.5">
          {EFFICIENCY_MODES.map((mode) => {
            const active = settings.encodingEfficiency === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChange({ ...settings, encodingEfficiency: mode.id })}
                className={`w-full p-4 rounded-2xl border text-right cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#E6F4EF] dark:bg-[#17362B] border-[#0D6E52] dark:border-[#4ADEAC]'
                    : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832]'
                }`}
              >
                <div className="text-sm font-semibold text-[#101B17] dark:text-[#EDF4F1]">
                  {mode.title}
                </div>
                <div className="text-xs text-[#52655D] dark:text-[#8BA197] mt-0.5">{mode.desc}</div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
