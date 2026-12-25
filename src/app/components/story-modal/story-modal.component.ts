import { Component, computed, input, output } from '@angular/core';
import {
  HnItem,
  extractDomain,
  extractSafeParagraphs,
  formatRelativeTimePt,
} from '../../models/hn.models';
import { CommentTreeComponent } from '../comment-tree/comment-tree.component';

@Component({
  selector: 'app-story-modal',
  standalone: true,
  imports: [CommentTreeComponent],
  template: `
    <div
      class="backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-story-title"
      (click)="onBackdropClick($event)"
      (keydown.escape)="closed.emit()"
      tabindex="-1"
    >
      <div class="modal card">
        <header class="modal-head">
          <div>
            <span class="modal-kicker">Leitor de discussão</span>
            <h2 id="modal-story-title">{{ item()?.title || fallbackTitle() }}</h2>
          </div>
          <button
            type="button"
            class="btn btn-secondary close-btn"
            aria-label="Fechar leitor"
            (click)="closed.emit()"
          >
            ✕ Fechar
          </button>
        </header>

        @if (loading()) {
          <div class="modal-state" role="status" aria-live="polite">
            <div class="spinner" aria-hidden="true"></div>
            <p>Carregando discussão e comentários...</p>
          </div>
        } @else if (errorMessage()) {
          <div class="modal-state error" role="alert">
            <p>{{ errorMessage() }}</p>
            <button type="button" class="btn btn-primary" (click)="retry.emit()">
              Tentar novamente
            </button>
          </div>
        } @else if (item(); as story) {
          <div class="modal-meta">
            <span>▲ {{ story.points ?? 0 }} pontos</span>
            <span>por <strong>{{ story.author || 'anônimo' }}</strong></span>
            <span>{{ relativeTime(story.created_at) }}</span>
            @if (domain(story.url); as host) {
              <a [href]="story.url!" target="_blank" rel="noopener noreferrer" class="ext-link">
                Abrir em {{ host }} ↗
              </a>
            }
          </div>

          @if (storyParagraphs().length > 0) {
            <div class="story-text">
              @for (p of storyParagraphs(); track $index) {
                <p>{{ p }}</p>
              }
            </div>
          }

          <section class="comments-section" aria-label="Comentários">
            <h3>Comentários ({{ topLevelComments().length }})</h3>
            @if (topLevelComments().length === 0) {
              <p class="empty-comments">Nenhum comentário publicado nesta discussão ainda.</p>
            } @else {
              @for (comment of topLevelComments().slice(0, 25); track comment.id) {
                <app-comment-tree [comment]="comment" [depth]="0" />
              }
            }
          </section>
        }
      </div>
    </div>
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(15, 23, 42, 0.62);
      display: grid;
      place-items: center;
      padding: 1rem;
    }

    .modal {
      width: min(860px, 100%);
      max-height: 88vh;
      overflow-y: auto;
      padding: 1.4rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .modal-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      border-bottom: 1px solid var(--border);
      padding-bottom: 0.9rem;
    }

    .modal-kicker {
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
    }

    .modal-head h2 {
      margin: 0.2rem 0 0;
      font-size: 1.25rem;
      line-height: 1.3;
    }

    .modal-meta {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
      font-size: 0.84rem;
      color: var(--text-muted);
      align-items: center;
    }

    .ext-link {
      color: var(--accent);
      font-weight: 600;
      text-decoration: none;
    }

    .ext-link:hover {
      text-decoration: underline;
    }

    .story-text {
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 0.95rem 1.1rem;
      font-size: 0.92rem;
    }

    .story-text p {
      margin: 0 0 0.6rem;
    }

    .story-text p:last-child {
      margin-bottom: 0;
    }

    .comments-section h3 {
      margin: 0 0 0.5rem;
      font-size: 1rem;
    }

    .empty-comments {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin: 0;
    }

    .modal-state {
      padding: 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-muted);
    }

    .modal-state.error {
      color: #991b1b;
    }

    .spinner {
      width: 28px;
      height: 28px;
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
export class StoryModalComponent {
  readonly item = input<HnItem | null>(null);
  readonly fallbackTitle = input<string>('Discussão');
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);

  readonly closed = output<void>();
  readonly retry = output<void>();

  readonly storyParagraphs = computed(() => extractSafeParagraphs(this.item()?.text));

  readonly topLevelComments = computed(() =>
    (this.item()?.children ?? []).filter(
      (child) => Boolean(child.text) || (child.children?.length ?? 0) > 0,
    ),
  );

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }

  domain(url: string | null): string | null {
    return extractDomain(url);
  }

  relativeTime(iso: string): string {
    return formatRelativeTimePt(iso);
  }
}
