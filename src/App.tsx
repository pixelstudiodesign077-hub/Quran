import {useCallback, useEffect, useState} from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  Fingerprint,
  Heart,
  Home,
  Layers,
  Settings,
  WifiOff,
} from 'lucide-react';
import type {
  AppScreen,
  AppSettings,
  AyahData,
  BookmarkItem,
  CityLocation,
  KhatmahState,
  LastReadState,
  QuranDataset,
  SurahData,
  SurahIndexItem,
} from './types/quran';
import {storage, type TasbihStorageState} from './utils/storage';
import {
  getDisplayAyahText,
  getSurahByNumber,
  isQuranCachedOffline,
  loadFullQuran,
  loadSurahsIndex,
} from './utils/quranLoader';
import {useOnlineStatus} from './hooks/usePWAInstall';
import {CrescentMark} from './components/IslamicDecor';
import {SplashScreen} from './components/SplashScreen';
import {HomeScreen} from './components/HomeScreen';
import {QuranIndexScreen} from './components/QuranIndexScreen';
import {SurahReaderScreen} from './components/SurahReaderScreen';
import {AdhkarScreen} from './components/AdhkarScreen';
import {TasbihScreen} from './components/TasbihScreen';
import {PrayerTimesScreen} from './components/PrayerTimesScreen';
import {QiblaScreen} from './components/QiblaScreen';
import {KhatmahScreen} from './components/KhatmahScreen';
import {SettingsScreen} from './components/SettingsScreen';
import {PWAInstallButton} from './components/PWAInstallButton';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [lastRead, setLastRead] = useState<LastReadState | null>(() => storage.getLastRead());
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => storage.getBookmarks());
  const [khatmah, setKhatmah] = useState<KhatmahState>(() => storage.getKhatmah());
  const [tasbih, setTasbih] = useState<TasbihStorageState>(() => storage.getTasbih());
  const [adhkarProgress, setAdhkarProgress] = useState<Record<string, number>>(() =>
    storage.getAdhkarProgress()
  );
  const [city, setCity] = useState<CityLocation>(() => storage.getCity());

  const [surahsIndex, setSurahsIndex] = useState<SurahIndexItem[]>([]);
  const [quranDataset, setQuranDataset] = useState<QuranDataset | null>(null);
  const [activeSurah, setActiveSurah] = useState<SurahData | null>(null);
  const [initialAyah, setInitialAyah] = useState<number | undefined>(undefined);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isOnline = useOnlineStatus();

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#100019' : '#f8f5fc');
    }
  }, [settings.theme]);

  // Initial load of authentic Surah index + background offline Quran caching
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cached = await isQuranCachedOffline();
        if (active) setIsOfflineReady(cached);

        const idx = await loadSurahsIndex();
        if (active) setSurahsIndex(idx);

        const full = await loadFullQuran();
        if (active) {
          setQuranDataset(full);
          setIsOfflineReady(true);
        }
      } catch {
        if (active) {
          setLoadError('تعذر تحميل بيانات القرآن الكريم حاليًا. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    storage.saveSettings(next);
  };

  const handleUpdateCity = (next: CityLocation) => {
    setCity(next);
    storage.saveCity(next);
  };

  const handleUpdateKhatmah = (next: KhatmahState) => {
    setKhatmah(next);
    storage.saveKhatmah(next);
  };

  const handleUpdateTasbih = (next: TasbihStorageState) => {
    setTasbih(next);
    storage.saveTasbih(next);
  };

  const handleUpdateAdhkar = (next: Record<string, number>) => {
    setAdhkarProgress(next);
    storage.saveAdhkarProgress(next);
  };

  const handleOpenSurah = async (surahNumber: number, ayahNumber?: number) => {
    setLoadingSurah(true);
    setLoadError(null);
    setInitialAyah(ayahNumber);
    try {
      const data = await getSurahByNumber(surahNumber);
      if (!data) {
        throw new Error('لم يتم العثور على السورة المطلوبة.');
      }
      setActiveSurah(data);
      setScreen('reader');
      const targetAyah = data.ayahs.find((a) => a.n === (ayahNumber ?? 1)) ?? data.ayahs[0];
      if (targetAyah) {
        const lr: LastReadState = {
          surahNumber: data.n,
          surahName: data.name,
          ayahNumber: targetAyah.n,
          globalAyah: targetAyah.g,
          page: targetAyah.p,
          juz: targetAyah.j,
          updatedAt: Date.now(),
        };
        setLastRead(lr);
        storage.saveLastRead(lr);
      }
    } catch {
      notify('تعذر فتح السورة — تأكد من اكتمال تنزيل المصحف.');
    } finally {
      setLoadingSurah(false);
    }
  };

  const handleSaveLastRead = (ayah: AyahData) => {
    if (!activeSurah) return;
    const lr: LastReadState = {
      surahNumber: activeSurah.n,
      surahName: activeSurah.name,
      ayahNumber: ayah.n,
      globalAyah: ayah.g,
      page: ayah.p,
      juz: ayah.j,
      updatedAt: Date.now(),
    };
    setLastRead(lr);
    storage.saveLastRead(lr);
  };

  const handleToggleBookmark = (ayah: AyahData) => {
    if (!activeSurah) return;
    const id = `${activeSurah.n}:${ayah.n}`;
    const exists = bookmarks.some((b) => b.id === id);
    const next = exists
      ? bookmarks.filter((b) => b.id !== id)
      : [
          {
            id,
            surahNumber: activeSurah.n,
            surahName: activeSurah.name,
            ayahNumber: ayah.n,
            globalAyah: ayah.g,
            preview: getDisplayAyahText(activeSurah.n, ayah.n, ayah.t),
            createdAt: Date.now(),
          },
          ...bookmarks,
        ];
    setBookmarks(next);
    storage.saveBookmarks(next);
    notify(exists ? 'تمت إزالة العلامة المرجعية.' : 'تم حفظ الآية في العلامات المرجعية.');
  };

  const handleToggleSurahCompleted = (surahNumber: number) => {
    const exists = khatmah.completedSurahs.includes(surahNumber);
    const nextSurahs = exists
      ? khatmah.completedSurahs.filter((n) => n !== surahNumber)
      : [...khatmah.completedSurahs, surahNumber].sort((a, b) => a - b);
    const today = new Date().toISOString().slice(0, 10);
    handleUpdateKhatmah({
      ...khatmah,
      completedSurahs: nextSurahs,
      lastActivityDate: !exists ? today : khatmah.lastActivityDate,
    });
    notify(exists ? 'تم إلغاء تحديد السورة.' : 'بارك الله فيك — تم تسجيل قراءة السورة.');
  };

  const handleRefreshOfflineData = async () => {
    const full = await loadFullQuran(true);
    setQuranDataset(full);
    setSurahsIndex(
      full.surahs.map((s) => ({
        n: s.n,
        name: s.name,
        en: s.en,
        type: s.type,
        count: s.ayahs.length,
        juzStart: s.ayahs[0]?.j ?? 1,
        pageStart: s.ayahs[0]?.p ?? 1,
      }))
    );
    setIsOfflineReady(true);
    setLoadError(null);
  };

  // Full-bleed Splash Screen
  if (screen === 'splash') {
    return <SplashScreen onStart={() => setScreen('home')} />;
  }

  const desktopNav: {id: AppScreen; label: string; icon: React.FC<{className?: string}>}[] = [
    {id: 'home', label: 'الرئيسية', icon: Home},
    {id: 'quran', label: 'القرآن الكريم', icon: BookOpen},
    {id: 'adhkar', label: 'الأذكار', icon: Heart},
    {id: 'tasbih', label: 'السبحة', icon: Fingerprint},
    {id: 'prayer', label: 'مواقيت الصلاة', icon: Clock},
    {id: 'qibla', label: 'اتجاه القبلة', icon: Compass},
    {id: 'khatmah', label: 'ختمة القرآن', icon: Layers},
    {id: 'settings', label: 'الإعدادات', icon: Settings},
  ];

  const mobileTabs: {id: AppScreen; label: string; icon: React.FC<{className?: string}>}[] = [
    {id: 'home', label: 'الرئيسية', icon: Home},
    {id: 'quran', label: 'القرآن', icon: BookOpen},
    {id: 'adhkar', label: 'الأذكار', icon: Heart},
    {id: 'tasbih', label: 'التسبيح', icon: Fingerprint},
    {id: 'settings', label: 'المزيد', icon: Settings},
  ];

  const isNavActive = (id: AppScreen) => {
    if (id === 'quran' && screen === 'reader') return true;
    return screen === id;
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--surface-canvas)] text-[var(--text-primary)] islamic-pattern-bg flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:right-0 border-l border-[var(--surface-border)] bg-[var(--surface-card)]/90 backdrop-blur-md z-30">
        <div className="px-6 py-6 flex items-center gap-3 border-b border-[var(--surface-border)]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7200D8] to-[#240044] border border-[#FFD700]/45 text-[#FFD700] shrink-0">
            <CrescentMark className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
            القرآن الكريم
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {desktopNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`w-full min-h-[46px] px-4 rounded-2xl flex items-center gap-3 text-sm font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-l from-[#7200D8] to-[#4a008c] text-[#FFD700] border border-[#FFD700]/35'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--surface-border)]">
          <PWAInstallButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pr-64 flex flex-col min-w-0">
        {/* Compact Mobile Top Bar (52px) */}
        <header className="lg:hidden sticky top-0 z-20 h-[52px] px-4 bg-[var(--surface-card)]/90 backdrop-blur-md border-b border-[var(--surface-border)] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <CrescentMark className="h-5 w-5 text-[#7200D8] dark:text-[#FFD700]" />
            <span className="text-base font-bold text-[var(--text-primary)]">القرآن الكريم</span>
          </button>
          <PWAInstallButton compact />
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pb-10">
          {loadError && (
            <div className="mb-5 rounded-2xl border border-[#FFD700]/45 bg-[#240044] text-white p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">{loadError}</p>
              <button
                type="button"
                onClick={handleRefreshOfflineData}
                className="min-h-[38px] px-4 rounded-xl bg-[#FFD700] text-[#100019] text-xs font-bold"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {loadingSurah ? (
            <div className="py-24 text-center space-y-3">
              <div className="mx-auto h-10 w-10 rounded-full border-2 border-[#7200D8] border-t-[#FFD700] animate-spin" />
              <p className="text-sm text-[var(--text-muted)]">جاري فتح السورة بالرسم العثماني...</p>
            </div>
          ) : (
            <>
              {screen === 'home' && (
                <HomeScreen
                  quran={quranDataset}
                  lastRead={lastRead}
                  city={city}
                  khatmah={khatmah}
                  onNavigate={setScreen}
                  onOpenSurah={handleOpenSurah}
                />
              )}

              {screen === 'quran' && (
                <QuranIndexScreen
                  surahs={surahsIndex}
                  lastRead={lastRead}
                  bookmarks={bookmarks}
                  completedSurahs={khatmah.completedSurahs}
                  fontSize={settings.fontSize}
                  onChangeFontSize={(fontSize) => handleUpdateSettings({...settings, fontSize})}
                  onOpenSurah={handleOpenSurah}
                  isOfflineReady={isOfflineReady}
                />
              )}

              {screen === 'reader' && activeSurah && (
                <SurahReaderScreen
                  surah={activeSurah}
                  initialAyahNumber={initialAyah}
                  fontSize={settings.fontSize}
                  readerMode={settings.readerMode}
                  reciterId={settings.reciterId}
                  bookmarks={bookmarks}
                  isSurahCompleted={khatmah.completedSurahs.includes(activeSurah.n)}
                  onBack={() => setScreen('quran')}
                  onChangeFontSize={(fontSize) => handleUpdateSettings({...settings, fontSize})}
                  onChangeReaderMode={(readerMode) => handleUpdateSettings({...settings, readerMode})}
                  onSaveLastRead={handleSaveLastRead}
                  onToggleBookmark={handleToggleBookmark}
                  onToggleSurahCompleted={handleToggleSurahCompleted}
                  onOpenSurah={(num) => handleOpenSurah(num)}
                  onNotify={notify}
                />
              )}

              {screen === 'adhkar' && (
                <AdhkarScreen
                  progress={adhkarProgress}
                  hapticsEnabled={settings.hapticsEnabled}
                  onUpdateProgress={handleUpdateAdhkar}
                />
              )}

              {screen === 'tasbih' && (
                <TasbihScreen
                  tasbih={tasbih}
                  hapticsEnabled={settings.hapticsEnabled}
                  onUpdate={handleUpdateTasbih}
                  onNotify={notify}
                />
              )}

              {screen === 'prayer' && (
                <PrayerTimesScreen
                  city={city}
                  onChangeCity={handleUpdateCity}
                  onNotify={notify}
                />
              )}

              {screen === 'qibla' && (
                <QiblaScreen
                  city={city}
                  onChangeCity={handleUpdateCity}
                  onNotify={notify}
                />
              )}

              {screen === 'khatmah' && (
                <KhatmahScreen
                  khatmah={khatmah}
                  surahs={surahsIndex}
                  onUpdateKhatmah={handleUpdateKhatmah}
                  onNotify={notify}
                />
              )}

              {screen === 'settings' && (
                <SettingsScreen
                  settings={settings}
                  isOfflineReady={isOfflineReady}
                  onUpdateSettings={handleUpdateSettings}
                  onRefreshOfflineData={handleRefreshOfflineData}
                  onOpenSplash={() => setScreen('splash')}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Compact 60px + safe area, <= 15% combined with 52px top bar) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border-t border-[var(--surface-border)] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-[60px]">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = isNavActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
                  active
                    ? 'text-[#7200D8] dark:text-[#FFD700]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-[20px] w-[20px]" />
                <span className="text-[10px] font-bold whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Non-intrusive Offline Banner (strictly royal purple & gold) */}
      {!isOnline && (
        <div className="fixed top-14 lg:top-4 left-4 z-50 rounded-xl border border-[#FFD700]/50 bg-[#240044] px-3.5 py-2 text-xs font-bold text-[#FFD700] shadow-lg flex items-center gap-2">
          <WifiOff className="h-3.5 w-3.5" />
          <span>وضع عدم الاتصال — المصحف المحفوظ متاح</span>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] rounded-2xl border border-[#FFD700]/55 bg-[#240044]/95 px-5 py-3 text-center text-sm font-bold text-[#FFD700] shadow-2xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
