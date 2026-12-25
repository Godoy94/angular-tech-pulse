import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HN_API_BASE, HnApiService } from './hn-api.service';

describe('HnApiService', () => {
  let service: HnApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(HnApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches front_page feed and filters out hits without title', () => {
    let result: unknown;
    service.getFeed('front_page').subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${HN_API_BASE}/search?tags=front_page&hitsPerPage=30`);
    expect(req.request.method).toBe('GET');
    req.flush({
      hits: [
        { objectID: '1', title: 'Angular 22', url: null, author: 'a', points: 100, num_comments: 20, created_at: '', created_at_i: 1 },
        { objectID: '2', title: null, url: null, author: 'b', points: 10, num_comments: 0, created_at: '', created_at_i: 2 },
      ],
      nbHits: 2,
      page: 0,
      nbPages: 1,
    });

    expect(result).toHaveLength(1);
  });

  it('fetches recent stories via search_by_date', () => {
    service.getFeed('recent').subscribe();
    const req = httpMock.expectOne(`${HN_API_BASE}/search_by_date?tags=story&hitsPerPage=30`);
    req.flush({ hits: [], nbHits: 0, page: 0, nbPages: 0 });
  });

  it('searches stories with query parameter using search_by_date', () => {
    service.getFeed('front_page', 'TypeScript').subscribe();
    const req = httpMock.expectOne(
      `${HN_API_BASE}/search_by_date?tags=story&query=TypeScript&hitsPerPage=30`,
    );
    req.flush({ hits: [], nbHits: 0, page: 0, nbPages: 0 });
  });

  it('preserves ask_hn tag during search', () => {
    service.getFeed('ask_hn', 'career').subscribe();
    const req = httpMock.expectOne(
      `${HN_API_BASE}/search_by_date?tags=ask_hn&query=career&hitsPerPage=30`,
    );
    req.flush({ hits: [], nbHits: 0, page: 0, nbPages: 0 });
  });

  it('fetches item details and nested comments by id', () => {
    let result: unknown;
    service.getItem('42000').subscribe((data) => (result = data));
    const req = httpMock.expectOne(`${HN_API_BASE}/items/42000`);
    req.flush({ id: 42000, title: 'Show HN', children: [] });
    expect(result).toEqual({ id: 42000, title: 'Show HN', children: [] });
  });
});
