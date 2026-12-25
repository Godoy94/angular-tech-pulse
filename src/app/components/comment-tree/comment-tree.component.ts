import { Component, computed, input, signal } from '@angular/core';
import { HnItem, extractSafeParagraphs, formatRelativeTimePt } from '../../models/hn.models';

@Component({
  selector: 'app-comment-tree',
  standalone: true,
  imports: [CommentTreeComponent],
  template: `
    <article class="comment-node" [style.margin-left.px]="depth() > 0 ? 16 : 0">
      <header class="comment-head">
        <strong class="comment-author">{{ comment().author || '[removido]' }}</strong>
        <span class="comment-time">{{ relativeTime() }}</span>
        <button
          type="button"
          class="collapse-btn"
          [attr.aria-expanded]="!collapsed()"
          (click)="collapsed.set(!collapsed())"
        >
          {{ collapsed() ? '[+ expandir]' : '[− recolher]' }}
        </button>
      </header>

      @if (!collapsed()) {
        <div class="comment-body">
          @for (paragraph of paragraphs(); track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>

        @if (visibleChildren().length > 0) {
          <div class="comment-children">
            @for (child of visibleChildren(); track child.id) {
              <app-comment-tree [comment]="child" [depth]="depth() + 1" />
            }
          </div>
        }
      }
    </article>
  `,
  styles: `
    .comment-node {
      border-left: 2px solid var(--border);
      padding-left: 0.85rem;
      margin-top: 0.75rem;
    }

    .comment-head {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      flex-wrap: wrap;
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .comment-author {
      color: var(--text);
      font-family: ui-monospace, monospace;
    }

    .collapse-btn {
      border: none;
      background: transparent;
      color: var(--accent);
      cursor: pointer;
      font-size: 0.78rem;
      padding: 0;
      font-weight: 600;
    }

    .comment-body {
      margin-top: 0.35rem;
      font-size: 0.9rem;
      color: var(--text);
    }

    .comment-body p {
      margin: 0 0 0.5rem;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .comment-body p:last-child {
      margin-bottom: 0;
    }
  `,
})
export class CommentTreeComponent {
  readonly comment = input.required<HnItem>();
  readonly depth = input<number>(0);

  readonly collapsed = signal(false);

  readonly paragraphs = computed(() => extractSafeParagraphs(this.comment().text));
  readonly relativeTime = computed(() => formatRelativeTimePt(this.comment().created_at));

  readonly visibleChildren = computed(() => {
    if (this.depth() >= 4) return [];
    return (this.comment().children ?? []).filter(
      (child) => Boolean(child.text) || (child.children?.length ?? 0) > 0,
    );
  });
}
