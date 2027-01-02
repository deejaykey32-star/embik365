import React, { useState, useEffect } from 'react';
import { SectionId, CycleDate, AdminUser, UploadedPdf, SectionEntry, AppTheme, AppThemeMode, GitHubConfig, HomePageConfig } from './types';
import { SECTIONS, getSectionById } from './data/defaultSections';
import { getTodayCycleDate, getCycleDateByDayNumber } from './utils/dateCycle';
import { getEntryForSectionAndDate } from './data/sampleEntries';
import { NavigationHeader } from './components/NavigationHeader';
import { SectionNav } from './components/SectionNav';
import { FlipbookReader } from './components/FlipbookReader';
import { StandardReader } from './components/StandardReader';
import { Info365View } from './components/Info365View';
import { MediaGallerySectionView } from './components/MediaGallerySectionView';
import { HistadaView } from './components/HistadaView';
import { Biblia365PlanView } from './components/Biblia365PlanView';
import { LangustaPlanView } from './components/LangustaPlanView';
import { SzlakiBiblijneView } from './components/SzlakiBiblijneView';
import { PolecaneSlowoView } from './components/PolecaneSlowoView';
import { SectionD1Workspace } from './components/SectionD1Workspace';
import { UserProfileModal } from './components/UserProfileModal';
import { PORTAL_AUTH_EVENT, PortalAuthState, fetchAuthSession } from './utils/portalAuthService';
import { AlexPlayerView } from './components/AlexPlayerView';
import { Peligrim365View } from './components/Peligrim365View';
import { MszaView } from './components/MszaView';
import { LiturgiaView } from './components/LiturgiaView';
import { SpowiedzView } from './components/SpowiedzView';
import { PompejankaView } from './components/PompejankaView';
import { PiekloNieboView } from './components/PiekloNieboView';
import { SwiatyniaView } from './components/SwiatyniaView';
import { PortalEmbik365View } from './components/PortalEmbik365View';
import { KsiazkiAmazonView } from './components/KsiazkiAmazonView';
import { NowyRhzView } from './components/NowyRhzView';
import { RadioView } from './components/RadioView';
import { VideoStudioView } from './components/VideoStudioView';
import { AppSettingsView } from './components/AppSettingsView';
import { SectionLanguageBar } from './components/SectionLanguageBar';
import { attachDomAutoTranslator } from './utils/domAutoTranslator';
import { saveHomePageConfig, getHomePageConfig } from './utils/homePageConfig';
import { CalendarModal } from './components/CalendarModal';
import { AdminPanel } from './components/AdminPanel';
import { PdfViewerModal } from './components/PdfViewerModal';
import { DownloadPublishModal } from './components/DownloadPublishModal';
import { LectorSettingsModal } from './components/LectorSettingsModal';
import { FloatingAudioPlayer } from './components/FloatingAudioPlayer';
import { SearchModal } from './components/SearchModal';
import { fetchEntriesFromGitHub, syncStateToGitHub, getStoredGitHubConfig } from './utils/githubSync';
import { setSavedQrCodes, getSavedQrCodes } from './utils/qrCodeService';
import { translateEntry } from './utils/translationService';
import { MediaLibraryViewer } from './components/MediaLibraryViewer';
import { CommunityNotesFeed } from './components/CommunityNotesFeed';
import { Sparkles, X, ExternalLink, Compass } from 'lucide-react';

import { parseUrlRoute, updateBrowserUrlSlug } from './utils/slugRouter';
import { applyRouteSeo, detectInitialLanguageFromHost } from './utils/seoManager';
import { attachSameOriginIframeLectorBridges, clearIframePlaybackIfInactive } from './utils/iframeLectorBridge';
import {
  GlobalFontScale,
  LastReadSnapshot,
  USER_PREFS_EVENT,
  applyGlobalFontScale,
  getGlobalFontScale,
  getLocalLastRead,
  queueSaveUserPreferences,
  recordLastRead,
  setUserPrefsAuthFlag,
  stepGlobalFontScale,
  syncAndMigrateUserPreferencesWithD1,
} from './utils/userPreferencesService';

