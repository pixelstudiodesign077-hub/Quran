import type {ReciterInfo} from '../types/quran';

export const RECITERS: ReciterInfo[] = [
  {
    id: 'ar.alafasy',
    nameAr: 'مشاري راشد العفاسي',
    styleAr: 'حفص عن عاصم · مرتّل',
    bitrate: '128',
  },
  {
    id: 'ar.husary',
    nameAr: 'محمود خليل الحصري',
    styleAr: 'حفص عن عاصم · مرتّل',
    bitrate: '128',
  },
  {
    id: 'ar.abdulbasitmurattal',
    nameAr: 'عبد الباسط عبد الصمد',
    styleAr: 'مرتّل',
    bitrate: '128',
  },
  {
    id: 'ar.mahermuaiqly',
    nameAr: 'ماهر المعيقلي',
    styleAr: 'حفص عن عاصم · مرتّل',
    bitrate: '128',
  },
  {
    id: 'ar.minshawi',
    nameAr: 'محمد صديق المنشاوي',
    styleAr: 'حفص عن عاصم · مرتّل',
    bitrate: '128',
  },
];

export function getAyahAudioUrl(reciterId: string, globalAyahNumber: number): string {
  const safeReciter = RECITERS.some((r) => r.id === reciterId) ? reciterId : 'ar.alafasy';
  return `https://cdn.islamic.network/quran/audio/128/${safeReciter}/${globalAyahNumber}.mp3`;
}
