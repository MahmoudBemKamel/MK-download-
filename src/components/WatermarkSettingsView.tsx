import React, { useState } from 'react';
import { Maximize2, Minimize2, Upload } from 'lucide-react';
import type { WatermarkConfig, WatermarkPosition, WatermarkPreset } from '../domain/types';
import { POSITION_LABELS_AR } from '../domain/watermarkMath';
import { WatermarkGraphic } from './WatermarkEmblems';

interface WatermarkSettingsViewProps {
  config: WatermarkConfig;
  onChange: (next: WatermarkConfig) => void;
}

const PRESETS: { id: Exclude<WatermarkPreset, 'custom'>; title: string; subtitle: string }[] = [
  {
    id: 'seal',
    title: 'ختم محمود بن كامل الهندسي',
    subtitle: '«كامل» يحيط بـ «محمود» مع «بن» في الأسفل',
  },
  {
    id: 'monogram',
    title: 'شعار MK المتداخل',
    subtitle: 'أحرف MK الهندسية مع التوقيع العربي',
  },
  {
    id: 'minimal',
    title: 'شارة الزاوية الخطية',
    subtitle: 'توقيع أفقي نحيف يناسب الشروحات الطولية',
  },
];

const CORNERS: WatermarkPosition[] = ['top-right', 'top-left', 'bottom-right', 'bottom-left'];

