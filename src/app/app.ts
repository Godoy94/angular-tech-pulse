import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BookmarksService } from './services/bookmarks.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" routerLink="/">
            <span class="brand-mark" aria-hidden="true">HN</span>
            <span>Pulso Tech</span>
          </a>

          <nav class="nav" aria-label="Navegação principal">
            <a
              routerLink="/"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="nav-link"
            >
              Feed
            </a>
            <a routerLink="/salvos" routerLinkActive="active" class="nav-link">
              Salvos
              @if (bookmarks.count() > 0) {
                <span class="nav-pill">{{ bookmarks.count() }}</span>
              }
            </a>
          </nav>
        </div>
      </header>

      <main class="main-content">
        <router-outlet />
      </main>

      <footer class="footer">
        <p>
          Dados públicos fornecidos pela
          <a href="https://hn.algolia.com/api" target="_blank" rel="noopener noreferrer">
            Hacker News Algolia API
          </a>
          · Construído em Angular 22.
        </p>
      </footer>
    </div>
  `,
  styles: `
    .shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      background: #0f172a;
      color: #ffffff;
      border-bottom: 1px solid #1e293b;
      position: sticky;
      top: 0;
      z-index: 40;
    }

    .topbar-inner {
      max-width: 1040px;
      margin: 0 auto;
      padding: 0.85rem 1.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      color: #ffffff;
      text-decoration: none;
      font-weight: 700;
      font-size: 1.08rem;
    }

    .brand-mark {
      background: var(--accent);
      color: #ffffff;
      padding: 0.22rem 0.52rem;
      border-radius: 6px;
      font-size: 0.78rem;
      font-family: ui-monospace, monospace;
      font-weight: 800;
    }

    .nav {
      display: flex;
      gap: 0.45rem;
    }

    .nav-link {
      color: #cbd5e1;
      text-decoration: none;
      padding: 0.45rem 0.85rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .nav-link:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }

    .nav-link.active {
      background: var(--accent);
      color: #ffffff;
    }

    .nav-pill {
      background: rgba(255, 255, 255, 0.22);
      padding: 0.05rem 0.45rem;
      border-radius: 999px;
      font-size: 0.74rem;
    }

    .main-content {
      flex: 1;
      width: 100%;
      max-width: 1040px;
      margin: 0 auto;
      padding: 1.5rem 1.25rem 2.5rem;
    }

    .footer {
      text-align: center;
      padding: 1.15rem;
      font-size: 0.84rem;
      color: var(--text-muted);
      border-top: 1px solid var(--border);
      background: var(--surface);
    }

    .footer a {
      color: var(--accent);
      text-decoration: none;
      font-weight: 600;
    }
  `,
})
export class App {
  protected readonly bookmarks = inject(BookmarksService);
}
