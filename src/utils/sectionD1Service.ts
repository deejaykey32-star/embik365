// Wspólny klient usługi Cloudflare D1 (/api/section-state) dla wszystkich sekcji portalu widokinaraj.pl

export const DEFAULT_PORTAL_D1_CODE = 'WNR365-MAIN';
export const PORTAL_D1_CODE_EVENT = 'wnr365-d1-code-changed';
const PORTAL_D1_CODE_STORAGE_KEY = 'wnr365_portal_d1_code_v1';

export interface SectionProgressEntry {
  isCompleted: boolean;
  label: string;
  updatedAt: string;
}

export interface SectionD1Item {
  id: string;
  sectionId: string;
  dateKey: string;
  title: string;
  content: string;
  isCompleted: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SectionD1SummaryEntry {
  completedCount: number;
  itemsCount: number;
}

export interface SectionD1StateResponse {
  ok: boolean;
  syncCode: string;
  sectionId: string | null;
  progress: Record<string, SectionProgressEntry>;
  items: SectionD1Item[];
  summary: Record<string, SectionD1SummaryEntry>;
}

function normalizeCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (cleaned.length < 4 || cleaned.length > 64) return null;
  return cleaned;
}

export function getActivePortalD1Code(): string {
  try {
    const saved = normalizeCode(localStorage.getItem(PORTAL_D1_CODE_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PORTAL_D1_CODE;
}

export function setActivePortalD1Code(rawCode: string): string | null {
  const cleaned = normalizeCode(rawCode);
  if (!cleaned) return null;
  try {
    if (cleaned === DEFAULT_PORTAL_D1_CODE) {
      localStorage.removeItem(PORTAL_D1_CODE_STORAGE_KEY);
    } else {
      localStorage.setItem(PORTAL_D1_CODE_STORAGE_KEY, cleaned);
    }
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PORTAL_D1_CODE_EVENT, { detail: { code: cleaned } }));
  }
  return cleaned;
}

export function resetPortalD1Code(): string {
  setActivePortalD1Code(DEFAULT_PORTAL_D1_CODE);
  return DEFAULT_PORTAL_D1_CODE;
}

export async function fetchSectionD1State(
  sectionId?: string,
  code?: string
): Promise<SectionD1StateResponse> {
  const syncCode = normalizeCode(code) ?? getActivePortalD1Code();
  const params = new URLSearchParams({ code: syncCode });
  if (sectionId) params.set('section', sectionId);

  const res = await fetch(`/api/section-state?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as SectionD1StateResponse;
}

export async function toggleSectionD1Progress(params: {
  sectionId: string;
  itemKey: string;
  label?: string;
  isCompleted: boolean;
  code?: string;
}): Promise<boolean> {
  const syncCode = normalizeCode(params.code) ?? getActivePortalD1Code();
  const res = await fetch('/api/section-state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'toggle_progress',
      syncCode,
      sectionId: params.sectionId,
      itemKey: params.itemKey,
      label: params.label || '',
      isCompleted: params.isCompleted,
    }),
  });
  return res.ok;
}

export async function batchSectionD1Progress(params: {
  sectionId: string;
  entries: Array<{ itemKey: string; label?: string; isCompleted: boolean }>;
  code?: string;
}): Promise<boolean> {
  if (params.entries.length === 0) return true;
  const syncCode = normalizeCode(params.code) ?? getActivePortalD1Code();
  const res = await fetch('/api/section-state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'batch_progress',
      syncCode,
      sectionId: params.sectionId,
      entries: params.entries,
    }),
  });
  return res.ok;
}

export async function upsertSectionD1Item(params: {
  sectionId: string;
  dateKey?: string;
  id?: string;
  title: string;
  content?: string;
  isCompleted?: boolean;
  sortOrder?: number;
  code?: string;
}): Promise<SectionD1Item | null> {
  const syncCode = normalizeCode(params.code) ?? getActivePortalD1Code();
  const res = await fetch('/api/section-state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'upsert_item',
      syncCode,
      sectionId: params.sectionId,
      dateKey: params.dateKey || '',
      id: params.id,
      title: params.title,
      content: params.content || '',
      isCompleted: Boolean(params.isCompleted),
      sortOrder: params.sortOrder ?? 0,
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { item?: SectionD1Item };
  return data.item ?? null;
}

export async function deleteSectionD1Item(params: {
  id: string;
  code?: string;
}): Promise<boolean> {
  const syncCode = normalizeCode(params.code) ?? getActivePortalD1Code();
  const res = await fetch('/api/section-state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'delete_item',
      syncCode,
      id: params.id,
    }),
  });
  return res.ok;
}