export const WatermarkSettingsView: React.FC<WatermarkSettingsViewProps> = ({
  config,
  onChange,
}) => {
  const [previewAspect, setPreviewAspect] = useState<'16:9' | '9:16'>('16:9');
  const [zoomLogoInspect, setZoomLogoInspect] = useState(false);

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          ...config,
          enabled: true,
          preset: 'custom',
          customImageDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const positionClassMap: Record<WatermarkPosition, string> = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101B17] dark:text-[#EDF4F1]">
            إعدادات العلامة المائية
          </h1>
          <p className="mt-1 text-sm text-[#52655D] dark:text-[#8BA197]">
            خصّص ظهور شعار محمود بن كامل على الفيديو واضبط الحجم والشفافية والزاوية مع معاينة فورية.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={config.enabled}
          onClick={() => onChange({ ...config, enabled: !config.enabled })}
          className={`min-h-[44px] px-4 rounded-2xl border text-sm font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
            config.enabled
              ? 'bg-[#0D6E52] dark:bg-[#4ADEAC] border-transparent text-white dark:text-[#062118]'
              : 'bg-white dark:bg-[#131F1B] border-[#CBD6D0] dark:border-[#2A3F38] text-[#101B17] dark:text-[#EDF4F1]'
          }`}
        >
          <span>{config.enabled ? 'العلامة المائية مفعّلة' : 'العلامة المائية متوقفة'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Preview Canvas */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-5 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[#101B17] dark:text-[#EDF4F1]">
              معاينة حية على إطار الفيديو
            </h2>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EDF2EF] dark:bg-[#1A2924]">
                <button
                  type="button"
                  onClick={() => setPreviewAspect('16:9')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewAspect === '16:9'
                      ? 'bg-white dark:bg-[#0D1613] text-[#101B17] dark:text-[#EDF4F1] shadow-sm'
                      : 'text-[#52655D] dark:text-[#8BA197]'
                  }`}
                >
                  أفقي 16:9
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewAspect('9:16')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewAspect === '9:16'
                      ? 'bg-white dark:bg-[#0D1613] text-[#101B17] dark:text-[#EDF4F1] shadow-sm'
                      : 'text-[#52655D] dark:text-[#8BA197]'
                  }`}
                >
                  عمودي 9:16
                </button>
              </div>

              <button
                type="button"
                onClick={() => setZoomLogoInspect((z) => !z)}
                aria-label="فحص الشعار عن قرب"
                className="min-h-[36px] px-3 rounded-xl bg-[#EDF2EF] dark:bg-[#1A2924] text-xs font-semibold text-[#101B17] dark:text-[#EDF4F1] flex items-center gap-1.5 cursor-pointer"
              >
                {zoomLogoInspect ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{zoomLogoInspect ? 'حجم العرض' : 'تكبير الشعار'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center bg-[#0B1210] rounded-2xl p-4 min-h-[340px]">
            {zoomLogoInspect ? (
              <div className="w-56 h-56 flex items-center justify-center p-4">
                <WatermarkGraphic
                  preset={config.preset}
                  customImageDataUrl={config.customImageDataUrl}
                  className="w-full h-full"
                />
              </div>
            ) : (
              <div
                data-testid="watermark-live-preview"
                className={`relative overflow-hidden rounded-xl bg-black shadow-lg transition-all ${
                  previewAspect === '16:9' ? 'w-full aspect-video' : 'w-[220px] aspect-[9/16]'
                }`}
              >
                <img
                  src={
                    previewAspect === '16:9'
                      ? '/src/assets/images/watermark_preview_bg_1795807922682.jpg'
                      : '/src/assets/images/thumb_tiktok_vertical_1795807922523.jpg'
                  }
                  alt="إطار معاينة العلامة المائية"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {config.enabled && (
                  <div
                    data-testid="watermark-overlay-node"
                    className={`absolute pointer-events-none transition-all duration-150 ${positionClassMap[config.position]}`}
                    style={{
                      width: `${config.scalePercent}%`,
                      opacity: config.opacityPercent / 100,
                    }}
                  >
                    <WatermarkGraphic
                      preset={config.preset}
                      customImageDataUrl={config.customImageDataUrl}
                      className="w-full h-auto"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52655D] dark:text-[#8BA197]">
            <span>الموضع الحالي: {POSITION_LABELS_AR[config.position]}</span>
            <span className="font-mono-tabular">
              الحجم: {config.scalePercent}% · الشفافية: {config.opacityPercent}%
            </span>
          </div>
        </section>

        {/* Controls Panel */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#131F1B] border border-[#dce4e0] dark:border-[#243630] p-5 md:p-6 space-y-6">
          {/* Preset Picker */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#101B17] dark:text-[#EDF4F1]">اختيار تصميم الشعار</h2>
            <div className="space-y-2.5">
              {PRESETS.map((preset) => {
                const active = config.preset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChange({ ...config, preset: preset.id })}
                    className={`w-full p-3 rounded-2xl border flex items-center gap-3 text-right cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#E6F4EF] dark:bg-[#17362B] border-[#0D6E52] dark:border-[#4ADEAC]'
                        : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832] hover:border-[#0D6E52]/40'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#101B17] p-1.5 shrink-0 flex items-center justify-center">
                      <WatermarkGraphic preset={preset.id} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#101B17] dark:text-[#EDF4F1]">
                        {preset.title}
                      </div>
                      <div className="text-xs text-[#52655D] dark:text-[#8BA197] mt-0.5">
                        {preset.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Custom Logo Upload */}
              <label className="w-full min-h-[56px] p-3 rounded-2xl border border-dashed border-[#0D6E52]/50 dark:border-[#4ADEAC]/50 bg-[#F7FAF8] dark:bg-[#172520] flex items-center justify-between gap-3 cursor-pointer hover:bg-[#EDF5F1] dark:hover:bg-[#1C2F28] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F4EF] dark:bg-[#17362B] text-[#0D6E52] dark:text-[#4ADEAC] flex items-center justify-center">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#101B17] dark:text-[#EDF4F1]">
                      إضافة شعار مخصص (PNG / SVG)
                    </div>
                    <div className="text-xs text-[#52655D] dark:text-[#8BA197]">
                      {config.preset === 'custom' && config.customImageDataUrl
                        ? 'تم تحميل شعارك المخصص بنجاح'
                        : 'ارفع شعاراً شفاف الخلفية لاستخدامه لاحقاً'}
                    </div>
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/png,image/svg+xml,image/webp"
                  onChange={handleCustomUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Size & Opacity Sliders */}
          <div className="space-y-4 pt-4 border-t border-[#E6ECE9] dark:border-[#20302A]">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <label htmlFor="wm-scale-slider" className="text-[#101B17] dark:text-[#EDF4F1]">
                  حجم الشعار بالنسبة للفيديو
                </label>
                <span className="font-mono-tabular text-[#0D6E52] dark:text-[#4ADEAC]">
                  {config.scalePercent}%
                </span>
              </div>
              <input
                id="wm-scale-slider"
                type="range"
                min={8}
                max={26}
                step={1}
                value={config.scalePercent}
                onChange={(e) => onChange({ ...config, scalePercent: Number(e.target.value) })}
                className="w-full accent-[#0D6E52] dark:accent-[#4ADEAC] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <label htmlFor="wm-opacity-slider" className="text-[#101B17] dark:text-[#EDF4F1]">
                  مستوى الشفافية
                </label>
                <span className="font-mono-tabular text-[#0D6E52] dark:text-[#4ADEAC]">
                  {config.opacityPercent}%
                </span>
              </div>
              <input
                id="wm-opacity-slider"
                type="range"
                min={20}
                max={100}
                step={5}
                value={config.opacityPercent}
                onChange={(e) => onChange({ ...config, opacityPercent: Number(e.target.value) })}
                className="w-full accent-[#0D6E52] dark:accent-[#4ADEAC] cursor-pointer"
              />
            </div>
          </div>

          {/* 4 Corners Grid */}
          <div className="space-y-2.5 pt-4 border-t border-[#E6ECE9] dark:border-[#20302A]">
            <h2 className="text-sm font-bold text-[#101B17] dark:text-[#EDF4F1]">موضع الشعار في الفيديو</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {CORNERS.map((pos) => {
                const active = config.position === pos;
                return (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => onChange({ ...config, position: pos })}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0D6E52] dark:bg-[#4ADEAC] border-transparent text-white dark:text-[#062118]'
                        : 'bg-[#F7FAF8] dark:bg-[#172520] border-[#DCE4E0] dark:border-[#263832] text-[#101B17] dark:text-[#EDF4F1]'
                    }`}
                  >
                    {POSITION_LABELS_AR[pos]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
