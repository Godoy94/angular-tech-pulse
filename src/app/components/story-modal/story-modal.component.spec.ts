import { TestBed } from '@angular/core/testing';
import { StoryModalComponent } from './story-modal.component';

describe('StoryModalComponent', () => {
  it('renders loading state when loading is true', () => {
    const fixture = TestBed.createComponent(StoryModalComponent);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Carregando discussão');
  });

  it('renders error state and emits retry when button clicked', () => {
    const fixture = TestBed.createComponent(StoryModalComponent);
    fixture.componentRef.setInput('errorMessage', 'Erro na API');
    let retried = false;
    fixture.componentInstance.retry.subscribe(() => (retried = true));
    fixture.detectChanges();

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.modal-state button');
    btn.click();
    expect(retried).toBe(true);
  });

  it('renders empty comments message and emits closed', () => {
    const fixture = TestBed.createComponent(StoryModalComponent);
    fixture.componentRef.setInput('item', {
      id: 99,
      created_at: '2026-12-25T00:00:00.000Z',
      author: 'gustavo',
      title: 'Ask HN: Angular 22',
      url: null,
      text: '<p>Qual sua experiência?</p>',
      points: 42,
      children: [],
    });
    let closed = false;
    fixture.componentInstance.closed.subscribe(() => (closed = true));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Qual sua experiência?');
    expect(fixture.nativeElement.textContent).toContain('Nenhum comentário publicado');

    const closeBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.close-btn');
    closeBtn.click();
    expect(closed).toBe(true);
  });

  it('closes modal when clicking directly on the backdrop', () => {
    const fixture = TestBed.createComponent(StoryModalComponent);
    let closed = false;
    fixture.componentInstance.closed.subscribe(() => (closed = true));
    fixture.detectChanges();

    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.backdrop');
    backdrop.click();
    expect(closed).toBe(true);
  });

  it('renders external domain link when story has a URL', () => {
    const fixture = TestBed.createComponent(StoryModalComponent);
    fixture.componentRef.setInput('item', {
      id: 100,
      created_at: '2026-12-25T00:00:00.000Z',
      author: 'dev',
      title: 'New Release',
      url: 'https://www.vitest.dev/guide',
      text: null,
      points: 200,
      children: [],
    });
    fixture.detectChanges();

    const link: HTMLAnchorElement | null = fixture.nativeElement.querySelector('.ext-link');
    expect(link?.textContent).toContain('vitest.dev');
  });
});
