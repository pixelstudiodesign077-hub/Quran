import React, {useState} from 'react';
import {RotateCcw, Plus} from 'lucide-react';
import {TASBIH_PRESETS} from '../data/cities';
import type {TasbihStorageState} from '../utils/storage';
import {triggerHaptic} from '../utils/storage';
import {toArabicDigits} from '../utils/quranLoader';

interface TasbihScreenProps {
  tasbih: TasbihStorageState;
  hapticsEnabled: boolean;
  onUpdate: (next: TasbihStorageState) => void;
  onNotify: (msg: string) => void;
}

export const TasbihScreen: React.FC<TasbihScreenProps> = ({
  tasbih,
  hapticsEnabled,
  onUpdate,
  onNotify,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [customInput, setCustomInput] = useState(tasbih.customLabel);
  const [showCustom, setShowCustom] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  const selectedPreset =
    TASBIH_PRESETS.find((p) => p.id === tasbih.selectedPresetId) ?? TASBIH_PRESETS[0];

  const activeLabel =
    tasbih.selectedPresetId === 'custom' && tasbih.customLabel.trim()
      ? tasbih.customLabel.trim()
      : selectedPreset.label;

  const progressRatio =
    tasbih.target > 0 ? Math.min(1, (tasbih.currentCount % tasbih.target || (tasbih.currentCount > 0 ? tasbih.target : 0)) / tasbih.target) : 0;

  const isTargetReached =
    tasbih.target > 0 && tasbih.currentCount > 0 && tasbih.currentCount % tasbih.target === 0;

  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - (isTargetReached ? 1 : progressRatio));

  const handleCount = () => {
    setConfirmReset(false);
    const nextCurrent = tasbih.currentCount + 1;
    const reachedNow = tasbih.target > 0 && nextCurrent % tasbih.target === 0;
    triggerHaptic(hapticsEnabled, reachedNow ? 40 : 12);
    if (reachedNow) {
      onNotify(`أتممت ${toArabicDigits(tasbih.target)} تسبيحة — تقبل الله منك.`);
    }
    onUpdate({
      ...tasbih,
      currentCount: nextCurrent,
      totalCount: tasbih.totalCount + 1,
    });
  };

  const handleReset = () => {
    if (!confirmReset && tasbih.currentCount > 0) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    triggerHaptic(hapticsEnabled, 20);
    onUpdate({...tasbih, currentCount: 0});
  };

  const handleSelectPreset = (id: string, defaultTarget: number) => {
    setShowCustom(false);
    setConfirmReset(false);
    onUpdate({
      ...tasbih,
      selectedPresetId: id,
      currentCount: 0,
      target: tasbih.target === 0 ? 0 : defaultTarget,
    });
  };

  const handleSaveCustom = () => {
    if (!customInput.trim()) return;
    onUpdate({
      ...tasbih,
      selectedPresetId: 'custom',
      customLabel: customInput.trim(),
      currentCount: 0,
    });
    setShowCustom(false);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            السبحة الإلكترونية
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)] tabular-nums">
            مجموع التسبيحات الكلي: {toArabicDigits(tasbih.totalCount)}
          </p>
        </div>

        {/* Target selector */}
        <div className="flex items-center gap-1 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-1">
          {[33, 99, 100, 0].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onUpdate({...tasbih, target: t})}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold tabular-nums transition-colors ${
                tasbih.target === t
                  ? 'bg-[#7200D8] text-[#FFD700]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t === 0 ? 'مفتوح' : toArabicDigits(t)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout: Circular Tasbih + Preset Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Circular Royal Purple & Gold Counter */}
        <section className="lg:col-span-7 relative overflow-hidden rounded-[32px] gold-frame-border bg-[#100019] p-6 sm:p-10 text-white flex flex-col items-center justify-center min-h-[450px]">
          {!bgFailed && (
            <img
              src="/src/assets/images/tasbih_ambient_bg_1798488006796.jpg"
              alt="زخرفة إسلامية هندسية ذهبية"
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-55 pointer-events-none"
            />
          )}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, rgba(16,0,25,0.45) 0%, rgba(16,0,25,0.88) 72%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center gap-6 w-full">
            <p className="font-quran text-2xl sm:text-3xl text-[#FFD700] text-center leading-relaxed max-w-md">
              {activeLabel}
            </p>

            {/* Giant Interactive Circular Button */}
            <button
              type="button"
              onClick={handleCount}
              aria-label="اضغط للتسبيح"
              className="group relative flex h-[276px] w-[276px] sm:h-[296px] sm:w-[296px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD700] active:scale-[0.96] transition-transform duration-100 select-none"
            >
              {/* SVG Golden Progress Ring */}
              <svg
                className="absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 280 280"
              >
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="rgba(36,0,68,0.88)"
                  stroke="rgba(255,215,0,0.22)"
                  strokeWidth="8"
                />
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="none"
                  stroke={isTargetReached ? '#FFD700' : 'url(#tasbihGrad)'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={tasbih.target === 0 ? 0 : strokeDashoffset}
                  className="transition-all duration-150"
                />
                <defs>
                  <linearGradient id="tasbihGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFD700" />
                    <stop offset="100%" stopColor="#C000FF" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Inner royal purple dial */}
              <div className="relative flex h-[216px] w-[216px] sm:h-[228px] sm:w-[228px] flex-col items-center justify-center rounded-full border border-[#FFD700]/35 bg-gradient-to-b from-[#4a008c] via-[#240044] to-[#100019] shadow-[inset_0_2px_20px_rgba(192,0,255,0.32)] group-hover:from-[#5c00ad]">
                <span className="text-6xl sm:text-7xl font-bold text-[#FFD700] tabular-nums leading-none">
                  {toArabicDigits(tasbih.currentCount)}
                </span>
                <span className="mt-3 text-xs text-[#E7D4FF] tabular-nums">
                  {tasbih.target > 0
                    ? `الهدف: ${toArabicDigits(tasbih.target)}`
                    : 'اضغط للتسبيح'}
                </span>
                {isTargetReached && (
                  <span className="mt-1.5 text-xs font-bold text-[#FFD700]">
                    أحسنت · أتممت الدورة
                  </span>
                )}
              </div>
            </button>

            {/* Primary & Reset controls */}
            <div className="flex items-center gap-3 w-full max-w-xs">
              <button
                type="button"
                onClick={handleCount}
                className="flex-1 min-h-[48px] rounded-2xl bg-[#FFD700] text-[#100019] text-sm font-bold hover:bg-[#ffe14a] active:scale-[0.98] transition-transform"
              >
                تسبيح
              </button>
              <button
                type="button"
                onClick={handleReset}
                className={`min-h-[48px] px-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-colors border ${
                  confirmReset
                    ? 'bg-[#C000FF] text-white border-[#FFD700]'
                    : 'bg-[#240044]/90 text-[#FFD700] border-[#FFD700]/35 hover:bg-[#3a006e]'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{confirmReset ? 'تأكيد' : 'إعادة ضبط'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Dhikr Selector */}
        <section className="lg:col-span-5 rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--text-primary)]">اختر الذكر</h3>
            <button
              type="button"
              onClick={() => setShowCustom((s) => !s)}
              className="text-xs font-bold text-[#7200D8] dark:text-[#FFD700] flex items-center gap-1 min-h-[36px]"
            >
              <Plus className="h-4 w-4" />
              <span>ذكر مخصص</span>
            </button>
          </div>

          {showCustom && (
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="اكتب الذكر المطلوب..."
                className="flex-1 min-h-[44px] rounded-xl border border-[var(--surface-border)] bg-[var(--surface-elevated)] px-3 text-sm text-[var(--text-primary)] focus:border-[#FFD700] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveCustom}
                className="min-h-[44px] px-4 rounded-xl bg-[#7200D8] text-[#FFD700] text-sm font-bold shrink-0"
              >
                حفظ
              </button>
            </div>
          )}

          <div className="space-y-2">
            {TASBIH_PRESETS.map((preset) => {
              const active = tasbih.selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id, preset.defaultTarget)}
                  className={`w-full text-right rounded-2xl border p-3.5 transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? 'border-[#FFD700] bg-[#7200D8]/16 dark:bg-[#7200D8]/40'
                      : 'border-[var(--surface-border)] bg-[var(--surface-canvas)]/50 hover:border-[#FFD700]/45'
                  }`}
                >
                  <div>
                    <p className="font-quran text-lg text-[var(--text-primary)] leading-snug">
                      {preset.label}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{preset.meaning}</p>
                  </div>
                  <span className="text-xs font-bold text-[#7200D8] dark:text-[#FFD700] tabular-nums shrink-0">
                    {toArabicDigits(preset.defaultTarget)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
