import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/feed-page/feed-page.component').then((m) => m.FeedPageComponent),
    title: 'Pulso Tech — Feed de Engenharia',
  },
  {
    path: 'salvos',
    loadComponent: () =>
      import('./pages/bookmarks-page/bookmarks-page.component').then(
        (m) => m.BookmarksPageComponent,
      ),
    title: 'Pulso Tech — Salvos',
  },
  { path: '**', redirectTo: '' },
];
