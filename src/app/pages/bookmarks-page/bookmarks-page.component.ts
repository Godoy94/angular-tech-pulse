import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoryModalComponent } from '../../components/story-modal/story-modal.component';
import {
  BookmarkedStory,
  HnItem,
  extractDomain,
  formatRelativeTimePt,
} from '../../models/hn.models';
import { BookmarksService } from '../../services/bookmarks.service';
import { HnApiService } from '../../services/hn-api.service';

@Component({
  selector: 'app-bookmarks-page',
  standalone: true,
  imports: [RouterLink, StoryModalComponent],
  template: `
    <section class="bookmarks-page">
      <header class="page-head card">
        <div>
          <h1>Artigos salvos</h1>
          <p class="subtitle">
            Sua lista de leitura salva localmente no navegador para consultar quando quiser.
          </p>
        </div>
        @if (bookmarks.count() > 0) {
          <button type="button" class="btn btn-danger-ghost" (click)="bookmarks.clear()">
            Limpar salvos
          </button>
        }
      </header>

      @if (bookmarks.count() > 0) {
        <div class="search-bar card">
          <label class="sr-only" for="bookmark-filter">Filtrar salvos</label>
          <input
            id="bookmark-filter"
            type="search"
            placeholder="Filtrar artigos salvos por título ou autor..."
            [value]="filterTerm()"
            (input)="onFilter($event)"
          />
        </div>
      }

      @if (bookmarks.count() === 0) {
        <div class="empty-state card">
          <h2>Nenhum artigo salvo ainda</h2>
          <p>Clique em <strong>☆ Salvar</strong> em qualquer notícia do feed para guardá-la aqui.</p>
          <a class="btn btn-primary" routerLink="/">Explorar feed</a>
        </div>
      } @else if (filteredBookmarks().length === 0) {
        <div class="empty-state card">
          <h2>Nenhum artigo corresponde ao filtro</h2>
          <p>Tente outro termo de busca.</p>
        </div>
      } @else {
        <ul class="saved-list">
          @for (item of filteredBookmarks(); track item.id) {
            <li class="saved-card card">
              <div class="saved-info">
                <h2>
                  @if (item.url) {
                    <a [href]="item.url" target="_blank" rel="noopener noreferrer">{{ item.title }}</a>
                  } @else {
                    <span>{{ item.title }}</span>
                  }
                </h2>
                <p class="meta">
                  ▲ {{ item.points }} pontos · por <strong>{{ item.author }}</strong> ·
                  {{ relativeTime(item.createdAt) }}
                  @if (domain(item.url); as host) {
                    · {{ host }}
                  }
                </p>
              </div>

              <div class="saved-actions">
                <button type="button" class="btn btn-secondary" (click)="openDiscussion(item)">
                  💬 Discussão ({{ item.numComments }})
                </button>
                <button
                  type="button"
                  class="btn btn-danger-ghost"
                  (click)="bookmarks.remove(item.id)"
                >
                  Remover
                </button>
              </div>
            </li>
          }
        </ul>
      }

      @if (modalOpen()) {
        <app-story-modal
          [item]="activeItem()"
          [fallbackTitle]="activeTitle()"
          [loading]="loadingModal()"
          [errorMessage]="modalError()"
          (closed)="modalOpen.set(false)"
          (retry)="retryModal()"
        />
      }
    </section>
  `,
  styles: `
    .bookmarks-page {
      display: flex;
      flex-direction: column;
      gap: 1.15rem;
    }

    .page-head {
      padding: 1.35rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .page-head h1 {
      margin: 0;
      font-size: 1.45rem;
    }

    .subtitle {
      margin: 0.25rem 0 0;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    .search-bar {
      padding: 0.9rem;
    }

    .search-bar input {
      width: 100%;
      padding: 0.6rem 0.85rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
    }

    .empty-state {
      padding: 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.65rem;
    }

    .empty-state h2 {
      margin: 0;
    }

    .empty-state p {
      margin: 0;
      color: var(--text-muted);
    }

    .saved-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .saved-card {
      padding: 1.1rem 1.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .saved-info h2 {
      margin: 0;
      font-size: 1.03rem;
    }

    .saved-info h2 a {
      color: var(--text);
      text-decoration: none;
    }

    .saved-info h2 a:hover {
      color: var(--accent);
    }

    .meta {
      margin: 0.25rem 0 0;
      font-size: 0.83rem;
      color: var(--text-muted);
    }

    .saved-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
  `,
})
export class BookmarksPageComponent {
  protected readonly bookmarks = inject(BookmarksService);
  private readonly api = inject(HnApiService);

  readonly filterTerm = signal('');
  readonly modalOpen = signal(false);
  readonly activeId = signal<string | null>(null);
  readonly activeTitle = signal('Discussão');
  readonly activeItem = signal<HnItem | null>(null);
  readonly loadingModal = signal(false);
  readonly modalError = signal<string | null>(null);

  readonly filteredBookmarks = computed(() => {
    const term = this.filterTerm().trim().toLowerCase();
    if (!term) return this.bookmarks.bookmarks();
    return this.bookmarks.bookmarks().filter((item) => {
      const text = `${item.title} ${item.author}`.toLowerCase();
      return text.includes(term);
    });
  });

  onFilter(event: Event): void {
    this.filterTerm.set((event.target as HTMLInputElement).value);
  }

  openDiscussion(story: BookmarkedStory): void {
    this.modalOpen.set(true);
    this.activeId.set(story.id);
    this.activeTitle.set(story.title);
    this.fetchItem(story.id);
  }

  retryModal(): void {
    const id = this.activeId();
    if (id) this.fetchItem(id);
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
