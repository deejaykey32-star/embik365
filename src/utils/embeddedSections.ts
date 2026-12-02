/**
 * Same-origin copies of section apps (public/embedded), shipped inside the PWA,
 * APK, AAB and IPA so every section opens without a network connection.
 */
export function embeddedSectionSrc(folder: string, lang?: string, theme?: string): string {
  const params = new URLSearchParams();
  if (lang) params.set('lang', lang);
  if (theme) params.set('theme', theme);
  const query = params.toString();
  return `/embedded/${folder}/index.html${query ? `?${query}` : ''}`;
}
