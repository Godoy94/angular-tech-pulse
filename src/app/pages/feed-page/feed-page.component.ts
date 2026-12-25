import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { StoryModalComponent } from '../../components/story-modal/story-modal.component';
import {
  FEED_TABS,
  FeedCategory,
  HnHit,
  HnItem,
  SortOption,
  extractDomain,
  formatRelativeTimePt,
} from '../../models/hn.models';
import { BookmarksService } from '../../services/bookmarks.service';
import { HnApiService } from '../../services/hn-api.service';

@Component({
  selector: 'app-feed-page',
  standalone: true,
  imports: [StoryModalComponent],
  template: `
    <section class="feed-page">
      <div class="toolbar card">
        <div class="toolbar-top">
          <div>
            <h1>Pulso Tech</h1>
            <p class="subtitle">
              Notícias de engenharia, arquitetura e tecnologia em tempo real via Hacker News Algolia API.
            </p>
          </div>

          <div class="tabs" role="tablist" aria-label="Categoria do feed">
            @for (tab of tabs; track tab.id) {
              <button
                type="button"
                role="tab"
                class="tab-btn"
                [class.active]="category() === tab.id"
                [attr.aria-selected]="category() === tab.id"
                (click)="selectCategory(tab.id)"
              >
                {{ tab.label }}
              </button>
            }
          </div>
        </div>

        <div class="filters-row">
          <div class="field search-field">
            <label for="hn-search">Buscar artigos</label>
            <input
              id="hn-search"
              type="search"
              placeholder="Ex.: Angular, TypeScript, Rust, Postgres..."
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
            />
          </div>

          <div class="field">
            <label for="hn-sort">Ordenar por</label>
            <select id="hn-sort" [value]="sortBy()" (change)="onSortChange($event)">
              <option value="default">Padrão da API</option>
              <option value="points">Mais pontos</option>
              <option value="comments">Mais comentários</option>
              <option value="newest">Mais recentes</option>
            </select>
          </div>

          <div class="field">
            <label for="hn-points">Pontuação mínima</label>
            <select id="hn-points" [value]="minPoints()" (change)="onMinPointsChange($event)">
              <option value="0">Qualquer pontuação</option>
              <option value="50">50+ pontos</option>
              <option value="100">100+ pontos</option>
              <option value="250">250+ pontos</option>
            </select>
          </div>
        </div>
      </div>

      @if (errorMessage()) {
        <div class="state-card error card" role="alert">
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn-primary" (click)="loadFeed()">
            Tentar novamente
          </button>
        </div>
      } @else if (loading()) {
        <div class="state-card card" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <p>Carregando notícias de tecnologia...</p>
        </div>
      } @else if (filteredStories().length === 0) {
        <div class="state-card card">
          <h2>Nenhuma notícia encontrada</h2>
          <p>Tente outro termo de busca ou reduza o filtro de pontuação mínima.</p>
          <button type="button" class="btn btn-secondary" (click)="resetFilters()">
            Limpar filtros
          </button>
        </div>
      } @else {
        <ol class="story-list">
          @for (story of filteredStories(); track story.objectID) {
            <li class="story-card card">
              <div class="points-col" aria-label="Pontuação">
                <span class="arrow" aria-hidden="true">▲</span>
                <strong>{{ story.points ?? 0 }}</strong>
              </div>

              <div class="story-main">
                <div class="story-title-row">
                  @if (story.url) {
                    <a
                      [href]="story.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="story-title"
                    >
                      {{ story.title }}
                    </a>
                  } @else {
                    <button
                      type="button"
                      class="story-title title-btn"
                      (click)="openDiscussion(story)"
                    >
                      {{ story.title }}
                    </button>
                  }
                  @if (domain(story.url); as host) {
                    <span class="domain-pill">{{ host }}</span>
                  }
                </div>

                <div class="story-meta">
                  <span>por <strong>{{ story.author }}</strong></span>
                  <span>· {{ relativeTime(story.created_at) }}</span>
                </div>

                <div class="story-actions">
                  <button
                    type="button"
                    class="btn btn-secondary"
                    (click)="openDiscussion(story)"
                  >
                    💬 {{ story.num_comments ?? 0 }} comentários
                  </button>
                  <button
                    type="button"
                    class="btn"
                    [class.btn-accent-soft]="bookmarks.isBookmarked(story.objectID)"
                    [class.btn-secondary]="!bookmarks.isBookmarked(story.objectID)"
                    (click)="bookmarks.toggleFromHit(story)"
                  >
                    {{ bookmarks.isBookmarked(story.objectID) ? '★ Salvo' : '☆ Salvar' }}
                  </button>
                </div>
              </div>
            </li>
          }
        </ol>
      }

      @if (modalOpen()) {
        <app-story-modal
          [item]="activeItem()"
          [fallbackTitle]="activeTitle()"
          [loading]="loadingModal()"
          [errorMessage]="modalError()"
          (closed)="closeModal()"
          (retry)="retryModal()"
        />
      }
    </section>
  `,
  styles: `
    .feed-page {
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
    }

    .toolbar {
      padding: 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .toolbar-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }

    h1 {
      margin: 0;
      font-size: 1.5rem;
      letter-spacing: -0.02em;
    }

    .subtitle {
      margin: 0.2rem 0 0;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    .tabs {
      display: inline-flex;
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.25rem;
      gap: 0.2rem;
      flex-wrap: wrap;
    }

    .tab-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      padding: 0.44rem 0.85rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.86rem;
      cursor: pointer;
    }

    .tab-btn.active {
      background: var(--surface);
      color: var(--accent);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }

    .filters-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 0.85rem;
    }

    @media (max-width: 760px) {
      .filters-row {
        grid-template-columns: 1fr;
      }
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }

    .field label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .field input,
    .field select {
      padding: 0.58rem 0.8rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--text);
      font-size: 0.9rem;
    }

    .story-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .story-card {
      padding: 1rem 1.2rem;
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }

    .points-col {
      min-width: 58px;
      padding: 0.45rem 0.35rem;
      border-radius: var(--radius-sm);
      background: var(--accent-soft);
      color: var(--accent-hover);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: ui-monospace, monospace;
      font-size: 0.86rem;
    }

    .arrow {
      font-size: 0.65rem;
      line-height: 1;
    }

    .story-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .story-title-row {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .story-title {
      color: var(--text);
      font-weight: 700;
      font-size: 1.03rem;
      text-decoration: none;
      line-height: 1.35;
    }

    .story-title:hover {
      color: var(--accent);
    }

    .title-btn {
      border: none;
      background: transparent;
      padding: 0;
      text-align: left;
      cursor: pointer;
    }

    .domain-pill {
      font-family: ui-monospace, monospace;
      font-size: 0.74rem;
      color: var(--text-muted);
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      padding: 0.1rem 0.45rem;
      border-radius: 6px;
    }

    .story-meta {
      font-size: 0.82rem;
      color: var(--text-muted);
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }

    .story-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: 0.15rem;
    }

    .state-card {
      padding: 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-muted);
    }

    .state-card.error {
      border-color: #fecaca;
      color: #991b1b;
    }

    .state-card h2 {
      margin: 0;
      color: var(--text);
    }

    .spinner {
      width: 30px;
      height: 30px;
      border: 3px solid var(--border);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class FeedPageComponent implements OnInit {
  private readonly api = inject(HnApiService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly bookmarks = inject(BookmarksService);

  protected readonly tabs = FEED_TABS;
  private readonly searchInput$ = new Subject<string>();

  readonly category = signal<FeedCategory>('front_page');
  readonly searchQuery = signal('');
  readonly sortBy = signal<SortOption>('default');
  readonly minPoints = signal(0);

  readonly stories = signal<HnHit[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly modalOpen = signal(false);
  readonly activeStoryId = signal<string | null>(null);
  readonly activeTitle = signal('Discussão');
  readonly activeItem = signal<HnItem | null>(null);
  readonly loadingModal = signal(false);
  readonly modalError = signal<string | null>(null);

  readonly filteredStories = computed(() => {
    const min = this.minPoints();
    const sort = this.sortBy();
    const list = this.stories().filter((s) => (s.points ?? 0) >= min);

    if (sort === 'points') {
      return [...list].sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
    }
    if (sort === 'comments') {
      return [...list].sort((a, b) => (b.num_comments ?? 0) - (a.num_comments ?? 0));
    }
    if (sort === 'newest') {
      return [...list].sort((a, b) => b.created_at_i - a.created_at_i);
    }
    return list;
  });

  ngOnInit(): void {
    this.searchInput$
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadFeed());

    this.loadFeed();
  }

  selectCategory(cat: FeedCategory): void {
    if (this.category() === cat) return;
    this.category.set(cat);
    this.loadFeed();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    this.searchInput$.next(value);
  }

  onSortChange(event: Event): void {
    this.sortBy.set((event.target as HTMLSelectElement).value as SortOption);
  }

  onMinPointsChange(event: Event): void {
    this.minPoints.set(Number((event.target as HTMLSelectElement).value));
  }

  resetFilters(): void {
    const hadSearch = this.searchQuery().trim().length > 0;
    this.searchQuery.set('');
    this.sortBy.set('default');
    this.minPoints.set(0);
    if (hadSearch) {
      this.loadFeed();
    }
  }

  loadFeed(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.api.getFeed(this.category(), this.searchQuery()).subscribe({
      next: (hits) => {
        this.stories.set(hits);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Não foi possível carregar as notícias do Hacker News.');
      },
    });
  }

  openDiscussion(story: HnHit): void {
    this.modalOpen.set(true);
    this.activeStoryId.set(story.objectID);
    this.activeTitle.set(story.title ?? 'Discussão');
    this.fetchItem(story.objectID);
  }

  retryModal(): void {
    const id = this.activeStoryId();
    if (id) {
      this.fetchItem(id);
    }
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.activeItem.set(null);
    this.modalError.set(null);
  }

  domain(url: string | null): string | null {
    return extractDomain(url);
  }

  relativeTime(iso: string): string {
    return formatRelativeTimePt(iso);
  }

  private fetchItem(id: string): void {
    this.loadingModal.set(true);
    this.modalError.set(null);
    this.activeItem.set(null);
    this.api.getItem(id).subscribe({
      next: (item) => {
        this.activeItem.set(item);
        this.loadingModal.set(false);
      },
      error: () => {
        this.loadingModal.set(false);
        this.modalError.set('Não foi possível carregar os comentários desta discussão.');
      },
    });
  }
}
