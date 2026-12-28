import React, {useEffect, useMemo, useState} from 'react';
import {MapPin, LocateFixed, Sunrise, Sun, Moon, Clock} from 'lucide-react';
import {CITIES} from '../data/cities';
import type {CalculationMethodId, CityLocation} from '../types/quran';
import {
  CALCULATION_METHODS,
  computePrayerSchedule,
  formatCountdown,
  getGregorianDateFormatted,
  getHijriDateFormatted,
} from '../utils/prayer';

interface PrayerTimesScreenProps {
  city: CityLocation;
  onChangeCity: (next: CityLocation) => void;
  onNotify: (msg: string) => void;
}

export const PrayerTimesScreen: React.FC<PrayerTimesScreenProps> = ({
  city,
  onChangeCity,
  onNotify,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const schedule = useMemo(
    () => computePrayerSchedule(city.lat, city.lng, city.method, now),
    [city, now]
  );

  const hijriDate = useMemo(() => getHijriDateFormatted(now), [now]);
  const gregorianDate = useMemo(() => getGregorianDateFormatted(now), [now]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      onNotify('تحديد الموقع غير مدعوم في هذا المتصفح — اختر مدينتك يدويًا.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const gpsCity: CityLocation = {
          id: 'gps',
          nameAr: 'موقعك الحالي',
          countryAr: `${pos.coords.latitude.toFixed(2)}°، ${pos.coords.longitude.toFixed(2)}°`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          method: city.method,
        };
        onChangeCity(gpsCity);
        onNotify('تم تحديث مواقيت الصلاة حسب موقعك الجغرافي.');
      },
      () => {
        setLocating(false);
        onNotify('تعذر الوصول إلى الموقع — يمكنك اختيار مدينتك من القائمة.');
      },
      {enableHighAccuracy: true, timeout: 8000}
    );
  };

  const getPrayerIcon = (key: string) => {
    if (key === 'sunrise') return Sunrise;
    if (key === 'dhuhr' || key === 'asr') return Sun;
    if (key === 'maghrib' || key === 'isha' || key === 'fajr') return Moon;
    return Clock;
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            مواقيت الصلاة
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {hijriDate} · {gregorianDate}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseGPS}
          disabled={locating}
          className="min-h-[44px] px-4 rounded-2xl bg-[#7200D8] text-[#FFD700] text-sm font-bold flex items-center gap-2 hover:bg-[#8400f5] active:scale-[0.98] transition-transform disabled:opacity-60"
        >
          <LocateFixed className="h-4 w-4" />
          <span>{locating ? 'جاري التحديد...' : 'تحديد موقعي'}</span>
        </button>
      </div>

      {/* Next Prayer Countdown Banner */}
      {schedule.nextPrayer && (
        <section className="rounded-3xl bg-gradient-to-l from-[#7200D8] via-[#3c0073] to-[#1a0030] border border-[#FFD700]/45 p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-right space-y-1.5">
            <p className="text-xs font-medium text-[#FFD700] flex items-center justify-center sm:justify-start gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              <span>{city.nameAr} · {city.countryAr}</span>
            </p>
            <h3 className="text-3xl sm:text-4xl font-bold">
              صلاة {schedule.nextPrayer.labelAr}
            </h3>
            <p className="text-sm text-[#E7D4FF] tabular-nums">
              موعد الأذان: {schedule.nextPrayer.timeFormatted}
            </p>
          </div>

          <div className="text-center rounded-2xl border border-[#FFD700]/35 bg-[#100019]/55 px-7 py-4 min-w-[200px]">
            <p className="text-xs text-[#E7D4FF] mb-1">الوقت المتبقي</p>
            <p
              dir="ltr"
              className="text-3xl sm:text-4xl font-bold text-[#FFD700] tabular-nums tracking-wider"
            >
              {formatCountdown(schedule.timeUntilNextMs)}
            </p>
          </div>
        </section>
      )}

      {/* 6 Prayer Times Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {schedule.entries.map((entry) => {
          const isNext = schedule.nextPrayer?.key === entry.key;
          const Icon = getPrayerIcon(entry.key);
          return (
            <div
              key={entry.key}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isNext
                  ? 'border-[#FFD700] bg-[#7200D8]/20 dark:bg-[#7200D8]/40'
                  : 'border-[var(--surface-border)] bg-[var(--surface-card)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-[var(--text-primary)]">
                  {entry.labelAr}
                </span>
                <Icon className="h-5 w-5 text-[#7200D8] dark:text-[#FFD700]" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-[#240044] dark:text-[#FFD700]">
                  {entry.timeFormatted}
                </p>
                {isNext && (
                  <p className="mt-1 text-xs font-medium text-[#7200D8] dark:text-[#E7D4FF]">
                    الصلاة القادمة
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* City & Method Selection */}
      <section className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label
            htmlFor="city-select"
            className="block text-sm font-bold text-[var(--text-primary)]"
          >
            اختيار المدينة
          </label>
          <select
            id="city-select"
            value={city.id === 'gps' ? '' : city.id}
            onChange={(e) => {
              const found = CITIES.find((c) => c.id === e.target.value);
              if (found) onChangeCity(found);
            }}
            className="w-full min-h-[46px] rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-elevated)] px-4 text-sm text-[var(--text-primary)] focus:border-[#FFD700] focus:outline-none"
          >
            {city.id === 'gps' && (
              <option value="">{city.nameAr} (GPS)</option>
            )}
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameAr} — {c.countryAr}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="method-select"
            className="block text-sm font-bold text-[var(--text-primary)]"
          >
            طريقة الحساب
          </label>
          <select
            id="method-select"
            value={city.method}
            onChange={(e) =>
              onChangeCity({...city, method: e.target.value as CalculationMethodId})
            }
            className="w-full min-h-[46px] rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-elevated)] px-4 text-sm text-[var(--text-primary)] focus:border-[#FFD700] focus:outline-none"
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.labelAr}
              </option>
            ))}
          </select>
        </div>
      </section>
    </div>
  );
};
