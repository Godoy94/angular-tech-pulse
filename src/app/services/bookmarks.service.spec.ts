import { TestBed } from '@angular/core/testing';
import { HnHit } from '../models/hn.models';
import { BOOKMARKS_STORAGE_KEY, BookmarksService } from './bookmarks.service';

function makeHit(id: string, title: string): HnHit {
  return {
    objectID: id,
    title,
    url: 'https://example.com/post',
    author: 'dev94',
    points: 120,
    num_comments: 45,
    created_at: '2026-12-25T01:00:00.000Z',
    created_at_i: 1798160400,
  };
}

describe('BookmarksService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('toggles bookmarks and persists to localStorage', () => {
    const service = TestBed.inject(BookmarksService);
    const hit = makeHit('101', 'Signals in Angular');

    expect(service.toggleFromHit(hit)).toBe(true);
    expect(service.isBookmarked('101')).toBe(true);
    expect(service.count()).toBe(1);
    expect(JSON.parse(localStorage.getItem(BOOKMARKS_STORAGE_KEY) ?? '[]')).toHaveLength(1);

    expect(service.toggleFromHit(hit)).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('removes and clears saved bookmarks', () => {
    const service = TestBed.inject(BookmarksService);
    service.toggleFromHit(makeHit('1', 'A'));
    service.toggleFromHit(makeHit('2', 'B'));
    service.remove('1');
    expect(service.count()).toBe(1);

    service.clear();
    expect(service.count()).toBe(0);
  });

  it('recovers gracefully from malformed localStorage payload', () => {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, '{broken');
    const service = TestBed.inject(BookmarksService);
    expect(service.bookmarks()).toEqual([]);
  });
});
