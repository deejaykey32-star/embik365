import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  LogIn,
  Sparkles,
  Sun,
  Moon,
  GitBranch,
  Download,
  Link as LinkIcon,
  Check,
  Search,
  Smartphone,
  Headphones,
  MoreVertical,
  X,
  Phone,
  Mail,
  UserCheck,
  UserPlus,
  Type
} from 'lucide-react';
import { CycleDate, AdminUser, AppTheme, SUPPORTED_LANGUAGES } from '../types';
import { copyCurrentPageUrl } from '../utils/slugRouter';
import type { GlobalFontScale } from '../utils/userPreferencesService';

interface Props {
  onLanguageChange?: (lang: string) => void;
  currentDate: CycleDate;
  onPrevDay: () => void;
  onNextDay: () => void;
  onToday: () => void;
  onOpenCalendar: () => void;
  onOpenSearch?: () => void;
  adminUser: AdminUser | null;
  onOpenAdmin: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  onSetTheme?: (next: AppTheme) => void;
  githubConnected?: boolean;
  currentLang: string;
  onOpenDownloadModal: () => void;
  onOpenLectorModal?: () => void;
  onCopyLink?: () => void;
  onOpenSettings?: () => void;
  userProfile?: { authenticated: boolean; profileId: string | null; alias: string };
  onOpenUserProfile?: (tab?: 'login' | 'register') => void;
  fontScale?: GlobalFontScale;
  onStepFontScale?: (direction: 'up' | 'down') => void;
  showDateNavigator?: boolean;
}

