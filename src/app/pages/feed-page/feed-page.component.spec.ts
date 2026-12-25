import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { HnHit } from '../../models/hn.models';
import { BookmarksService } from '../../services/bookmarks.service';
import { HN_API_BASE } from '../../services/hn-api.service';
import { FeedPageComponent } from './feed-page.component';

const MOCK_HITS: HnHit[] = [
  {
    objectID: '10',
    title: 'Angular 22 Signals Deep Dive',
    url: 'https://angular.dev/signals',
    author: 'ana',
    points: 320,
    num_comments: 95,
    created_at: '2026-12-25T02:00:00.000Z',
    created_at_i: 1798164000,
  },
  {
    objectID: '20',
    title: 'Show HN: Fast SQLite Explorer',
    url: 'https://sqlite.org',
    author: 'carlos',
    points: 80,
    num_comments: 140,
    created_at: '2026-12-25T03:00:00.000Z',
    created_at_i: 1798167600,
  },
  {
    objectID: '30',
    title: 'Ask HN: Best TypeScript books?',
    url: null,
    author: 'maria',
    points: 35,
    num_comments: 20,
    created_at: '2026-12-24T22:00:00.000Z',
    created_at_i: 1798149600,
  },
];

describe('FeedPageComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [FeedPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    httpMock.verify();
  });

  it('loads front_page stories on init', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();

    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: MOCK_HITS, nbHits: 3, page: 0, nbPages: 1 });
    fixture.detectChanges();

    expect(fixture.componentInstance.stories()).toHaveLength(3);
    expect(fixture.nativeElement.textContent).toContain('Angular 22 Signals Deep Dive');
  });

  it('switches category tabs and fetches new feed', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: MOCK_HITS, nbHits: 3, page: 0, nbPages: 1 });

    fixture.componentInstance.selectCategory('show_hn');
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=show_hn&hitsPerPage=30`)
      .flush({ hits: [MOCK_HITS[1]], nbHits: 1, page: 0, nbPages: 1 });
    fixture.detectChanges();

    expect(fixture.componentInstance.category()).toBe('show_hn');
    expect(fixture.componentInstance.stories()).toHaveLength(1);
  });

  it('sorts by points, comments, and newest and filters by minPoints', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: MOCK_HITS, nbHits: 3, page: 0, nbPages: 1 });

    fixture.componentInstance.minPoints.set(50);
    expect(fixture.componentInstance.filteredStories()).toHaveLength(2);

    fixture.componentInstance.sortBy.set('comments');
    expect(fixture.componentInstance.filteredStories()[0].objectID).toBe('20');

    fixture.componentInstance.sortBy.set('points');
    expect(fixture.componentInstance.filteredStories()[0].objectID).toBe('10');

    fixture.componentInstance.sortBy.set('newest');
    expect(fixture.componentInstance.filteredStories()[0].objectID).toBe('20');
  });

  it('triggers debounced search request after 350ms', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: MOCK_HITS, nbHits: 3, page: 0, nbPages: 1 });

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#hn-search');
    input.value = 'Rust';
    input.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(350);

    httpMock
      .expectOne(`${HN_API_BASE}/search_by_date?tags=story&query=Rust&hitsPerPage=30`)
      .flush({ hits: [MOCK_HITS[0]], nbHits: 1, page: 0, nbPages: 1 });
    fixture.detectChanges();

    expect(fixture.componentInstance.stories()).toHaveLength(1);
  });

  it('shows error banner and retries failed feed request', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush('Error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar as notícias');
    const retryBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.state-card button');
    retryBtn.click();

    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: MOCK_HITS, nbHits: 3, page: 0, nbPages: 1 });
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBeNull();
    expect(fixture.componentInstance.stories()).toHaveLength(3);
  });

  it('opens discussion modal and loads nested comments', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: MOCK_HITS, nbHits: 3, page: 0, nbPages: 1 });
    fixture.detectChanges();

    fixture.componentInstance.openDiscussion(MOCK_HITS[0]);
    httpMock.expectOne(`${HN_API_BASE}/items/10`).flush({
      id: 10,
      created_at: '2026-12-25T02:00:00.000Z',
      author: 'ana',
      title: 'Angular 22 Signals Deep Dive',
      url: 'https://angular.dev/signals',
      text: null,
      points: 320,
      children: [
        {
          id: 1001,
          created_at: '2026-12-25T02:10:00.000Z',
          author: 'joao',
          title: null,
          url: null,
          text: '<p>Excelente artigo!</p>',
          points: null,
          children: [],
        },
      ],
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.modalOpen()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Excelente artigo!');
  });

  it('saves a story to bookmarks from story card', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: [MOCK_HITS[0]], nbHits: 1, page: 0, nbPages: 1 });
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.story-actions button');
    buttons[1].click();
    fixture.detectChanges();

    expect(TestBed.inject(BookmarksService).isBookmarked('10')).toBe(true);
  });

  it('displays empty state when minPoints excludes all stories and resets cleanly', () => {
    const fixture = TestBed.createComponent(FeedPageComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`)
      .flush({ hits: [MOCK_HITS[2]], nbHits: 1, page: 0, nbPages: 1 });

    fixture.componentInstance.minPoints.set(250);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhuma notícia encontrada');
    fixture.componentInstance.resetFilters();
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredStories()).toHaveLength(1);
  });
});
