import { Injectable, computed, signal } from '@angular/core';
import { BookmarkedStory, HnHit } from '../models/hn.models';

export const BOOKMARKS_STORAGE_KEY = 'tech-pulse:bookmarks:v1';

@Injectable({ providedIn: 'root' })
export class BookmarksService {
  private readonly bookmarksSignal = signal<BookmarkedStory[]>(this.readFromStorage());

  readonly bookmarks = this.bookmarksSignal.asReadonly();
  readonly count = computed(() => this.bookmarksSignal().length);

  isBookmarked(id: string): boolean {
    return this.bookmarksSignal().some((item) => item.id === id);
  }

  toggleFromHit(hit: HnHit): boolean {
    if (this.isBookmarked(hit.objectID)) {
      this.remove(hit.objectID);
      return false;
    }
    const entry: BookmarkedStory = {
      id: hit.objectID,
      title: hit.title ?? 'Sem título',
      url: hit.url,
      author: hit.author,
      points: hit.points ?? 0,
      numComments: hit.num_comments ?? 0,
      createdAt: hit.created_at,
      savedAt: new Date().toISOString(),
    };
    const updated = [entry, ...this.bookmarksSignal()];
    this.bookmarksSignal.set(updated);
    this.writeToStorage(updated);
    return true;
  }

  remove(id: string): void {
    const updated = this.bookmarksSignal().filter((item) => item.id !== id);
    this.bookmarksSignal.set(updated);
    this.writeToStorage(updated);
  }

  clear(): void {
    this.bookmarksSignal.set([]);
    this.writeToStorage([]);
  }

  private readFromStorage(): BookmarkedStory[] {
    try {
      const raw = globalThis.localStorage?.getItem(BOOKMARKS_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as BookmarkedStory[]) : [];
    } catch {
      return [];
    }
  }

  private writeToStorage(items: BookmarkedStory[]): void {
    try {
      globalThis.localStorage?.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }
}
