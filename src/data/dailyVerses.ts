// Coordinates only — exact Uthmani Arabic text is resolved verbatim from /data/quran-uthmani.json
export const DAILY_VERSE_REFS: {surah: number; ayah: number}[] = [
  {surah: 2, ayah: 255},
  {surah: 94, ayah: 6},
  {surah: 13, ayah: 28},
  {surah: 2, ayah: 152},
  {surah: 65, ayah: 3},
  {surah: 39, ayah: 53},
  {surah: 3, ayah: 139},
  {surah: 2, ayah: 186},
  {surah: 24, ayah: 35},
  {surah: 16, ayah: 97},
  {surah: 55, ayah: 13},
  {surah: 93, ayah: 5},
  {surah: 14, ayah: 7},
  {surah: 2, ayah: 286},
  {surah: 40, ayah: 60},
  {surah: 29, ayah: 69},
  {surah: 6, ayah: 59},
  {surah: 20, ayah: 46},
  {surah: 3, ayah: 159},
  {surah: 57, ayah: 4},
];

export function getTodayVerseRef(): {surah: number; ayah: number} {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_VERSE_REFS[dayOfYear % DAILY_VERSE_REFS.length];
}
