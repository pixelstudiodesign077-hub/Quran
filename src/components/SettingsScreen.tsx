import React, {useState} from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Download,
  Moon,
  Sun,
  Smartphone,
  Volume2,
  Check,
  RefreshCw,
} from 'lucide-react';
import type {AppSettings} from '../types/quran';
import {RECITERS} from '../data/reciters';
import {BASMALA_TEXT, toArabicDigits} from '../utils/quranLoader';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsScreenProps {
  settings: AppSettings;
  isOfflineReady: boolean;
  onUpdateSettings: (next: AppSettings) => void;
  onRefreshOfflineData: () => Promise<void>;
  onOpenSplash: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  isOfflineReady,
  onUpdateSettings,
  onRefreshOfflineData,
  onOpenSplash,
  onNotify,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [showApkGuide, setShowApkGuide] = useState(false);

  const handleRecache = async () => {
    setDownloading(true);
    try {
      await onRefreshOfflineData();
      onNotify('تم حفظ المصحف كاملًا (١١٤ سورة) للعمل دون إنترنت.');
    } catch {
      onNotify('تعذر تحديث النسخة المحفوظة — تأكد من الاتصال بالإنترنت.');
    } finally {
      setDownloading(false);
    }
  };

  const togglePrayerNotif = (key: keyof AppSettings['prayerNotifications']) => {
    onUpdateSettings({
      ...settings,
      prayerNotifications: {
        ...settings.prayerNotifications,
        [key]: !settings.prayerNotifications[key],
      },
    });
  };

  const prayerLabels: {key: keyof AppSettings['prayerNotifications']; label: string}[] = [
    {key: 'fajr', label: 'تنبيه صلاة الفجر'},
    {key: 'dhuhr', label: 'تنبيه صلاة الظهر'},
    {key: 'asr', label: 'تنبيه صلاة العصر'},
    {key: 'maghrib', label: 'تنبيه صلاة المغرب'},
    {key: 'isha', label: 'تنبيه صلاة العشاء'},
  ];

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">الإعدادات</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          تخصيص القراءة، القارئ، المظهر، والتثبيت على الهاتف
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Appearance & Language */}
        <section className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-5">
          <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700]">المظهر واللغة</h3>

          {/* Dark / Light Mode Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {settings.theme === 'dark' ? (
                <Moon className="h-5 w-5 text-[#FFD700]" />
              ) : (
                <Sun className="h-5 w-5 text-[#7200D8]" />
              )}
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">الوضع الليلي الملكي</p>
                <p className="text-xs text-[var(--text-muted)]">خلفية بنفسجية داكنة مريحة للعين</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.theme === 'dark'}
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  theme: settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className={`relative h-8 w-14 rounded-full transition-colors ${
                settings.theme === 'dark' ? 'bg-[#7200D8]' : 'bg-[#d8c8eb]'
              }`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full transition-transform ${
                  settings.theme === 'dark'
                    ? 'right-1 bg-[#FFD700]'
                    : 'left-1 bg-[#240044]'
                }`}
              />
            </button>
          </div>

          {/* Haptics Toggle */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-[var(--surface-border)]">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">الاهتزاز عند التسبيح</p>
              <p className="text-xs text-[var(--text-muted)]">نبضة خفيفة عند العد في السبحة والأذكار</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.hapticsEnabled}
              onClick={() =>
                onUpdateSettings({...settings, hapticsEnabled: !settings.hapticsEnabled})
              }
              className={`relative h-8 w-14 rounded-full transition-colors ${
                settings.hapticsEnabled ? 'bg-[#7200D8]' : 'bg-[#d8c8eb]'
              }`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full transition-transform ${
                  settings.hapticsEnabled ? 'right-1 bg-[#FFD700]' : 'left-1 bg-[#240044]'
                }`}
              />
            </button>
          </div>

          {/* Language Row */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-[var(--surface-border)]">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">اللغة والاتجاه</p>
              <p className="text-xs text-[var(--text-muted)]">واجهة عربية كاملة من اليمين إلى اليسار (RTL)</p>
            </div>
            <span className="text-xs font-bold text-[#7200D8] dark:text-[#FFD700]">العربية</span>
          </div>

          <button
            type="button"
            onClick={onOpenSplash}
            className="w-full min-h-[42px] rounded-xl border border-[var(--surface-border)] text-xs font-bold text-[var(--text-secondary)] hover:border-[#FFD700]/60"
          >
            عرض شاشة البداية مرة أخرى
          </button>
        </section>

        {/* Quran Font Size */}
        <section className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700]">
              حجم خط المصحف
            </h3>
            <span className="text-sm font-bold tabular-nums text-[var(--text-primary)]">
              {toArabicDigits(settings.fontSize)} بكسل
            </span>
          </div>

          <input
            type="range"
            min={20}
            max={44}
            step={2}
            value={settings.fontSize}
            onChange={(e) =>
              onUpdateSettings({...settings, fontSize: Number(e.target.value)})
            }
            aria-label="حجم خط المصحف"
            className="w-full accent-[#7200D8] dark:accent-[#FFD700]"
          />

          <div className="rounded-2xl border border-[#FFD700]/35 bg-[#fcfaff] dark:bg-[#140024] p-5 text-center">
            <p
              className="font-quran text-[#240044] dark:text-[#FFD700] leading-[2]"
              style={{fontSize: `${settings.fontSize}px`}}
            >
              {BASMALA_TEXT}
            </p>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            معاينة مباشرة للخط العثماني المعتمد داخل شاشة قراءة السور.
          </p>
        </section>

        {/* Reciter Selection */}
        <section className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-[#7200D8] dark:text-[#FFD700]" />
            <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700]">
              اختيار صوت القارئ
            </h3>
          </div>

          <div className="space-y-2">
            {RECITERS.map((reciter) => {
              const active = settings.reciterId === reciter.id;
              return (
                <button
                  key={reciter.id}
                  type="button"
                  onClick={() => onUpdateSettings({...settings, reciterId: reciter.id})}
                  className={`w-full text-right rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                    active
                      ? 'border-[#FFD700] bg-[#7200D8]/16 dark:bg-[#7200D8]/40'
                      : 'border-[var(--surface-border)] hover:border-[#FFD700]/45'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{reciter.nameAr}</p>
                    <p className="text-xs text-[var(--text-muted)]">{reciter.styleAr}</p>
                  </div>
                  {active && <Check className="h-5 w-5 text-[#7200D8] dark:text-[#FFD700]" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#7200D8] dark:text-[#FFD700]" />
            <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700]">
              إعدادات التنبيهات
            </h3>
          </div>

          <div className="divide-y divide-[var(--surface-border)]">
            {prayerLabels.map((item) => {
              const enabled = settings.prayerNotifications[item.key];
              return (
                <div key={item.key} className="py-3 flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--text-primary)]">{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => togglePrayerNotif(item.key)}
                    className={`relative h-7 w-12 rounded-full transition-colors ${
                      enabled ? 'bg-[#7200D8]' : 'bg-[#d8c8eb]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full transition-transform ${
                        enabled ? 'right-1 bg-[#FFD700]' : 'left-1 bg-[#240044]'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Offline Data & Android Installation / APK Guide */}
      <section className="rounded-3xl gold-frame-border bg-[var(--surface-card)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700] flex items-center gap-2">
              <Download className="h-5 w-5" />
              <span>القراءة دون إنترنت والتثبيت على Android</span>
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              {isOfflineReady
                ? 'المصحف العثماني كاملًا (١١٤ سورة · ٦٢٣٦ آية) محفوظ محليًا ويعمل دون إنترنت.'
                : 'احفظ نص المصحف العثماني كاملًا للعمل دون الحاجة لاتصال بالإنترنت.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRecache}
            disabled={downloading}
            className="min-h-[44px] px-4 rounded-2xl border border-[#FFD700]/50 bg-[#7200D8]/18 dark:bg-[#7200D8]/35 text-sm font-bold text-[#7200D8] dark:text-[#FFD700] flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${downloading ? 'animate-spin' : ''}`} />
            <span>{downloading ? 'جاري الحفظ...' : 'تحديث النسخة المحلية'}</span>
          </button>
        </div>

        <PWAInstallButton />

        {/* Honest, practical APK packaging guide */}
        <div className="pt-3 border-t border-[var(--surface-border)]">
          <button
            type="button"
            onClick={() => setShowApkGuide((v) => !v)}
            className="w-full flex items-center justify-between gap-3 py-2 text-right text-sm font-bold text-[var(--text-primary)]"
          >
            <span className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#7200D8] dark:text-[#FFD700]" />
              <span>خطوات تصدير المشروع إلى ملف APK عبر Capacitor</span>
            </span>
            {showApkGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showApkGuide && (
            <div className="mt-3 rounded-2xl bg-[var(--surface-elevated)] p-4 text-sm text-[var(--text-secondary)] space-y-3 leading-relaxed">
              <p>
                يتضمن المشروع ملف الإعداد الجاهز <code className="text-[#7200D8] dark:text-[#FFD700] font-mono">capacitor.config.json</code>. لاستخراج ملف <code className="font-mono">.apk</code> وتثبيته على هاتف Android عبر حاسوبك:
              </p>
              <pre
                dir="ltr"
                className="overflow-x-auto rounded-xl bg-[#100019] p-3.5 text-xs text-[#FFD700] font-mono leading-relaxed"
              >{`npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android`}</pre>
              <p className="text-xs text-[var(--text-muted)]">
                بعد فتح المشروع في Android Studio اختر Build ثم Build APK(s) للحصول على ملف APK جاهز للتثبيت.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
