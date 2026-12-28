import type {CityLocation, TasbihPreset} from '../types/quran';

export const CITIES: CityLocation[] = [
  {id: 'makkah', nameAr: 'مكة المكرمة', countryAr: 'السعودية', lat: 21.4225, lng: 39.8262, method: 'UmmAlQura'},
  {id: 'madinah', nameAr: 'المدينة المنورة', countryAr: 'السعودية', lat: 24.4672, lng: 39.6112, method: 'UmmAlQura'},
  {id: 'riyadh', nameAr: 'الرياض', countryAr: 'السعودية', lat: 24.7136, lng: 46.6753, method: 'UmmAlQura'},
  {id: 'jeddah', nameAr: 'جدة', countryAr: 'السعودية', lat: 21.4858, lng: 39.1925, method: 'UmmAlQura'},
  {id: 'cairo', nameAr: 'القاهرة', countryAr: 'مصر', lat: 30.0444, lng: 31.2357, method: 'Egyptian'},
  {id: 'alexandria', nameAr: 'الإسكندرية', countryAr: 'مصر', lat: 31.2001, lng: 29.9187, method: 'Egyptian'},
  {id: 'amman', nameAr: 'عمّان', countryAr: 'الأردن', lat: 31.9454, lng: 35.9284, method: 'MuslimWorldLeague'},
  {id: 'jerusalem', nameAr: 'القدس', countryAr: 'فلسطين', lat: 31.7683, lng: 35.2137, method: 'Egyptian'},
  {id: 'dubai', nameAr: 'دبي', countryAr: 'الإمارات', lat: 25.2048, lng: 55.2708, method: 'UmmAlQura'},
  {id: 'doha', nameAr: 'الدوحة', countryAr: 'قطر', lat: 25.2854, lng: 51.531, method: 'UmmAlQura'},
  {id: 'kuwait', nameAr: 'الكويت', countryAr: 'الكويت', lat: 29.3759, lng: 47.9774, method: 'UmmAlQura'},
  {id: 'manama', nameAr: 'المنامة', countryAr: 'البحرين', lat: 26.2285, lng: 50.586, method: 'UmmAlQura'},
  {id: 'muscat', nameAr: 'مسقط', countryAr: 'عُمان', lat: 23.588, lng: 58.3829, method: 'UmmAlQura'},
  {id: 'baghdad', nameAr: 'بغداد', countryAr: 'العراق', lat: 33.3152, lng: 44.3661, method: 'UmmAlQura'},
  {id: 'damascus', nameAr: 'دمشق', countryAr: 'سوريا', lat: 33.5138, lng: 36.2765, method: 'MuslimWorldLeague'},
  {id: 'beirut', nameAr: 'بيروت', countryAr: 'لبنان', lat: 33.8938, lng: 35.5018, method: 'Egyptian'},
  {id: 'casablanca', nameAr: 'الدار البيضاء', countryAr: 'المغرب', lat: 33.5731, lng: -7.5898, method: 'MuslimWorldLeague'},
  {id: 'algiers', nameAr: 'الجزائر', countryAr: 'الجزائر', lat: 36.7538, lng: 3.0588, method: 'Egyptian'},
  {id: 'tunis', nameAr: 'تونس', countryAr: 'تونس', lat: 36.8065, lng: 10.1815, method: 'Egyptian'},
  {id: 'khartoum', nameAr: 'الخرطوم', countryAr: 'السودان', lat: 15.5007, lng: 32.5599, method: 'Egyptian'},
  {id: 'istanbul', nameAr: 'إسطنبول', countryAr: 'تركيا', lat: 41.0082, lng: 28.9784, method: 'MuslimWorldLeague'},
  {id: 'london', nameAr: 'لندن', countryAr: 'بريطانيا', lat: 51.5072, lng: -0.1276, method: 'MuslimWorldLeague'},
];

export const TASBIH_PRESETS: TasbihPreset[] = [
  {id: 'subhanallah', label: 'سُبْحَانَ اللَّهِ', meaning: 'تنزيه الله عن كل نقص', defaultTarget: 33},
  {id: 'alhamdulillah', label: 'الْحَمْدُ لِلَّهِ', meaning: 'الثناء والشكر لله', defaultTarget: 33},
  {id: 'allahuakbar', label: 'اللَّهُ أَكْبَرُ', meaning: 'الله أعظم من كل شيء', defaultTarget: 33},
  {id: 'lailahaillallah', label: 'لاَ إِلَهَ إِلاَّ اللَّهُ', meaning: 'كلمة التوحيد الخالصة', defaultTarget: 100},
  {id: 'astaghfirullah', label: 'أَسْتَغْفِرُ اللَّهَ', meaning: 'طلب المغفرة والرحمة', defaultTarget: 100},
  {id: 'salawat', label: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', meaning: 'الصلاة على النبي ﷺ', defaultTarget: 100},
  {id: 'subhanwabihamdihi', label: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', meaning: 'كلمتان خفيفتان على اللسان', defaultTarget: 100},
  {id: 'hawqala', label: 'لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ', meaning: 'كنز من كنوز الجنة', defaultTarget: 33},
];
