import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { BookmarksService } from './services/bookmarks.service';

describe('App shell', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    });
  });

  it('renders brand and navigation links', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Pulso Tech');
    expect(fixture.nativeElement.textContent).toContain('Feed');
    expect(fixture.nativeElement.textContent).toContain('Salvos');
  });

  it('displays saved counter pill when bookmarks exist', () => {
    const service = TestBed.inject(BookmarksService);
    service.toggleFromHit({
      objectID: '55',
      title: 'Test',
      url: null,
      author: 'me',
      points: 10,
      num_comments: 2,
      created_at: '2026-12-25T00:00:00.000Z',
      created_at_i: 1,
    });

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.nav-pill')?.textContent?.trim()).toBe('1');
  });
});
