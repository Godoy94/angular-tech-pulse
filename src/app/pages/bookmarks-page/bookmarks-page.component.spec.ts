import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookmarksService } from '../../services/bookmarks.service';
import { HN_API_BASE } from '../../services/hn-api.service';
import { BookmarksPageComponent } from './bookmarks-page.component';

describe('BookmarksPageComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [BookmarksPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders empty state when no bookmarks exist', () => {
    const fixture = TestBed.createComponent(BookmarksPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum artigo salvo ainda');
  });

  it('filters saved bookmarks by title or author and clears all', () => {
    const service = TestBed.inject(BookmarksService);
    service.toggleFromHit({
      objectID: '1',
      title: 'Postgres Indexing Guide',
      url: 'https://pg.org',
      author: 'dbadmin',
      points: 200,
      num_comments: 30,
      created_at: '2026-12-25T00:00:00.000Z',
      created_at_i: 1,
    });
    service.toggleFromHit({
      objectID: '2',
      title: 'Rust Async Patterns',
      url: 'https://rust-lang.org',
      author: 'ferris',
      points: 180,
      num_comments: 40,
      created_at: '2026-12-25T00:00:00.000Z',
      created_at_i: 2,
    });

    const fixture = TestBed.createComponent(BookmarksPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.filterTerm.set('Postgres');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredBookmarks()).toHaveLength(1);

    fixture.componentInstance.filterTerm.set('');
    fixture.detectChanges();
    service.clear();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum artigo salvo ainda');
  });

  it('opens discussion modal directly from a saved bookmark', () => {
    const service = TestBed.inject(BookmarksService);
    service.toggleFromHit({
      objectID: '77',
      title: 'Clean Architecture',
      url: 'https://example.com',
      author: 'bob',
      points: 99,
      num_comments: 12,
      created_at: '2026-12-25T00:00:00.000Z',
      created_at_i: 1,
    });

    const fixture = TestBed.createComponent(BookmarksPageComponent);
    fixture.detectChanges();

    const discussionBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('.saved-actions button');
    discussionBtn.click();
    httpMock.expectOne(`${HN_API_BASE}/items/77`).flush({
      id: 77,
      created_at: '2026-12-25T00:00:00.000Z',
      author: 'bob',
      title: 'Clean Architecture',
      url: 'https://example.com',
      text: null,
      points: 99,
      children: [],
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.modalOpen()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Clean Architecture');
  });
});
