import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { FeedCategory, HnHit, HnItem, HnSearchResponse } from '../models/hn.models';

export const HN_API_BASE = 'https://hn.algolia.com/api/v1';

@Injectable({ providedIn: 'root' })
export class HnApiService {
  private readonly http = inject(HttpClient);

  getFeed(category: FeedCategory, query = ''): Observable<HnHit[]> {
    const trimmed = query.trim();

    if (trimmed) {
      const params = new HttpParams()
        .set('tags', category === 'ask_hn' || category === 'show_hn' ? category : 'story')
        .set('query', trimmed)
        .set('hitsPerPage', '30');
      return this.http
        .get<HnSearchResponse>(`${HN_API_BASE}/search_by_date`, { params })
        .pipe(map((res) => res.hits.filter((h) => Boolean(h.title))));
    }

    if (category === 'recent') {
      const params = new HttpParams().set('tags', 'story').set('hitsPerPage', '30');
      return this.http
        .get<HnSearchResponse>(`${HN_API_BASE}/search_by_date`, { params })
        .pipe(map((res) => res.hits.filter((h) => Boolean(h.title))));
    }

    const params = new HttpParams().set('tags', category).set('hitsPerPage', '30');
    return this.http
      .get<HnSearchResponse>(`${HN_API_BASE}/search`, { params })
      .pipe(map((res) => res.hits.filter((h) => Boolean(h.title))));
  }

  getItem(id: string | number): Observable<HnItem> {
    return this.http.get<HnItem>(`${HN_API_BASE}/items/${id}`);
  }
}
