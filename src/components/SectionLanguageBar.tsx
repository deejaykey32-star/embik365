import React from 'react';
import { Globe, Loader2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../types';

interface SectionLanguageBarProps {
  currentLang: string;
  onLanguageChange: (lang: string) => void;
  sectionName?: string;
  isTranslating?: boolean;
}

export const SectionLanguageBar: React.FC<SectionLanguageBarProps> = ({
  currentLang,
  onLanguageChange,
  sectionName,
  isTranslating = false
}) => {
  const activeLang = SUPPORTED_LANGUAGES.find(l => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  return (
    <div
      className="w-full bg-[var(--c-surface)]/80 border-b border-[var(--c-border)] px-2 sm:px-4 py-1.5"
      role="region"
      aria-label="Wybór języka sekcji"
      data-no-translate="true"
    >
      <div className="max-w-7xl mx-auto flex items-center gap-2 min-w-0">
        <label className="inline-flex items-center gap-1.5 shrink-0 text-xs font-semibold text-[var(--c-text)] bg-[var(--c-card)] border border-[var(--c-border)] rounded-lg px-2 py-1">
          {isTranslating ? (
            <Loader2 className="w-3.5 h-3.5 ui-accent shrink-0 animate-spin" />
          ) : (
            <Globe className="w-3.5 h-3.5 ui-accent shrink-0" />
          )}
          <span className="sr-only">Język dla sekcji {sectionName || ''}</span>
          <select
            aria-label="Wybierz język (16 języków)"
            value={currentLang}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[var(--c-text)] focus:outline-hidden cursor-pointer max-w-[130px] sm:max-w-[170px]"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[var(--c-card)] text-[var(--c-text)]">
                {lang.flag} {lang.nativeName} ({lang.code.toUpperCase()})
              </option>
            ))}
          </select>
        </label>

        <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 min-w-0">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isActive = lang.code === activeLang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLanguageChange(lang.code)}
                title={`${lang.nativeName} (${lang.name})`}
                aria-pressed={isActive}
                className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--c-accent)] text-[var(--c-accent-contrast)] shadow-xs'
                    : 'bg-[var(--c-card)]/70 text-[var(--c-text-muted)] hover:text-[var(--c-text)] border border-[var(--c-border)]/70'
                }`}
              >
                <span aria-hidden="true">{lang.flag}</span>
                <span>{lang.code.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
