import {CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla} from 'adhan';
import type {CalculationMethodId} from '../types/quran';

export interface PrayerEntry {
  key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  labelAr: string;
  time: Date;
  timeFormatted: string;
}

export const CALCULATION_METHODS: {id: CalculationMethodId; labelAr: string}[] = [
  {id: 'UmmAlQura', labelAr: 'أم القرى (مكة المكرمة)'},
  {id: 'MuslimWorldLeague', labelAr: 'رابطة العالم الإسلامي'},
  {id: 'Egyptian', labelAr: 'الهيئة المصرية العامة للمساحة'},
  {id: 'Karachi', labelAr: 'جامعة العلوم الإسلامية (كراتشي)'},
];

function getParams(method: CalculationMethodId) {
  let params;
  switch (method) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    default:
      params = CalculationMethod.MuslimWorldLeague();
  }
  params.madhab = Madhab.Shafi;
  return params;
}

export function formatPrayerTime(date: Date): string {
  return new Intl.DateTimeFormat('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function computePrayerSchedule(
  lat: number,
  lng: number,
  method: CalculationMethodId,
  date: Date = new Date()
): {
  entries: PrayerEntry[];
  nextPrayer: PrayerEntry | null;
  timeUntilNextMs: number;
} {
  const coords = new Coordinates(lat, lng);
  const params = getParams(method);
  const pt = new PrayerTimes(coords, date, params);

  const entries: PrayerEntry[] = [
    {key: 'fajr', labelAr: 'الفجر', time: pt.fajr, timeFormatted: formatPrayerTime(pt.fajr)},
    {key: 'sunrise', labelAr: 'الشروق', time: pt.sunrise, timeFormatted: formatPrayerTime(pt.sunrise)},
    {key: 'dhuhr', labelAr: 'الظهر', time: pt.dhuhr, timeFormatted: formatPrayerTime(pt.dhuhr)},
    {key: 'asr', labelAr: 'العصر', time: pt.asr, timeFormatted: formatPrayerTime(pt.asr)},
    {key: 'maghrib', labelAr: 'المغرب', time: pt.maghrib, timeFormatted: formatPrayerTime(pt.maghrib)},
    {key: 'isha', labelAr: 'العشاء', time: pt.isha, timeFormatted: formatPrayerTime(pt.isha)},
  ];

  const now = date.getTime();
  let nextPrayer = entries.find((e) => e.key !== 'sunrise' && e.time.getTime() > now) ?? null;

  if (!nextPrayer) {
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowPt = new PrayerTimes(coords, tomorrow, params);
    nextPrayer = {
      key: 'fajr',
      labelAr: 'الفجر',
      time: tomorrowPt.fajr,
      timeFormatted: formatPrayerTime(tomorrowPt.fajr),
    };
  }

  return {
    entries,
    nextPrayer,
    timeUntilNextMs: Math.max(0, nextPrayer.time.getTime() - now),
  };
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function computeQiblaBearing(lat: number, lng: number): number {
  const coords = new Coordinates(lat, lng);
  return Qibla(coords);
}

export function computeDistanceToKaabaKm(lat: number, lng: number): number {
  const kaabaLat = 21.4225;
  const kaabaLng = 39.8262;
  const R = 6371;
  const dLat = ((kaabaLat - lat) * Math.PI) / 180;
  const dLng = ((kaabaLng - lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((kaabaLat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getHijriDateFormatted(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('ar-SA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }
}

export function getGregorianDateFormatted(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('ar-SA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
