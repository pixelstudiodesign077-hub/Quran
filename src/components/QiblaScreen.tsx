import React, {useEffect, useMemo, useState} from 'react';
import {Compass, LocateFixed, MapPin} from 'lucide-react';
import type {CityLocation} from '../types/quran';
import {computeDistanceToKaabaKm, computeQiblaBearing} from '../utils/prayer';
import {toArabicDigits} from '../utils/quranLoader';

interface QiblaScreenProps {
  city: CityLocation;
  onChangeCity: (next: CityLocation) => void;
  onNotify: (msg: string) => void;
}

export const QiblaScreen: React.FC<QiblaScreenProps> = ({
  city,
  onChangeCity,
  onNotify,
}) => {
  const [deviceHeading, setDeviceHeading] = useState(0);
  const [sensorActive, setSensorActive] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  const qiblaBearing = useMemo(
    () => Math.round(computeQiblaBearing(city.lat, city.lng)),
    [city.lat, city.lng]
  );

  const distanceKm = useMemo(
    () => computeDistanceToKaabaKm(city.lat, city.lng),
    [city.lat, city.lng]
  );

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as unknown as {webkitCompassHeading?: number}).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setDeviceHeading(webkitHeading);
        setSensorActive(true);
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading((360 - event.alpha) % 360);
        setSensorActive(true);
      }
    };

    if (sensorActive) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [sensorActive]);

  const enableCompass = async () => {
    const doe = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof doe?.requestPermission === 'function') {
      try {
        const res = await doe.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
          onNotify('تم تفعيل بوصلة الهاتف.');
        } else {
          onNotify('تم رفض صلاحية البوصلة — استخدم شريط التوجيه اليدوي.');
        }
      } catch {
        onNotify('تعذر تشغيل حساس البوصلة على هذا الجهاز.');
      }
    } else {
      setSensorActive(true);
      onNotify('تم تشغيل حساس الاتجاه — وجّه هاتفك أفقيًا.');
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      onNotify('تحديد الموقع غير متاح في هذا المتصفح.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChangeCity({
          id: 'gps',
          nameAr: 'موقعك الحالي',
          countryAr: `${pos.coords.latitude.toFixed(2)}°، ${pos.coords.longitude.toFixed(2)}°`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          method: city.method,
        });
        onNotify('تم تحديد اتجاه القبلة حسب موقعك الدقيق.');
      },
      () => onNotify('تعذر الحصول على الموقع الجغرافي.'),
      {enableHighAccuracy: true, timeout: 8000}
    );
  };

  // Relative angle to Kaaba from phone's top edge
  const needleRotation = (qiblaBearing - deviceHeading + 360) % 360;
  const isAligned = needleRotation <= 8 || needleRotation >= 352;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            اتجاه القبلة
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)] flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#7200D8] dark:text-[#FFD700]" />
            <span>
              {city.nameAr} · زاوية القبلة {toArabicDigits(qiblaBearing)}° · المسافة إلى الكعبة{' '}
              {toArabicDigits(distanceKm)} كم
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseGPS}
          className="min-h-[44px] px-4 rounded-2xl bg-[#7200D8] text-[#FFD700] text-sm font-bold flex items-center gap-2 hover:bg-[#8400f5]"
        >
          <LocateFixed className="h-4 w-4" />
          <span>تحديث موقعي</span>
        </button>
      </div>

      {/* Compass Showcase */}
      <section className="relative overflow-hidden rounded-[32px] gold-frame-border bg-[#100019] p-6 sm:p-10 text-white flex flex-col items-center justify-center min-h-[440px]">
        {!bgFailed && (
          <img
            src="/src/assets/images/tasbih_ambient_bg_1798488006796.jpg"
            alt="إطار زخرفي إسلامي ذهبي لبوصلة القبلة"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-40 pointer-events-none"
          />
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(16,0,25,0.4) 0%, rgba(16,0,25,0.92) 72%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-md">
          <div className="text-center">
            <p className="text-sm font-bold text-[#FFD700]">
              {isAligned ? 'أنت الآن في اتجاه الكعبة المشرفة' : 'أدر الهاتف حتى يتطابق سهم الكعبة للأعلى'}
            </p>
            <p className="text-xs text-[#E7D4FF] mt-1 tabular-nums">
              اتجاه الشمال: {toArabicDigits(Math.round(deviceHeading))}° · اتجاه القبلة:{' '}
              {toArabicDigits(qiblaBearing)}°
            </p>
          </div>

          {/* Dial */}
          <div className="relative h-[276px] w-[276px] sm:h-[300px] sm:w-[300px] flex items-center justify-center">
            {/* Outer static alignment marker */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 rotate-45 bg-[#FFD700] rounded-[2px] shadow-[0_0_12px_rgba(255,215,0,0.8)]" />

            {/* Rotating rose */}
            <div
              className="relative h-full w-full rounded-full border-2 border-[#FFD700]/55 bg-[#240044]/85 shadow-[0_0_50px_rgba(114,0,216,0.55)] transition-transform duration-150"
              style={{transform: `rotate(${-deviceHeading}deg)`}}
            >
              {/* Cardinal labels */}
              <span className="absolute top-3 left-1/2 -translate-x-1/2 text-sm font-bold text-[#FFD700]">
                ش
              </span>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-sm font-bold text-[#E7D4FF]">
                ج
              </span>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#E7D4FF]">
                ق
              </span>
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#E7D4FF]">
                غ
              </span>

              {/* Kaaba Direction Needle locked to true bearing */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{transform: `rotate(${qiblaBearing}deg)`}}
              >
                <div className="relative h-full w-full flex flex-col items-center">
                  {/* Kaaba glyph at top of Qibla ray */}
                  <div className="mt-8 flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#FFD700] bg-[#100019] shadow-[0_0_18px_rgba(255,215,0,0.6)]">
                    <div className="h-1.5 w-full bg-[#FFD700] -mt-2" />
                  </div>
                  <div className="w-1 flex-1 max-h-[82px] bg-gradient-to-b from-[#FFD700] via-[#C000FF] to-transparent rounded-full" />
                </div>
              </div>
            </div>

            {/* Center hub */}
            <div className="absolute flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FFD700] bg-[#100019] text-[#FFD700] shadow-lg">
              <Compass className="h-6 w-6" />
            </div>
          </div>

          {/* Sensor Activation & Manual Fallback */}
          <div className="w-full space-y-3 pt-2">
            <button
              type="button"
              onClick={enableCompass}
              className="w-full min-h-[46px] rounded-2xl bg-[#FFD700] text-[#100019] text-sm font-bold hover:bg-[#ffe14a] transition-colors"
            >
              {sensorActive ? 'البوصلة الحية قيد التشغيل' : 'تفعيل بوصلة الهاتف'}
            </button>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#E7D4FF]">
                <span>معايرة / تدوير يدوي</span>
                <span className="tabular-nums">{toArabicDigits(Math.round(deviceHeading))}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={Math.round(deviceHeading)}
                onChange={(e) => {
                  setSensorActive(false);
                  setDeviceHeading(Number(e.target.value));
                }}
                aria-label="تدوير البوصلة يدويًا"
                className="w-full accent-[#FFD700]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
