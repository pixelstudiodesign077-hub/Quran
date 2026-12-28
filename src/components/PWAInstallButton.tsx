import React, {useState} from 'react';
import {Download, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#FFD700] to-[#d4af37] text-[#100019] font-bold transition-transform active:scale-[0.98] whitespace-nowrap ${
          compact ? 'min-h-[40px] px-3.5 text-xs' : 'w-full min-h-[48px] px-5 text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{compact ? 'تثبيت' : 'تثبيت التطبيق على الهاتف'}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`flex items-center justify-center gap-2 rounded-2xl border border-[#FFD700]/55 bg-[#7200D8]/18 dark:bg-[#7200D8]/35 text-[#7200D8] dark:text-[#FFD700] font-bold transition-colors hover:bg-[#7200D8]/30 whitespace-nowrap ${
          compact ? 'min-h-[40px] px-3.5 text-xs' : 'w-full min-h-[48px] px-5 text-sm'
        }`}
      >
        <Smartphone className="h-4 w-4 shrink-0" />
        <span>{compact ? 'تثبيت' : isIOS ? 'طريقة التثبيت على iPhone' : 'تثبيت التطبيق على Android'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#100019]/80 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#FFD700]/50 bg-[#1d0036] p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#FFD700]">تثبيت تطبيق القرآن الكريم</h3>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowGuide(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#E7D4FF] leading-relaxed list-decimal list-inside">
                <li>اضغط على زر المشاركة (Share) في شريط Safari.</li>
                <li>مرر للأسفل واختر «إضافة إلى الشاشة الرئيسية».</li>
                <li>اضغط «إضافة» ليظهر التطبيق كأيقونة مستقلة.</li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-[#E7D4FF] leading-relaxed list-decimal list-inside">
                <li>افتح القائمة (⋮) في متصفح Chrome على هاتف Android.</li>
                <li>اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».</li>
                <li>سيعمل التطبيق كاملًا دون إنترنت مع الشاشة الكاملة وأيقونته الملكية.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-2xl bg-[#FFD700] text-[#100019] text-sm font-bold"
            >
              حسنًا
            </button>
          </div>
        </div>
      )}
    </>
  );
};
