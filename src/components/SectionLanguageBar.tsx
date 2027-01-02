import React from 'react';
import { Globe, Loader2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../types';

interface SectionLanguageBarProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  sectionName?: string;
  isTranslating?: boolean;
}

/**
 * Kompaktowy pasek kontekstu tłumaczenia — widoczny wyłącznie wtedy, gdy aktywny jest język inny niż polski
 * lub trwa tłumaczenie, aby nie duplikować wyboru języka z nagłówka i nie zaśmiecać ekranu smartfona.
 */
export const SectionLanguageBar: React.FC<SectionLanguageBarProps> = ({
  currentLang,
  onLanguageChange,
  sectionName,
  isTranslating = false
}) => {
  if (currentLang === 'pl' && !isTranslating) {
    return null;
  }

  const activeLang = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  return (
    <div
      className="w-full bg-[var(--c-surface)]/85 border-b border-[var(--c-border)] px-3 sm:px-6 py-1.5"
      role="region"
      aria-label="Status tłumaczenia sekcji"
      data-no-translate="true"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          {isTranslating ? (
            <Loader2 className="w-3.5 h-3.5 ui-accent shrink-0 animate-spin" />
          ) : (
            <Globe className="w-3.5 h-3.5 ui-accent shrink-0" />
          )}
          <span className="font-semibold text-[var(--c-text)] truncate">
            {activeLang.flag} {activeLang.nativeName}
            {isTranslating ? ' — tłumaczenie…' : sectionName ? ` · ${sectionName}` : ''}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onLanguageChange('pl')}
          className="shrink-0 px-2.5 py-1 rounded-lg border border-[var(--c-border)] bg-[var(--c-card)] hover:border-[var(--c-accent)] text-[11px] font-semibold text-[var(--c-text)] cursor-pointer transition-colors"
        >
          🇵🇱 Wróć do PL
        </button>
      </div>
    </div>
  );
};
