import React, {useMemo, useState} from 'react';
import {Check, RotateCcw} from 'lucide-react';
import {ADHKAR_CATEGORIES, ADHKAR_ITEMS} from '../data/adhkar';
import type {AdhkarCategory} from '../types/quran';
import {toArabicDigits} from '../utils/quranLoader';
import {triggerHaptic} from '../utils/storage';

interface AdhkarScreenProps {
  progress: Record<string, number>;
  hapticsEnabled: boolean;
  onUpdateProgress: (next: Record<string, number>) => void;
}

export const AdhkarScreen: React.FC<AdhkarScreenProps> = ({
  progress,
  hapticsEnabled,
  onUpdateProgress,
}) => {
  const [category, setCategory] = useState<AdhkarCategory>('morning');

  const items = useMemo(
    () => ADHKAR_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const completedInCategory = useMemo(
    () => items.filter((item) => (progress[item.id] ?? 0) >= item.count).length,
    [items, progress]
  );

  const handleTap = (id: string, maxCount: number) => {
    const current = progress[id] ?? 0;
    if (current >= maxCount) return;
    const nextVal = current + 1;
    triggerHaptic(hapticsEnabled, nextVal === maxCount ? 25 : 10);
    onUpdateProgress({...progress, [id]: nextVal});
  };

  const handleResetOne = (id: string) => {
    const next = {...progress};
    delete next[id];
    onUpdateProgress(next);
  };

  const handleResetCategory = () => {
    const next = {...progress};
    for (const item of items) {
      delete next[item.id];
    }
    onUpdateProgress(next);
  };

  const categoryPct = items.length ? Math.round((completedInCategory / items.length) * 100) : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">الأذكار</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)] tabular-nums">
            أتممت {toArabicDigits(completedInCategory)} من {toArabicDigits(items.length)} في هذا القسم
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetCategory}
          className="min-h-[42px] px-4 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] text-xs font-bold text-[var(--text-secondary)] hover:border-[#FFD700]/60 flex items-center gap-2 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>إعادة ضبط القسم</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {ADHKAR_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[44px] px-4 rounded-2xl text-sm font-bold whitespace-nowrap shrink-0 transition-colors border ${
                active
                  ? 'bg-[#7200D8] text-[#FFD700] border-[#FFD700]/50'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--surface-border)] hover:border-[#FFD700]/40'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Category Progress Bar */}
      <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 flex items-center gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>{ADHKAR_CATEGORIES.find((c) => c.id === category)?.subtitle}</span>
            <span className="font-bold text-[#7200D8] dark:text-[#FFD700] tabular-nums">
              {toArabicDigits(categoryPct)}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#240044]/20 dark:bg-[#100019] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#FFD700] to-[#C000FF] transition-all duration-300"
              style={{width: `${categoryPct}%`}}
            />
          </div>
        </div>
      </div>

      {/* Adhkar Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {items.map((item) => {
          const count = progress[item.id] ?? 0;
          const remaining = Math.max(0, item.count - count);
          const done = remaining === 0;
          const ratio = Math.min(100, Math.round((count / item.count) * 100));

          return (
            <article
              key={item.id}
              className={`rounded-3xl border p-5 sm:p-6 flex flex-col justify-between transition-colors ${
                done
                  ? 'border-[#FFD700]/55 bg-[#7200D8]/12 dark:bg-[#2a004f]'
                  : 'border-[var(--surface-border)] bg-[var(--surface-card)]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-[#7200D8] dark:text-[#FFD700]">
                    {item.title}
                  </h3>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                    التكرار: {toArabicDigits(item.count)}
                  </span>
                </div>

                <p className="font-quran text-xl sm:text-[22px] leading-[2.15] text-[var(--text-primary)]">
                  {item.text}
                </p>

                {item.virtue && (
                  <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--surface-border)] leading-relaxed">
                    {item.virtue}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleTap(item.id, item.count)}
                  disabled={done}
                  className={`flex-1 min-h-[48px] rounded-2xl px-4 text-sm font-bold transition-transform active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden ${
                    done
                      ? 'bg-[#FFD700] text-[#100019] cursor-default'
                      : 'bg-gradient-to-l from-[#7200D8] to-[#4a008c] text-white border border-[#FFD700]/30 hover:brightness-110'
                  }`}
                >
                  {!done && (
                    <span
                      className="absolute inset-y-0 right-0 bg-[#C000FF]/30 transition-all duration-150"
                      style={{width: `${ratio}%`}}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2 tabular-nums">
                    {done ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>اكتمل الذكر</span>
                      </>
                    ) : (
                      <>
                        <span>اضغط للعد</span>
                        <span aria-hidden="true">·</span>
                        <span>المتبقي {toArabicDigits(remaining)}</span>
                      </>
                    )}
                  </span>
                </button>

                {count > 0 && (
                  <button
                    type="button"
                    aria-label="إعادة ضبط هذا الذكر"
                    onClick={() => handleResetOne(item.id)}
                    className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[#FFD700]/60"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