export const NavigationHeader: React.FC<Props> = ({
  currentDate,
  onPrevDay,
  onNextDay,
  onToday,
  onOpenCalendar,
  onOpenSearch,
  adminUser,
  onOpenAdmin,
  theme,
  onToggleTheme,
  onSetTheme: _onSetTheme,
  githubConnected = false,
  currentLang,
  onLanguageChange,
  onOpenDownloadModal,
  onOpenLectorModal,
  onCopyLink,
  onOpenSettings,
  userProfile,
  onOpenUserProfile,
  fontScale = 100,
  onStepFontScale,
  showDateNavigator = true
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalledPwa(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalledPwa(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setIsMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isMenuOpen]);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) {
      onOpenSettings?.();
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setIsInstalledPwa(true);
    setDeferredPrompt(null);
  };

  const handleCopy = async () => {
    if (onCopyLink) {
      onCopyLink();
    } else {
      await copyCurrentPageUrl();
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const runAndClose = (fn?: () => void) => () => {
    setIsMenuOpen(false);
    fn?.();
  };

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  const menuItemClass =
    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-left text-[var(--c-text-soft)] hover:bg-[var(--c-accent-soft)] cursor-pointer';

  return (
    <header className="sticky top-0 z-40 bg-[var(--c-header)] backdrop-blur-md border-b border-[var(--c-border)] pt-safe transition-colors duration-300">
      {/* Pasek narzędziowy: na smartfonie pojedynczy zwarty wiersz (A-/A+, motyw, profil/logowanie); na desktopie także kontakt */}
      <div className="border-b border-[var(--c-border)]/70 bg-[var(--c-surface)]/90">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 text-xs">
          {/* Kontakt (widoczny od sm+ w nagłówku; na telefonach dostępny w menu i stopce, by nie zaśmiecać ekranu) */}
          <div className="hidden md:flex items-center gap-x-3 text-xs min-w-0">
            <a
              href="tel:+48502115374"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--c-text-soft)] hover:text-[var(--c-accent)] transition-colors whitespace-nowrap"
              title="Zadzwoń: (+48) 502 115 374"
            >
              <Phone className="w-3 h-3 text-[var(--c-accent)] shrink-0" />
              <span>(+48) 502 115 374</span>
            </a>
            <span aria-hidden="true" className="text-[var(--c-border-strong)]">·</span>
            <a
              href="mailto:deejaykey365@gmail.com"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--c-text-soft)] hover:text-[var(--c-accent)] transition-colors truncate"
              title="Napisz e-mail: deejaykey365@gmail.com"
            >
              <Mail className="w-3 h-3 text-[var(--c-accent)] shrink-0" />
              <span className="truncate">deejaykey365@gmail.com</span>
            </a>
          </div>

          {/* Kontrolki dostępności i profilu — dopasowane do ekranu smartfona */}
          <div className="flex items-center justify-between md:justify-end gap-1.5 sm:gap-2 w-full md:w-auto min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Powiększanie czcionki całej strony (A- / A+) */}
              {onStepFontScale && (
                <div
                  className="inline-flex items-center rounded-full border border-[var(--c-border-strong)] bg-[var(--c-card)] p-0.5 text-[11px] font-bold shadow-xs"
                  role="group"
                  aria-label="Powiększenie czcionki"
                >
                  <button
                    type="button"
                    id="btn-font-scale-down"
                    onClick={() => onStepFontScale('down')}
                    disabled={fontScale <= 100}
                    className="px-2 py-1 rounded-full text-[var(--c-text-soft)] hover:text-[var(--c-text)] hover:bg-[var(--c-accent-soft)] disabled:opacity-35 cursor-pointer transition-colors"
                    title="Zmniejsz czcionkę"
                    aria-label="Zmniejsz czcionkę"
                  >
                    A-
                  </button>
                  <span
                    className="hidden xs:inline px-1 text-[10px] font-mono tabular-nums text-[var(--c-text-muted)]"
                    title={`Bieżące powiększenie czcionki: ${fontScale}%`}
                  >
                    {fontScale}%
                  </span>
                  <button
                    type="button"
                    id="btn-font-scale-up"
                    onClick={() => onStepFontScale('up')}
                    disabled={fontScale >= 140}
                    className="px-2 py-1 rounded-full text-[var(--c-accent)] hover:bg-[var(--c-accent-soft)] disabled:opacity-35 cursor-pointer transition-colors"
                    title="Powiększ czcionkę"
                    aria-label="Powiększ czcionkę"
                  >
                    A+
                  </button>
                </div>
              )}

              {/* Jednolity przełącznik motywu Light / Dark */}
              <button
                type="button"
                onClick={onToggleTheme}
                id="btn-theme-toggle"
                className="inline-flex items-center rounded-full border border-[var(--c-border-strong)] bg-[var(--c-card)] p-0.5 text-[11px] sm:text-xs font-semibold shadow-xs cursor-pointer hover:border-[var(--c-accent)] transition-colors"
                title={theme === 'dark' ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
                aria-label={theme === 'dark' ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw'}
                aria-pressed={theme === 'dark'}
              >
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full transition-colors ${
                    theme !== 'dark'
                      ? 'bg-[var(--c-accent)] text-[var(--c-accent-contrast)] font-bold shadow-xs'
                      : 'text-[var(--c-text-muted)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Jasny</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full transition-colors ${
                    theme === 'dark'
                      ? 'bg-[var(--c-accent)] text-[var(--c-accent-contrast)] font-bold shadow-xs'
                      : 'text-[var(--c-text-muted)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Ciemny</span>
                </span>
              </button>
            </div>

            {/* Profil RODO (Zero-PII) — Zaloguj / Rejestracja */}
            {onOpenUserProfile && (
              userProfile?.authenticated ? (
                <button
                  type="button"
                  onClick={() => onOpenUserProfile('login')}
                  id="btn-user-profile"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-500/50 bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-800 dark:text-emerald-200 text-[11px] sm:text-xs font-bold shadow-xs cursor-pointer transition-colors min-w-0"
                  title={`Twój profil prywatny (${userProfile.profileId})`}
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="max-w-[110px] sm:max-w-[140px] truncate">{userProfile.alias || 'Mój profil'}</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile('login')}
                    id="btn-user-login"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--c-border-strong)] bg-[var(--c-card)] hover:border-[var(--c-accent)] text-[var(--c-text)] text-[11px] sm:text-xs font-semibold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                    title="Zaloguj się do swojego profilu (RODO Zero-PII)"
                  >
                    <LogIn className="w-3.5 h-3.5 ui-accent shrink-0" />
                    <span>Zaloguj</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile('register')}
                    id="btn-user-profile"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--c-accent)] text-[var(--c-accent-contrast)] hover:opacity-90 text-[11px] sm:text-xs font-bold shadow-xs cursor-pointer transition-opacity whitespace-nowrap"
                    title="Utwórz anonimowy profil użytkownika (zapis w Cloudflare D1)"
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0" />
                    <span>Rejestracja</span>
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Główny pasek: Logo + kluczowe akcje bez natłoku przycisków */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-2 gap-y-2 py-2">
          {/* Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="order-1 flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0 text-left cursor-pointer"
            aria-label="Droga365 – początek strony"
          >
            <span className="w-9 h-9 rounded-xl bg-linear-to-br from-[#8a5327] to-[#452714] dark:from-amber-500 dark:to-amber-700 text-white flex items-center justify-center shadow-sm shrink-0">
              <Sparkles className="w-4 h-4 text-[#f6d8ae] dark:text-amber-50" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="font-heading-cinzel font-bold text-base sm:text-lg text-[var(--c-text)] tracking-wide leading-none">
                  Droga365
                </span>
                {githubConnected && (
                  <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800" title="Zsynchronizowano z GitHub & Cloudflare Pages">
                    <GitBranch className="w-3 h-3" />
                    <span>Sync</span>
                  </span>
                )}
              </span>
              <span className="hidden sm:block text-[11px] ui-muted leading-tight mt-0.5">
                Widoki na Raj · RHZ · Biblia365
              </span>
            </span>
          </button>

          {/* Akcje: maksymalnie uporządkowane i czytelne */}
          <div className="order-2 xl:order-3 flex items-center justify-end gap-1.5">
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                id="btn-header-search"
                className="ui-btn ui-btn-icon lg:w-auto lg:px-3"
                title="Szukaj we wszystkich sekcjach (Ctrl+K)"
                aria-label="Szukaj"
              >
                <Search className="w-4 h-4 ui-accent" />
                <span className="hidden lg:inline">Szukaj</span>
              </button>
            )}

            {onOpenLectorModal && (
              <button
                type="button"
                onClick={onOpenLectorModal}
                id="btn-lector-settings"
                className="ui-btn ui-btn-icon hidden sm:inline-flex lg:w-auto lg:px-3"
                title="Ustawienia głosu lektora AI"
                aria-label="Lektor"
              >
                <Headphones className="w-4 h-4 ui-accent" />
                <span className="hidden lg:inline">Lektor</span>
              </button>
            )}

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                id="btn-header-app-settings"
                className="ui-btn hidden lg:inline-flex"
                title="Ustawienia aplikacji, czcionka i instalacja (Android, iOS, PWA)"
              >
                <Smartphone className="w-4 h-4 ui-accent" />
                <span>Aplikacja</span>
              </button>
            )}

            {onLanguageChange && (
              <label className="ui-btn px-2 gap-1 hidden sm:inline-flex" title="Język aplikacji (16 języków)" data-no-translate="true">
                <span className="sr-only">Wybierz język</span>
                <span aria-hidden="true">{currentLangObj.flag}</span>
                <select
                  id="select-app-language"
                  value={currentLang}
                  onChange={e => onLanguageChange(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-[var(--c-text)] focus:outline-hidden cursor-pointer max-w-[5.5rem]"
                >
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code} className="bg-[var(--c-card)] text-[var(--c-text)]">
                      {lang.flag} {lang.code.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {adminUser && (
              <button
                type="button"
                onClick={onOpenAdmin}
                id="btn-admin-profile"
                className="ui-btn hidden sm:inline-flex bg-[#2e261f] dark:bg-[#1a2230] text-white border-[#524436] dark:border-[#334259]"
                title="Panel administratora"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Admin</span>
              </button>
            )}

            {/* Zunifikowane menu "Więcej" (dostępne na wszystkich ekranach — zbiera opcje drugorzędne bez chaosu) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsMenuOpen(o => !o)}
                className="ui-btn ui-btn-icon"
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                aria-label="Więcej opcji"
                id="btn-header-more"
                title="Więcej opcji (język, czcionka, aplikacja, link)"
              >
                {isMenuOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
              </button>
              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-[min(18.5rem,calc(100vw-1.5rem))] ui-card p-2 shadow-2xl z-50 animate-fade-in"
                >
                  {onStepFontScale && (
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--c-surface)] mb-1">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--c-text)]">
                        <Type className="w-4 h-4 ui-accent" />
                        <span>Czcionka ({fontScale}%)</span>
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onStepFontScale('down')}
                          disabled={fontScale <= 100}
                          className="px-2 py-1 rounded-lg border border-[var(--c-border)] bg-[var(--c-card)] text-xs font-bold disabled:opacity-35 cursor-pointer"
                        >
                          A-
                        </button>
                        <button
                          type="button"
                          onClick={() => onStepFontScale('up')}
                          disabled={fontScale >= 140}
                          className="px-2 py-1 rounded-lg border border-[var(--c-border)] bg-[var(--c-card)] text-xs font-bold text-[var(--c-accent)] disabled:opacity-35 cursor-pointer"
                        >
                          A+
                        </button>
                      </div>
                    </div>
                  )}

                  {onOpenSettings && (
                    <button role="menuitem" className={menuItemClass} onClick={runAndClose(onOpenSettings)}>
                      <Smartphone className="w-4 h-4 ui-accent" />
                      <span>Aplikacja i ustawienia</span>
                    </button>
                  )}
                  {onOpenLectorModal && (
                    <button role="menuitem" className={menuItemClass} onClick={runAndClose(onOpenLectorModal)}>
                      <Headphones className="w-4 h-4 ui-accent" />
                      <span>Lektor – wybór głosu</span>
                    </button>
                  )}
                  <button role="menuitem" className={menuItemClass} onClick={runAndClose(handleCopy)}>
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <LinkIcon className="w-4 h-4 ui-accent" />}
                    <span>{copiedLink ? 'Skopiowano link!' : 'Kopiuj link do tej strony'}</span>
                  </button>
                  {!isInstalledPwa && (
                    <button role="menuitem" className={menuItemClass} onClick={runAndClose(handleInstallPwa)}>
                      <Download className="w-4 h-4 ui-accent" />
                      <span>Zainstaluj aplikację (PWA)</span>
                    </button>
                  )}
                  {adminUser && (
                    <button role="menuitem" className={menuItemClass} onClick={runAndClose(onOpenDownloadModal)}>
                      <Download className="w-4 h-4 ui-accent" />
                      <span>Pobierz e-book (POD)</span>
                    </button>
                  )}
                  <button role="menuitem" className={menuItemClass} onClick={runAndClose(onOpenAdmin)}>
                    <ShieldCheck className={`w-4 h-4 ${adminUser ? 'text-emerald-500' : 'ui-accent'}`} />
                    <span>Panel administratora</span>
                  </button>

                  {onLanguageChange && (
                    <div className="sm:hidden border-t border-[var(--c-border)] mt-1 pt-2 px-3 pb-1">
                      <label htmlFor="select-app-language-menu" className="block text-[11px] font-semibold ui-muted mb-1">
                        Język (16 języków)
                      </label>
                      <select
                        id="select-app-language-menu"
                        value={currentLang}
                        onChange={e => { onLanguageChange(e.target.value); setIsMenuOpen(false); }}
                        className="ui-input text-sm"
                      >
                        {SUPPORTED_LANGUAGES.map(lang => (
                          <option key={lang.code} value={lang.code}>
                            {lang.flag} {lang.nativeName} ({lang.code.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="md:hidden border-t border-[var(--c-border)] mt-1 pt-2 px-3 pb-1 space-y-1 text-xs">
                    <a href="tel:+48502115374" className="flex items-center gap-2 text-[var(--c-text-soft)] hover:text-[var(--c-accent)]">
                      <Phone className="w-3.5 h-3.5 ui-accent" />
                      <span>(+48) 502 115 374</span>
                    </a>
                    <a href="mailto:deejaykey365@gmail.com" className="flex items-center gap-2 text-[var(--c-text-soft)] hover:text-[var(--c-accent)]">
                      <Mail className="w-3.5 h-3.5 ui-accent" />
                      <span>deejaykey365@gmail.com</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Nawigator dnia 365 — wyświetlany wyłącznie w sekcjach z cyklem dziennym */}
          {showDateNavigator && (
            <div className="order-3 xl:order-2 w-full xl:w-auto flex items-center gap-1 sm:gap-1.5 bg-[var(--c-surface)] p-1 rounded-2xl border border-[var(--c-border)]">
              <button
                type="button"
                onClick={onPrevDay}
                id="btn-prev-day"
                title="Poprzedni dzień"
                aria-label="Poprzedni dzień"
                className="ui-btn ui-btn-ghost ui-btn-icon"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onOpenCalendar}
                id="btn-open-calendar"
                className="flex-1 xl:flex-initial xl:min-w-[12rem] flex items-center justify-center gap-2 px-2.5 min-h-10 rounded-xl bg-[var(--c-card)] hover:border-[var(--c-accent)] border border-[var(--c-border)] text-[var(--c-text)] transition-colors cursor-pointer min-w-0"
                title="Otwórz kalendarz"
              >
                <Calendar className="w-4 h-4 ui-accent shrink-0" />
                <span className="text-center min-w-0">
                  <span className="block text-sm font-bold leading-tight font-serif-book truncate">
                    {currentDate.displayDate}
                  </span>
                  <span className="block text-[11px] ui-muted font-medium leading-tight truncate">
                    Dzień {currentDate.dayNumber} z 365
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={onNextDay}
                id="btn-next-day"
                title="Następny dzień"
                aria-label="Następny dzień"
                className="ui-btn ui-btn-ghost ui-btn-icon"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onToday}
                id="btn-today"
                title="Przejdź do dzisiejszego dnia"
                className="ui-btn ui-btn-ghost ui-btn-icon xs:w-auto xs:px-2.5"
                aria-label="Dziś"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden xs:inline text-xs">Dziś</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                id="btn-copy-direct-link"
                className={`ui-btn ui-btn-icon hidden sm:inline-flex xs:w-auto xs:px-2.5 ${copiedLink ? '!bg-emerald-600 !text-white !border-emerald-700' : 'ui-btn-ghost'}`}
                title="Kopiuj bezpośredni link do tej sekcji i dnia"
                aria-label="Kopiuj link"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4 ui-accent" />}
                <span className="hidden sm:inline text-xs">{copiedLink ? 'Skopiowano' : 'Link'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
