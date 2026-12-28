import React, {useState} from 'react';
import {Check, RotateCcw} from 'lucide-react';
import type {KhatmahState, SurahIndexItem} from '../types/quran';
import {toArabicDigits} from '../utils/quranLoader';

interface KhatmahScreenProps {
  khatmah: KhatmahState;
  surahs: SurahIndexItem[];
  onUpdateKhatmah: (next: KhatmahState) => void;
  onNotify: (msg: string) => void;
}

const GOAL_OPTIONS = [
  {pages: 4, label: 'صفحتان / ٤'},
  {pages: 5, label: 'ربع جزء'},
  {pages: 10, label: 'نصف جزء'},
  {pages: 20, label: 'جزء يوميًا'},
  {pages: 40, label: 'جزآن يوميًا'},
];

export const KhatmahScreen: React.FC<KhatmahScreenProps> = ({
  khatmah,
  surahs,
  onUpdateKhatmah,
  onNotify,
}) => {
  const [tab, setTab] = useState<'juz' | 'surahs'>('juz');
  const [confirmReset, setConfirmReset] = useState(false);

  const juzPct = Math.round((khatmah.completedJuz.length / 30) * 100);
  const surahPct = Math.round((khatmah.completedSurahs.length / 114) * 100);

  const remainingPages = Math.max(0, 604 - Math.round((khatmah.completedJuz.length / 30) * 604));
  const estimatedDays =
    khatmah.dailyGoalPages > 0 ? Math.ceil(remainingPages / khatmah.dailyGoalPages) : 0;

  const toggleJuz = (juzNum: number) => {
    const exists = khatmah.completedJuz.includes(juzNum);
    const nextJuz = exists
      ? khatmah.completedJuz.filter((n) => n !== juzNum)
      : [...khatmah.completedJuz, juzNum].sort((a, b) => a - b);

    const today = new Date().toISOString().slice(0, 10);
    const nextStreak =
      !exists && khatmah.lastActivityDate !== today ? khatmah.streakDays + 1 : khatmah.streakDays;

    onUpdateKhatmah({
      ...khatmah,
      completedJuz: nextJuz,
      streakDays: nextStreak,
      lastActivityDate: !exists ? today : khatmah.lastActivityDate,
    });

    if (!exists && nextJuz.length === 30) {
      onNotify('مبارك لك! أتممت ختمة القرآن الكريم كاملة.');
    }
  };

  const toggleSurah = (surahNum: number) => {
    const exists = khatmah.completedSurahs.includes(surahNum);
    const nextSurahs = exists
      ? khatmah.completedSurahs.filter((n) => n !== surahNum)
      : [...khatmah.completedSurahs, surahNum].sort((a, b) => a - b);

    onUpdateKhatmah({...khatmah, completedSurahs: nextSurahs});
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onUpdateKhatmah({
      ...khatmah,
      completedJuz: [],
      completedSurahs: [],
      startedAt: Date.now(),
      streakDays: 0,
      lastActivityDate: '',
    });
    onNotify('تم بدء ختمة جديدة — نسأل الله لك القبول.');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            ختمة القرآن الكريم
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            تابع أجزاءك وسورك المقروءة وحافظ على وردك اليومي
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={`min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors ${
            confirmReset
              ? 'bg-[#C000FF] text-white border-[#FFD700]'
              : 'border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[#FFD700]/60'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{confirmReset ? 'تأكيد بدء ختمة جديدة' : 'ختمة جديدة'}</span>
        </button>
      </div>

      {/* Summary Hero Card */}
      <section className="rounded-3xl bg-gradient-to-l from-[#7200D8] via-[#40007a] to-[#1d0036] border border-[#FFD700]/45 p-6 sm:p-7 text-white space-y-6 shadow-xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#E7D4FF]">الأجزاء المكتملة</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#FFD700] tabular-nums">
              {toArabicDigits(khatmah.completedJuz.length)} / ٣٠
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-[#E7D4FF]">السور المقروءة</p>
            <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {toArabicDigits(khatmah.completedSurahs.length)} / ١١٤
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-[#E7D4FF]">أيام الالتزام</p>
            <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {toArabicDigits(khatmah.streakDays)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-[#E7D4FF]">المتبقي للختمة</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#FFD700] tabular-nums">
              {estimatedDays > 0 ? `${toArabicDigits(estimatedDays)} يوم` : 'مكتملة'}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#E7D4FF]">
            <span>نسبة إنجاز الأجزاء</span>
            <span className="font-bold text-[#FFD700] tabular-nums">
              {toArabicDigits(juzPct)}%
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#100019]/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#FFD700] to-[#C000FF] transition-all duration-300"
              style={{width: `${juzPct}%`}}
            />
          </div>
        </div>

        {/* Daily Goal Selector */}
        <div className="space-y-2 pt-2 border-t border-[#FFD700]/20">
          <p className="text-xs font-medium text-[#E7D4FF]">الهدف اليومي للقراءة</p>
          <div className="flex flex-wrap gap-2">
            {GOAL_OPTIONS.map((g) => {
              const active = khatmah.dailyGoalPages === g.pages;
              return (
                <button
                  key={g.pages}
                  type="button"
                  onClick={() => onUpdateKhatmah({...khatmah, dailyGoalPages: g.pages})}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#FFD700] text-[#100019]'
                      : 'bg-[#100019]/45 text-[#E7D4FF] border border-[#FFD700]/25 hover:bg-[#100019]/70'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Switch between Juz & Surahs tracker */}
      <div className="flex items-center gap-2">
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-1">
          <button
            type="button"
            onClick={() => setTab('juz')}
            className={`min-h-[40px] px-5 rounded-xl text-sm font-bold transition-colors ${
              tab === 'juz'
                ? 'bg-[#7200D8] text-[#FFD700]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            الأجزاء ({toArabicDigits(khatmah.completedJuz.length)}/٣٠)
          </button>
          <button
            type="button"
            onClick={() => setTab('surahs')}
            className={`min-h-[40px] px-5 rounded-xl text-sm font-bold transition-colors ${
              tab === 'surahs'
                ? 'bg-[#7200D8] text-[#FFD700]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            السور ({toArabicDigits(surahPct)}%)
          </button>
        </div>
      </div>

      {/* Juz 1..30 Grid */}
      {tab === 'juz' ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
          {Array.from({length: 30}, (_, idx) => idx + 1).map((juzNum) => {
            const done = khatmah.completedJuz.includes(juzNum);
            return (
              <button
                key={juzNum}
                type="button"
                onClick={() => toggleJuz(juzNum)}
                className={`min-h-[78px] rounded-2xl border p-3 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.97] ${
                  done
                    ? 'bg-[#FFD700] text-[#100019] border-[#FFD700]'
                    : 'bg-[var(--surface-card)] text-[var(--text-primary)] border-[var(--surface-border)] hover:border-[#FFD700]/60'
                }`}
              >
                <span className="text-xs opacity-80">الجزء</span>
                <span className="text-xl font-bold tabular-nums">{toArabicDigits(juzNum)}</span>
                {done && <Check className="h-4 w-4" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {surahs.map((s) => {
            const done = khatmah.completedSurahs.includes(s.n);
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => toggleSurah(s.n)}
                className={`min-h-[54px] rounded-2xl border px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                  done
                    ? 'border-[#FFD700] bg-[#7200D8]/20 dark:bg-[#7200D8]/45'
                    : 'border-[var(--surface-border)] bg-[var(--surface-card)] hover:border-[#FFD700]/50'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-bold tabular-nums text-[#7200D8] dark:text-[#FFD700] w-7 text-center shrink-0">
                    {toArabicDigits(s.n)}
                  </span>
                  <span className="font-quran text-lg text-[var(--text-primary)] truncate">
                    {s.name}
                  </span>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    done
                      ? 'bg-[#FFD700] border-[#FFD700] text-[#100019]'
                      : 'border-[var(--surface-border)]'
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
