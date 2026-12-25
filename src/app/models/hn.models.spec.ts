import {
  decodeHtmlEntities,
  extractDomain,
  extractSafeParagraphs,
  formatRelativeTimePt,
} from './hn.models';

describe('hn.models helpers', () => {
  it('extracts clean hostnames stripping www prefix', () => {
    expect(extractDomain('https://www.angular.dev/guide')).toBe('angular.dev');
    expect(extractDomain('https://news.ycombinator.com/item?id=1')).toBe('news.ycombinator.com');
    expect(extractDomain('invalid-url')).toBeNull();
    expect(extractDomain(null)).toBeNull();
  });

  it('decodes HTML entities safely', () => {
    expect(decodeHtmlEntities('A &amp; B &#x27;quoted&#x27; &lt;tag&gt;')).toBe(
      "A & B 'quoted' <tag>",
    );
  });

  it('strips HTML tags and splits paragraphs without preserving executable markup', () => {
    const raw = '<p>Primeiro parágrafo <script>alert(1)</script></p><p>Segundo &amp; <b>negrito</b></p>';
    const result = extractSafeParagraphs(raw);
    expect(result).toEqual(['Primeiro parágrafo alert(1)', 'Segundo & negrito']);
    expect(extractSafeParagraphs(null)).toEqual([]);
  });

  it('formats relative timestamps in Portuguese', () => {
    const now = Date.parse('2026-12-25T12:00:00.000Z');
    expect(formatRelativeTimePt('2026-12-25T11:59:40.000Z', now)).toBe('agora');
    expect(formatRelativeTimePt('2026-12-25T11:45:00.000Z', now)).toBe('há 15 min');
    expect(formatRelativeTimePt('2026-12-25T09:00:00.000Z', now)).toBe('há 3 h');
    expect(formatRelativeTimePt('2026-12-24T12:00:00.000Z', now)).toBe('há 1 dia');
    expect(formatRelativeTimePt('2026-12-20T12:00:00.000Z', now)).toBe('há 5 dias');
  });
});
