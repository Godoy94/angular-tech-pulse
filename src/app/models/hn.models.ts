export type FeedCategory = 'front_page' | 'recent' | 'ask_hn' | 'show_hn';
export type SortOption = 'default' | 'points' | 'comments' | 'newest';

export interface FeedTab {
  id: FeedCategory;
  label: string;
}

export const FEED_TABS: readonly FeedTab[] = [
  { id: 'front_page', label: 'Destaques' },
  { id: 'recent', label: 'Recentes' },
  { id: 'ask_hn', label: 'Ask HN' },
  { id: 'show_hn', label: 'Show HN' },
];

export interface HnHit {
  objectID: string;
  title: string | null;
  url: string | null;
  author: string;
  points: number | null;
  num_comments: number | null;
  created_at: string;
  created_at_i: number;
  story_text?: string | null;
}

export interface HnSearchResponse {
  hits: HnHit[];
  nbHits: number;
  page: number;
  nbPages: number;
}

export interface HnItem {
  id: number;
  created_at: string;
  author: string | null;
  title: string | null;
  url: string | null;
  text: string | null;
  points: number | null;
  children: HnItem[];
}

export interface BookmarkedStory {
  id: string;
  title: string;
  url: string | null;
  author: string;
  points: number;
  numComments: number;
  createdAt: string;
  savedAt: string;
}

export function extractDomain(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&#x2F;/gi, '/')
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ');
}

export function extractSafeParagraphs(html: string | null | undefined): string[] {
  if (!html) return [];
  const withBreaks = html
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const stripped = withBreaks.replace(/<[^>]*>/g, '');
  const decoded = decodeHtmlEntities(stripped);

  return decoded
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s+/g, ' ').trim())
    .filter((block) => block.length > 0);
}

export function formatRelativeTimePt(isoDate: string, nowMs = Date.now()): string {
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) return 'recente';
  const diffSec = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSec < 60) return 'agora';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `há ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? 'há 1 dia' : `há ${diffDays} dias`;
}