export default function App() {
  // Parse initial URL slug route
  const initialRoute = parseUrlRoute();

  // 1. Theme mode: 'light' | 'dark' | 'system' (system follows the OS setting live)
  const [themeMode, setThemeMode] = useState<AppThemeMode>(() => {
    try {
      const saved = localStorage.getItem('drogowskazy_theme');
      if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    } catch {}
    return 'system';
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });
  const theme: AppTheme = themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;
  const toggleTheme = () => setThemeMode(theme === 'dark' ? 'light' : 'dark');

  const themeRef = React.useRef<AppTheme>(theme);
  const toggleThemeRef = React.useRef(toggleTheme);
  themeRef.current = theme;
  toggleThemeRef.current = toggleTheme;

  // Mostek motywu dla osadzonych modułów same-origin (np. /materialy/szlaki-biblijne.html)
  useEffect(() => {
    (window as any).wnrTheme = {
      get mode() {
        return themeRef.current;
      },
      change() {
        toggleThemeRef.current();
      },
      apply(nextMode: 'light' | 'dark') {
        if (nextMode === 'light' || nextMode === 'dark') {
          setThemeMode(nextMode);
        }
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'widoki.biblia.motyw.v1' && (e.newValue === 'light' || e.newValue === 'dark')) {
        setThemeMode(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('drogowskazy_theme', themeMode);
    } catch {}
    queueSaveUserPreferences({ themeMode });
  }, [themeMode]);

  // Globalna skala czcionki całej aplikacji (100% / 112% / 125% / 140%) z zapisem w D1
  const [fontScale, setFontScale] = useState<GlobalFontScale>(() => getGlobalFontScale());

  useEffect(() => {
    applyGlobalFontScale(fontScale, false);
  }, [fontScale]);

  const handleChangeFontScale = (nextScale: GlobalFontScale) => {
    const applied = applyGlobalFontScale(nextScale, true);
    setFontScale(applied);
  };

  const handleStepFontScale = (direction: 'up' | 'down') => {
    const applied = stepGlobalFontScale(direction);
    setFontScale(applied);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
      meta.setAttribute('content', theme === 'dark' ? '#090d15' : '#fdfbf7');
    });
    try {
      localStorage.setItem('widoki.biblia.motyw.v1', theme);
    } catch {}
    document.querySelectorAll('iframe').forEach((frame) => {
      try {
        (frame.contentWindow as any)?.wnrTheme?.apply?.(theme);
      } catch {}
    });
  }, [theme]);

  // 1b. Zero-PII Individual User Profile (Cloudflare D1)
  const [userProfile, setUserProfile] = useState<PortalAuthState>({
    authenticated: false,
    profileId: null,
    alias: '',
    checked: false,
  });
  const [isUserProfileModalOpen, setIsUserProfileModalOpen] = useState(false);
  const [userProfileInitialTab, setUserProfileInitialTab] = useState<'login' | 'register'>('login');

  const openUserProfileModal = (tab: 'login' | 'register' = 'login') => {
    setUserProfileInitialTab(tab);
    setIsUserProfileModalOpen(true);
  };

  const [lastReadSnapshot, setLastReadSnapshot] = useState<LastReadSnapshot | null>(() => getLocalLastRead());

  useEffect(() => {
    let cancelled = false;
    const applyAuthAndSync = async (state: PortalAuthState) => {
      if (cancelled) return;
      setUserProfile(state);
      setUserPrefsAuthFlag(state.authenticated);
      if (state.authenticated) {
        const synced = await syncAndMigrateUserPreferencesWithD1();
        if (cancelled || !synced) return;
        if (synced.themeMode === 'light' || synced.themeMode === 'dark' || synced.themeMode === 'system') {
          setThemeMode(synced.themeMode);
        }
        if (synced.fontScale) {
          setFontScale(synced.fontScale);
        }
        if (synced.lastSectionId) {
          setLastReadSnapshot({
            sectionId: synced.lastSectionId,
            dayNumber: synced.lastDayNumber || 1,
            dateKey: synced.lastDateKey || '',
            updatedAt: synced.updatedAt || '',
          });
        }
      }
    };

    void fetchAuthSession().then((state) => {
      void applyAuthAndSync(state);
    });

    const onAuthChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<PortalAuthState>).detail;
      if (detail) {
        void applyAuthAndSync(detail);
      }
    };
    const onPrefsUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (detail?.fontScale) setFontScale(detail.fontScale);
      const latest = getLocalLastRead();
      if (latest) setLastReadSnapshot(latest);
    };

    window.addEventListener(PORTAL_AUTH_EVENT, onAuthChanged);
    window.addEventListener(USER_PREFS_EVENT, onPrefsUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener(PORTAL_AUTH_EVENT, onAuthChanged);
      window.removeEventListener(USER_PREFS_EVENT, onPrefsUpdated);
    };
  }, []);

  // 2. Language state (supports all 16 languages, remembered across all subpages)
  const [currentLang, setCurrentLang] = useState<string>(() => {
    try {
      const hostLang = detectInitialLanguageFromHost();
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').trim().toLowerCase();
      if (urlLang) {
        localStorage.setItem('drogowskazy_lang', urlLang);
        return urlLang;
      }
      const saved = localStorage.getItem('drogowskazy_lang');
      if (saved) return saved;
      return hostLang;
    } catch {
      return 'pl';
    }
  });

  const handleLanguageChange = (lang: string) => {
    setCurrentLang(lang);
    try {
      localStorage.setItem('drogowskazy_lang', lang);
      document.documentElement.lang = lang === 'pl' ? 'pl-PL' : lang;
      const url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState({}, '', url.toString());
    } catch {}
    queueSaveUserPreferences({ language: lang });
  };

  // 3. Current Section & Date initialized from URL slug
  const [activeSectionId, setActiveSectionId] = useState<SectionId>(initialRoute.sectionId);
  const [currentDate, setCurrentDate] = useState<CycleDate>(initialRoute.date);

  // Persistent universal auto-translation across ALL sections, headers, navigation, modals, iframes and footer
  // Stays alive when switching between sections so cached translations apply immediately without re-initializing.
  const [isDomTranslating, setIsDomTranslating] = useState(false);
  useEffect(() => {
    const rootEl = document.getElementById('root');
    if (!rootEl) return;
    document.documentElement.lang = currentLang === 'pl' ? 'pl-PL' : currentLang;
    return attachDomAutoTranslator(rootEl, currentLang, setIsDomTranslating);
  }, [currentLang]);

  // Notify any embedded section iframes whenever language or active section changes
  useEffect(() => {
    const notifyFrames = () => {
      document.querySelectorAll('iframe').forEach((frame) => {
        try {
          frame.contentWindow?.postMessage({ type: 'DROGA365_SET_LANG', lang: currentLang }, '*');
        } catch {}
      });
    };
    notifyFrames();
    const timer = window.setTimeout(notifyFrames, 600);
    return () => window.clearTimeout(timer);
  }, [currentLang, activeSectionId]);

  // 4. Modals state initialized from URL slug subview
  const [isCalendarOpen, setIsCalendarOpen] = useState(initialRoute.subview === 'kalendarz');
  const [isAdminOpen, setIsAdminOpen] = useState(
    initialRoute.subview === 'admin' || 
    initialRoute.subview === 'panel'
  );
  const [isPublicMediaViewerOpen, setIsPublicMediaViewerOpen] = useState(
    initialRoute.subview === 'aistudio' ||
    initialRoute.subview === 'ai-studio' ||
    Boolean(initialRoute.packageId) ||
    initialRoute.subview === 'grafika' ||
    initialRoute.subview === 'media' ||
    initialRoute.subview === 'zasoby' ||
    initialRoute.subview === 'uploads' ||
    initialRoute.subview === 'galeria' ||
    initialRoute.subview === 'materialy'
  );
  const [publicMediaTab, setPublicMediaTab] = useState<'grid' | 'images' | 'video' | 'html' | '3d' | 'aistudio'>(() => {
    if (initialRoute.subview === 'aistudio' || initialRoute.subview === 'ai-studio' || Boolean(initialRoute.packageId)) return 'aistudio';
    return 'grid';
  });
  const [viewingPdf, setViewingPdf] = useState<UploadedPdf | null>(null);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(initialRoute.subview === 'pobierz' || initialRoute.subview === 'download');
  const [isLectorModalOpen, setIsLectorModalOpen] = useState(initialRoute.subview === 'lektor' || initialRoute.subview === 'lector');
  const [isSearchOpen, setIsSearchOpen] = useState(initialRoute.subview === 'szukaj' || initialRoute.subview === 'search');

  // Global Ctrl+K / Cmd+K keyboard shortcut listener for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 5. Admin Authentication state (defaulting to saved session if present)
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem('drogowskazy_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 6. GitHub Configuration State
  const [githubConfig, setGithubConfig] = useState<GitHubConfig>(() => getStoredGitHubConfig());

  const handleSaveGitHubConfig = (cfg: GitHubConfig) => {
    setGithubConfig(cfg);
    try {
      localStorage.setItem('drogowskazy_github_config', JSON.stringify(cfg));
    } catch {}
  };

  // Default system uploads (attached PDF books)
  const DEFAULT_SYSTEM_UPLOADS: UploadedPdf[] = [
    {
      id: 'pdf-wnr365-tom1',
      filename: 'Widoki_na_Raj_Tom_1_KDP.pdf',
      originalName: 'Widoki_na_Raj_Tom_1_KDP.pdf',
      format: 'pdf',
      url: '/pdf/Widoki_na_Raj_Tom_1_KDP.pdf',
      size: 1474947,
      sectionId: 'ebook_wnr',
      title: 'Widoki na Raj (Tom 1 — Zima, Dni 1–91) – PDF KDP',
      description: 'Oficjalny plik PDF tomu 1 (Zima, Dni 1–91 od 25 grudnia do 25 marca, 345 stron, 40 kodów QR). Format KDP Amazon i czytnik.',
      uploadedAt: '2026-11-18T10:00:00.000Z'
    },
    {
      id: 'pdf-wnr365-full',
      filename: '!WnR365 - całość poprawiana 03.12.2026.pdf',
      originalName: '!WnR365 - całość poprawiana 03.12.2026.pdf',
      format: 'pdf',
      url: '/pdf/!WnR365 - całość poprawiana 03.12.2026.pdf',
      size: 7368789,
      sectionId: 'ebook_wnr',
      title: 'Widoki na Raj (WnR365) – Druk KDP Amazon & E-book (PDF 1:1)',
      description: 'Oficjalny plik PDF książki WnR365 (1218 stron, aktualizacja 03.12.2026, format A5/6x9, marginesy KDP, kody QR /z/1-/z/100). Gotowy do publikacji w Amazon KDP i do pobrania.',
      uploadedAt: '2026-12-03T05:27:00.000Z'
    },
    {
      id: 'pdf-rhz365-full',
      filename: '!RHZ365 - gotowy i poprawiony 17.09.2026.pdf',
      originalName: '!RHZ365 - gotowy i poprawiony 17.09.2026.pdf',
      format: 'pdf',
      url: '/pdf/!RHZ365 - gotowy i poprawiony 17.09.2026.pdf',
      size: 2123083,
      sectionId: 'ebook_rhz',
      title: 'Księga Różaniec Historii Zbawienia (RHZ365) – Pełny PDF 1:1',
      description: 'Oficjalny plik PDF książki RHZ365 (1460 stron, format A5, 175 tajemnic).',
      uploadedAt: '2026-09-17T12:00:00.000Z'
    }
  ];

  // 7. Entries and Uploads state
  const [customEntries, setCustomEntries] = useState<Record<string, Partial<SectionEntry>>>({});
  const [uploads, setUploads] = useState<UploadedPdf[]>(DEFAULT_SYSTEM_UPLOADS);
  const [adminTab, setAdminTab] = useState<'upload' | 'github' | 'files' | 'editor' | 'qrcodes' | 'media_library' | 'homepage' | 'aistudio'>(() => {
    if (initialRoute.subview === 'aistudio' || initialRoute.subview === 'ai-studio') return 'aistudio';
    if (initialRoute.subview === 'grafika' || initialRoute.subview === 'media' || initialRoute.subview === 'zasoby' || initialRoute.subview === 'uploads' || initialRoute.subview === 'galeria' || initialRoute.subview === 'materialy') return 'media_library';
    if (initialRoute.subview === 'kody-qr' || initialRoute.subview === 'qr') return 'qrcodes';
    return 'upload';
  });

  // 8. Home Page Config & Hidden Sections state
  const [homeConfig, setHomeConfig] = useState<HomePageConfig>(() => getHomePageConfig());

  useEffect(() => {
    const handleConfigUpdate = (e: any) => {
      if (e.detail) {
        setHomeConfig(e.detail);
      } else {
        setHomeConfig(getHomePageConfig());
      }
    };
    window.addEventListener('drogowskazy_home_config_updated', handleConfigUpdate);
    return () => window.removeEventListener('drogowskazy_home_config_updated', handleConfigUpdate);
  }, []);

  const ALLOWED_HIDDEN_SECTIONS = ['bio365'];
  const hiddenSectionIds = (homeConfig.showcases || [])
    .filter(s => s.hidden && ALLOWED_HIDDEN_SECTIONS.includes(s.id))
    .map(s => s.id);

  // Guard: if non-admin visitor attempts to view a hidden section, automatically fallback to 'info365'
  useEffect(() => {
    if (!adminUser && hiddenSectionIds.includes(activeSectionId)) {
      setActiveSectionId('info365');
    }
  }, [adminUser, hiddenSectionIds, activeSectionId]);

  // 9. Translation cache and active translated entry
  const [translatedEntry, setTranslatedEntry] = useState<SectionEntry | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // Fetch initial data: GitHub Raw > API > Static /data/entries.json
  useEffect(() => {
    const fetchData = async () => {
      // 1. Try GitHub raw directly (works for all visitors across all devices without needing a token)
      try {
        const ghData = await fetchEntriesFromGitHub(githubConfig);
        if (ghData && (ghData.entries || ghData.uploads || ghData.qrCodes)) {
          if (ghData.entries && Object.keys(ghData.entries).length > 0) {
            setCustomEntries(ghData.entries);
            if (ghData.entries['drogowskazy_home_config']?.homeConfig) {
              saveHomePageConfig(ghData.entries['drogowskazy_home_config'].homeConfig, false);
            }
          }
          if (ghData.uploads && ghData.uploads.length > 0) {
            setUploads(ghData.uploads);
          } else {
            setUploads(DEFAULT_SYSTEM_UPLOADS);
          }
          if (ghData.qrCodes && ghData.qrCodes.length > 0) {
            setSavedQrCodes(ghData.qrCodes);
          }
          return;
        }
      } catch (err) {
        console.warn('Could not fetch from GitHub raw:', err);
      }

      // 2. Try backend API server
      try {
        const res = await fetch('/api/data');
        if (res.ok) {
          const json = await res.json();
          if (json.entries && Object.keys(json.entries).length > 0) {
            setCustomEntries(json.entries);
            if (json.entries['drogowskazy_home_config']?.homeConfig) {
              saveHomePageConfig(json.entries['drogowskazy_home_config'].homeConfig, false);
            }
          }
          if (json.uploads && json.uploads.length > 0) {
            setUploads(json.uploads);
          } else {
            setUploads(DEFAULT_SYSTEM_UPLOADS);
          }
          if (json.qrCodes && json.qrCodes.length > 0) {
            setSavedQrCodes(json.qrCodes);
          }
          return;
        }
      } catch (err) {
        console.warn('Could not fetch initial data from backend API:', err);
      }

      // 3. Fallback to static public /data/entries.json
      try {
        const res = await fetch('/data/entries.json');
        if (res.ok) {
          const json = await res.json();
          if (json.entries) {
            setCustomEntries(json.entries);
            if (json.entries['drogowskazy_home_config']?.homeConfig) {
              saveHomePageConfig(json.entries['drogowskazy_home_config'].homeConfig, false);
            }
          }
          if (json.uploads && json.uploads.length > 0) {
            setUploads(json.uploads);
          } else {
            setUploads(DEFAULT_SYSTEM_UPLOADS);
          }
          if (json.qrCodes && json.qrCodes.length > 0) {
            setSavedQrCodes(json.qrCodes);
          }
        }
      } catch (err) {
        console.warn('Could not fetch static entries.json:', err);
      }
    };

    fetchData();
  }, []);

  // 9. Two-way URL Slug Synchronization
  // A) Update browser URL hash slug whenever active section, date, subview, modal, or PDF viewer changes
  useEffect(() => {
    let subview: string | undefined = undefined;
    if (isCalendarOpen) subview = 'kalendarz';
    else if (isDownloadModalOpen) subview = 'pobierz';
    else if (isLectorModalOpen) subview = 'lektor';
    else if (isPublicMediaViewerOpen) {
      subview = publicMediaTab === 'aistudio' ? 'aistudio' : 'grafika';
    } else if (isAdminOpen) {
      subview = adminTab === 'aistudio' ? 'aistudio' : adminTab === 'media_library' ? 'grafika' : adminTab === 'qrcodes' ? 'kody-qr' : 'admin';
    }

    updateBrowserUrlSlug({
      sectionId: activeSectionId,
      date: currentDate,
      subview,
      pdfId: viewingPdf?.id,
      lang: currentLang
    });

    if (typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'page_view', {
        page_path: window.location.pathname + window.location.search + window.location.hash,
        page_location: window.location.href,
        page_title: document.title,
      });
    }
  }, [activeSectionId, currentDate, currentLang, isCalendarOpen, isPublicMediaViewerOpen, publicMediaTab, isAdminOpen, isDownloadModalOpen, isLectorModalOpen, viewingPdf, adminTab]);

  // B) Listen to browser URL hashchange and popstate events (direct link pasting / back / forward navigation)
  useEffect(() => {
    const handleRouteSync = () => {
      const route = parseUrlRoute();
      if (route.sectionId) setActiveSectionId(route.sectionId);
      if (route.date) setCurrentDate(route.date);
      if (route.subview === 'kalendarz') setIsCalendarOpen(true);
      if (route.subview === 'pobierz' || route.subview === 'download') setIsDownloadModalOpen(true);
      if (route.subview === 'lektor' || route.subview === 'lector') setIsLectorModalOpen(true);
      
      if (route.subview === 'aistudio' || route.subview === 'ai-studio') {
        setIsPublicMediaViewerOpen(true);
        setPublicMediaTab('aistudio');
      } else if (route.subview === 'grafika' || route.subview === 'media' || route.subview === 'zasoby' || route.subview === 'uploads' || route.subview === 'galeria' || route.subview === 'materialy') {
        setIsPublicMediaViewerOpen(true);
        setPublicMediaTab('grid');
      } else if (route.subview === 'kody-qr' || route.subview === 'qr') {
        setIsAdminOpen(true);
        setAdminTab('qrcodes');
      } else if (route.subview === 'admin' || route.subview === 'panel') {
        setIsAdminOpen(true);
        setAdminTab('upload');
      }

      if (route.pdfId && uploads.length > 0) {
        const match = uploads.find(u => u.id === route.pdfId);
        if (match) setViewingPdf(match);
      }
    };

    window.addEventListener('hashchange', handleRouteSync);
    window.addEventListener('popstate', handleRouteSync);
    return () => {
      window.removeEventListener('hashchange', handleRouteSync);
      window.removeEventListener('popstate', handleRouteSync);
    };
  }, [uploads]);

  // Compute active section metadata
  const activeSection = getSectionById(activeSectionId);

  // Compute current entry (combining default/generated text with any custom server edits)
  const baseEntry = getEntryForSectionAndDate(activeSectionId, currentDate, customEntries as Record<string, SectionEntry>);
  const customOverride = customEntries[`${activeSectionId}-${currentDate.dateKey}`] ||
    (activeSectionId === 'ebook_wnr' ? customEntries[`wnr365-${currentDate.dateKey}`] : undefined) ||
    (activeSectionId === 'wnr365' ? customEntries[`ebook_wnr-${currentDate.dateKey}`] : undefined);
  const activeEntry: SectionEntry = {
    ...baseEntry,
    ...(customOverride || {}),
    pdfs: uploads.filter(
      p => (
        p.sectionId === activeSectionId ||
        ((activeSectionId === 'wnr365' || activeSectionId === 'ebook_wnr' || activeSectionId === 'wnr366') && (p.sectionId === 'wnr365' || p.sectionId === 'ebook_wnr')) ||
        ((activeSectionId === 'rhz365' || activeSectionId === 'ebook_rhz') && (p.sectionId === 'rhz365' || p.sectionId === 'ebook_rhz')) ||
        ((activeSectionId === 'nowyRHZ' || activeSectionId === 'ebook_nowyrhz') && (p.sectionId === 'nowyRHZ' || p.sectionId === 'ebook_nowyrhz')) ||
        ((activeSectionId === 'biblia365' || activeSectionId === 'ebook_biblia') && (p.sectionId === 'biblia365' || p.sectionId === 'ebook_biblia')) ||
        ((activeSectionId === 'bio365') && (p.sectionId === 'bio365' || (p.sectionId as string) === 'ebook_bio'))
      ) && (!p.dateKey || p.dateKey === currentDate.dateKey)
    )
  };

  // Handle translation when currentLang is not 'pl'
  useEffect(() => {
    if (currentLang === 'pl') {
      setTranslatedEntry(null);
      setIsTranslating(false);
      return;
    }

    let isMounted = true;
    setIsTranslating(true);

    translateEntry(activeEntry, currentLang)
      .then(result => {
        if (isMounted) {
          setTranslatedEntry(result);
          setIsTranslating(false);
        }
      })
      .catch(err => {
        console.error('Translation error:', err);
        if (isMounted) {
          setIsTranslating(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeSectionId, currentDate.dateKey, currentLang, customOverride]);

  const displayedEntry = (currentLang !== 'pl' && translatedEntry) ? translatedEntry : activeEntry;

  // Dynamiczne SEO / GEO (title, description, canonical, hreflang, OG/Twitter, JSON-LD)
  useEffect(() => {
    applyRouteSeo({
      section: activeSection,
      currentDate,
      currentLang,
      entry: displayedEntry,
    });
  }, [activeSection, currentDate, currentLang, displayedEntry]);

  // Date Navigation Handlers
  const handlePrevDay = () => {
    if (currentDate.dayNumber > 1) {
      setCurrentDate(getCycleDateByDayNumber(currentDate.dayNumber - 1));
    }
  };

  const handleNextDay = () => {
    if (currentDate.dayNumber < 366) {
      setCurrentDate(getCycleDateByDayNumber(currentDate.dayNumber + 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(getTodayCycleDate());
  };

  // Upload Handlers
  const handleUploadSuccess = (newPdf: UploadedPdf) => {
    setUploads(prev => [newPdf, ...prev]);
  };

  const handleDeleteUpload = async (id: string) => {
    const updatedUploads = uploads.filter(u => u.id !== id);
    setUploads(updatedUploads);

    // Call server delete if available
    try {
      await fetch(`/api/uploads/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Error deleting upload on server:', err);
    }

    // Auto-sync deletion to GitHub if enabled
    if (githubConfig.autoSync && githubConfig.token) {
      syncStateToGitHub(githubConfig, {
        entries: customEntries,
        uploads: updatedUploads,
        qrCodes: getSavedQrCodes()
      }).catch(console.error);
    }
  };

  // Save entry text handler
  const handleSaveEntryText = async (key: string, entryData: Partial<SectionEntry>) => {
    const updatedEntries = {
      ...customEntries,
      [key]: {
        ...(customEntries[key] || {}),
        ...entryData
      }
    };
    setCustomEntries(updatedEntries);

    // Call server API
    try {
      await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          entry: updatedEntries[key],
          githubConfig: githubConfig.token ? githubConfig : undefined
        })
      });
    } catch (err) {
      console.error('Failed to persist entry to server:', err);
    }

    // Direct GitHub sync fallback
    if (githubConfig.autoSync && githubConfig.token) {
      try {
        await syncStateToGitHub(githubConfig, {
          entries: updatedEntries,
          uploads,
          qrCodes: getSavedQrCodes()
        });
      } catch (ghErr) {
        console.warn('GitHub autoSync failed:', ghErr);
      }
    }
  };

  // Push all local data to GitHub
  const handleSyncAllToGitHub = async () => {
    if (!githubConfig.token) {
      return { success: false, message: 'Brak tokena GitHub. Skonfiguruj token w zakładce GitHub.' };
    }
    return await syncStateToGitHub(githubConfig, {
      entries: customEntries,
      uploads,
      qrCodes: getSavedQrCodes()
    });
  };

  // Count PDFs per section for badge indicators
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.scrollX !== 0) window.scrollTo({ left: 0, behavior: 'auto' });
      if (document.documentElement.scrollLeft !== 0) document.documentElement.scrollLeft = 0;
      const rootEl = document.getElementById('root');
      if (rootEl && rootEl.scrollLeft !== 0) rootEl.scrollLeft = 0;
    }
  }, [activeSectionId]);

  // Podłącz mostek lektora (Pauza + postęp czytania) do wszystkich osadzonych ramek same-origin
  useEffect(() => {
    clearIframePlaybackIfInactive();
    const mainEl = document.getElementById('main-content');
    if (!mainEl) return;
    const cleanup = attachSameOriginIframeLectorBridges(mainEl, activeSection.name);
    return () => {
      cleanup();
    };
  }, [activeSectionId, activeSection.name]);

  // Zapisuj ostatnio czytaną sekcję i dzień (do szybkiego powrotu "Kontynuuj lekturę" oraz Cloudflare D1)
  useEffect(() => {
    if (activeSectionId !== 'info365' && activeSectionId !== 'ustawienia') {
      recordLastRead(activeSectionId, currentDate.dayNumber, currentDate.dateKey);
      setLastReadSnapshot({
        sectionId: activeSectionId,
        dayNumber: currentDate.dayNumber,
        dateKey: currentDate.dateKey,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [activeSectionId, currentDate.dayNumber, currentDate.dateKey]);

  const showDateNavigator = [
    'wnr365',
    'wnr366',
    'rhz365',
    'nowyRHZ',
    'biblia365',
    'ebook_wnr',
    'ebook_rhz',
    'ebook_nowyrhz',
    'ebook_biblia',
    'bio365',
  ].includes(activeSectionId);

  const pdfCounts: Record<string, number> = {};
  uploads.forEach(u => {
    pdfCounts[u.sectionId] = (pdfCounts[u.sectionId] || 0) + 1;
  });

  const uploadedDateKeys = new Set(uploads.map(u => u.dateKey).filter(Boolean) as string[]);

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-clip bg-[var(--c-bg)] text-[var(--c-text)] flex flex-col font-sans-ui selection:bg-[#d4b996]/40 dark:selection:bg-amber-600/30 transition-colors duration-200">
      {/* 1. Header with date navigation, Theme Toggle & Google Admin status */}
      <NavigationHeader
        currentDate={currentDate}
        onPrevDay={handlePrevDay}
        onNextDay={handleNextDay}
        onToday={handleToday}
        onOpenCalendar={() => setIsCalendarOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        adminUser={adminUser}
        onOpenAdmin={() => setIsAdminOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSetTheme={(next) => setThemeMode(next)}
        githubConnected={Boolean(githubConfig.token)}
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
        onOpenLectorModal={() => setIsLectorModalOpen(true)}
        onOpenSettings={() => setActiveSectionId('ustawienia')}
        userProfile={userProfile}
        onOpenUserProfile={(tab) => openUserProfileModal(tab || 'login')}
        fontScale={fontScale}
        onStepFontScale={handleStepFontScale}
        showDateNavigator={showDateNavigator}
      />

      {/* 2. Horizontal Section Tabs */}
      <SectionNav
        activeSection={activeSectionId}
        onSelectSection={setActiveSectionId}
        pdfCounts={pdfCounts}
        currentLang={currentLang}
        adminUser={adminUser}
        hiddenSectionIds={hiddenSectionIds}
      />

      {/* 3. Main Content: Universal Language Bar + Active Section */}
      <main id="main-content" className="flex-1 w-full min-w-0 pb-28 sm:pb-20">
        <SectionLanguageBar
          currentLang={currentLang}
          onLanguageChange={handleLanguageChange}
          sectionName={activeSection.name}
          isTranslating={isTranslating || isDomTranslating}
        />
        {activeSectionId === 'info365' ? (
          <Info365View
            key="info365"
            onSelectSection={(id) => setActiveSectionId(id)}
            adminUser={adminUser}
            onLogin={(user) => {
              setAdminUser(user);
              try { localStorage.setItem('drogowskazy_admin', JSON.stringify(user)); } catch {}
            }}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenQrModal={() => setIsAdminOpen(true)}
            currentLang={currentLang}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSetTheme={(next) => setThemeMode(next)}
            userProfile={userProfile}
            onOpenUserProfile={openUserProfileModal}
            lastRead={lastReadSnapshot}
            onResumeLastRead={(snap) => {
              setActiveSectionId(snap.sectionId as SectionId);
              if (snap.dayNumber >= 1 && snap.dayNumber <= 366) {
                setCurrentDate(getCycleDateByDayNumber(snap.dayNumber));
              }
            }}
          />
        ) : activeSectionId === 'ustawienia' ? (
          <AppSettingsView
            key="ustawienia"
            theme={theme}
            themeMode={themeMode}
            onChangeThemeMode={setThemeMode}
            currentLang={currentLang}
            onNavigateSection={(secId) => setActiveSectionId(secId as any)}
            onOpenLectorModal={() => setIsLectorModalOpen(true)}
          />
        ) : activeSectionId === 'peligrim365' || activeSectionId === 'widoki_peligrim' || activeSectionId === 'mapa' || activeSectionId === 'via_air' || activeSectionId === 'ww_trinity' || activeSectionId === 'peligrim_nav' ? (
          <Peligrim365View
            key={activeSectionId === 'widoki_peligrim' ? 'widoki_peligrim' : 'peligrim365'}
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
            initialTab={activeSectionId === 'widoki_peligrim' ? 'widoki' : 'peligrim'}
          />
        ) : activeSectionId === 'histada' ? (
          <HistadaView
            key="histada"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'biblia365plan' ? (
          <Biblia365PlanView
            key="biblia365plan"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'langusta_plan' ? (
          <LangustaPlanView
            key="langusta_plan"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
            userProfileId={userProfile.authenticated ? userProfile.profileId : null}
            onOpenProfileModal={openUserProfileModal}
          />
        ) : activeSectionId === 'szlaki_biblijne' ? (
          <SzlakiBiblijneView
            key="szlaki_biblijne"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSetTheme={(next) => setThemeMode(next)}
          />
        ) : activeSectionId === 'polecane_slowo' ? (
          <PolecaneSlowoView
            key="polecane_slowo"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
            onSelectSection={setActiveSectionId}
            onOpenLectorModal={() => setIsLectorModalOpen(true)}
          />
        ) : activeSectionId === 'ksiazki_amazon' ? (
          <KsiazkiAmazonView
            key="ksiazki_amazon"
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'msza' ? (
          <MszaView
            key="msza"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'liturgia' ? (
          <LiturgiaView
            key="liturgia"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'spowiedz' ? (
          <SpowiedzView
            key="spowiedz"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'pompejanka' ? (
          <PompejankaView
            key="pompejanka"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSetTheme={(next) => setThemeMode(next)}
          />
        ) : activeSectionId === 'pieklo_niebo' ? (
          <PiekloNieboView
            key="pieklo_niebo"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'swiatynia' ? (
          <SwiatyniaView
            key="swiatynia"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'portal_embik365' ? (
          <PortalEmbik365View
            key="portal_embik365"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'alexplayer' ? (
          <AlexPlayerView
            key="alexplayer"
            section={activeSection}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'nowyRHZ' ? (
          <NowyRhzView
            key="nowyrhz"
            section={activeSection}
            currentDate={currentDate}
            onSelectDate={setCurrentDate}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'radio' ? (
          <RadioView
            key="radio"
            onOpenLectorSettings={() => setIsLectorModalOpen(true)}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'wideo' ? (
          <VideoStudioView
            key="wideo"
            onBackToHome={() => setActiveSectionId('info365')}
            currentLang={currentLang}
            theme={theme}
          />
        ) : activeSectionId === 'grafika' ? (
          <MediaGallerySectionView
            key="grafika"
            section={activeSection}
            adminUser={adminUser}
            onLogin={(user) => {
              setAdminUser(user);
              try { localStorage.setItem('drogowskazy_admin', JSON.stringify(user)); } catch {}
            }}
            onOpenAdmin={() => setIsAdminOpen(true)}
            onOpenQrModal={() => setIsAdminOpen(true)}
            currentLang={currentLang}
            customEntries={customEntries as Record<string, SectionEntry>}
            onSaveEntryText={handleSaveEntryText}
          />
        ) : activeSection.type === 'flipbook' ? (

          <FlipbookReader
            key={`flipbook-${activeSectionId}`}
            section={activeSection}
            currentDate={currentDate}
            entry={displayedEntry}
            onSelectDate={setCurrentDate}
            onOpenCalendar={() => setIsCalendarOpen(true)}
            onOpenPdf={setViewingPdf}
            sectionPdfs={uploads}
            onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
            onOpenLectorModal={() => setIsLectorModalOpen(true)}
            currentLang={currentLang}
            customEntries={customEntries as Record<string, SectionEntry>}
          />
        ) : (
          <StandardReader
            key={`reader-${activeSectionId}-${currentDate.dateKey}`}
            section={activeSection}
            currentDate={currentDate}
            entry={displayedEntry}
            onSelectDate={setCurrentDate}
            onOpenCalendar={() => setIsCalendarOpen(true)}
            onOpenPdf={setViewingPdf}
            sectionPdfs={uploads}
            onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
            onOpenLectorModal={() => setIsLectorModalOpen(true)}
            currentLang={currentLang}
            theme={theme}
          />
        )}

        {/* Trwały zapis postępów i edytowalne elementy w Cloudflare D1 (widoki_na_raj) dla wszystkich sekcji oprócz langusta_plan (własna baza langusta-db) */}
        {activeSectionId !== 'langusta_plan' && (
          <SectionD1Workspace
            section={activeSection}
            currentDate={currentDate}
            theme={theme}
            isAuthenticated={userProfile.authenticated}
            profileId={userProfile.profileId}
            profileAlias={userProfile.alias}
            onOpenProfileModal={openUserProfileModal}
          />
        )}

        {/* Publiczne komentarze, notatki i lekki feed aktywności (D1 + RODO/GDPiR, bez logowania) */}
        <CommunityNotesFeed
          pageSlug={
            ['wnr365', 'rhz365', 'nowyRHZ', 'biblia365', 'ebook_wnr', 'ebook_rhz', 'ebook_nowyrhz', 'ebook_biblia', 'bio365'].includes(activeSectionId)
              ? `${activeSectionId}/${currentDate.dateKey}`
              : activeSectionId
          }
          pageLabel={
            ['wnr365', 'rhz365', 'nowyRHZ', 'biblia365', 'ebook_wnr', 'ebook_rhz', 'ebook_nowyrhz', 'ebook_biblia', 'bio365'].includes(activeSectionId)
              ? `${activeSection.name} · ${currentDate.displayDate}`
              : activeSection.name
          }
        />
      </main>

      {/* 4. Footer */}
      <footer className="bg-[var(--c-surface)] border-t border-[var(--c-border)] pt-6 pb-[calc(1.5rem+var(--safe-bottom))] px-4 text-center text-xs ui-muted transition-colors">
        <div className="max-w-4xl mx-auto space-y-2">
          <p className="font-heading-cinzel font-semibold text-sm text-[var(--c-text)]">Droga365 · Widoki na Raj</p>
          <nav aria-label="Sekcje" className="flex flex-wrap justify-center gap-x-3 gap-y-1 leading-relaxed">
            {SECTIONS.filter(sec => adminUser || !hiddenSectionIds.includes(sec.id)).map(sec => (
              <button
                key={sec.id}
                onClick={() => { setActiveSectionId(sec.id); window.scrollTo({ top: 0 }); }}
                className="hover:text-[var(--c-accent)] hover:underline underline-offset-2 cursor-pointer"
              >
                {sec.name}
              </button>
            ))}
          </nav>
          <p>
            Roczny cykl czytań od <span className="font-semibold ui-accent">25 grudnia</span> do <span className="font-semibold ui-accent">24 grudnia</span>
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1">
            <a
              href="tel:+48502115374"
              className="font-semibold text-[var(--c-text-soft)] hover:text-[var(--c-accent)] hover:underline underline-offset-2"
            >
              (+48) 502 115 374
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:deejaykey365@gmail.com"
              className="font-semibold text-[var(--c-text-soft)] hover:text-[var(--c-accent)] hover:underline underline-offset-2"
            >
              deejaykey365@gmail.com
            </a>
          </p>
        </div>
      </footer>

      {/* 4.9. Zero-PII Individual User Profile Modal (Cloudflare D1) */}
      <UserProfileModal
        isOpen={isUserProfileModalOpen}
        initialTab={userProfileInitialTab}
        auth={userProfile}
        onClose={() => setIsUserProfileModalOpen(false)}
      />

      {/* 5. Calendar Modal (Select month and day) */}
      <CalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        selectedDate={currentDate}
        onSelectDate={setCurrentDate}
        uploadedDateKeys={uploadedDateKeys}
      />

      {/* 5.5 Public Media & Interactive Simulation Viewer Modal */}
      {isPublicMediaViewerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-7xl h-[94dvh] sm:h-auto sm:max-h-[92dvh] bg-[var(--c-bg)] border border-[var(--c-border)] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            {/* Header bar with close button */}
            <div className="px-4 sm:px-5 py-3 bg-[var(--c-surface)] border-b border-[var(--c-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--c-text)] min-w-0">
                <Sparkles className="w-4 h-4 ui-accent shrink-0" />
                <span className="truncate">Multimedia i symulacje interaktywne</span>
              </div>
              <button
                onClick={() => setIsPublicMediaViewerOpen(false)}
                className="ui-btn ui-btn-icon"
                title="Zamknij podgląd"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body content */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-6">
              <MediaLibraryViewer initialTab={publicMediaTab} initialPackageId={initialRoute.packageId} readOnly={!adminUser} />
            </div>
          </div>
        </div>
      )}

      {/* 6. Admin Panel Modal (Google Login, GitHub sync, PDF uploads & Content Editor) */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        adminUser={adminUser}
        onLogin={user => setAdminUser(user)}
        onLogout={() => {
          setAdminUser(null);
          localStorage.removeItem('drogowskazy_admin');
        }}
        currentDate={currentDate}
        currentSectionId={activeSectionId}
        onSelectDate={setCurrentDate}
        onSelectSection={setActiveSectionId}
        uploads={uploads}
        onUploadSuccess={handleUploadSuccess}
        onDeleteUpload={handleDeleteUpload}
        onOpenPdf={setViewingPdf}
        onSaveEntryText={handleSaveEntryText}
        currentEntry={activeEntry}
        githubConfig={githubConfig}
        onSaveGitHubConfig={handleSaveGitHubConfig}
        onSyncAllToGitHub={handleSyncAllToGitHub}
        allEntriesData={{ entries: customEntries, uploads }}
        initialTab={adminTab}
      />

      {/* 7. PDF Viewer Modal */}
      <PdfViewerModal
        pdf={viewingPdf}
        onClose={() => setViewingPdf(null)}
      />

      {/* 8. Download & POD Publishing Modal (PDF, ePUB, Word DOCX, 16 Languages) */}
      <DownloadPublishModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        entry={displayedEntry}
        meta={activeSection}
        uploadedFiles={uploads}
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
      />

      {/* 9. Audio Lector Settings Modal (Local Web Speech API & Online AI Cloud Voices) */}
      <LectorSettingsModal
        isOpen={isLectorModalOpen}
        onClose={() => setIsLectorModalOpen(false)}
        currentLang={currentLang}
      />

      {/* 10. Global Search Modal (Single Section / All Sections Search) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        currentSectionId={activeSectionId}
        onSelectResult={(secId, date) => {
          setActiveSectionId(secId);
          setCurrentDate(date);
        }}
        customEntries={customEntries as Record<string, SectionEntry>}
        adminUser={adminUser}
        hiddenSectionIds={hiddenSectionIds}
      />

      {/* 11. Floating Audio Player Sticky Control Bar */}
      <FloatingAudioPlayer
        currentDate={currentDate}
        activeSection={activeSection}
        displayedEntry={displayedEntry}
        onNextDay={handleNextDay}
        onPrevDay={handlePrevDay}
        onOpenLectorModal={() => setIsLectorModalOpen(true)}
        currentLang={currentLang}
        onNavigateSection={(secId) => setActiveSectionId(secId as any)}
      />
    </div>
  );
}
