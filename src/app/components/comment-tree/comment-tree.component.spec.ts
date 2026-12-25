import { TestBed } from '@angular/core/testing';
import { HnItem } from '../../models/hn.models';
import { CommentTreeComponent } from './comment-tree.component';

describe('CommentTreeComponent', () => {
  const nestedComment: HnItem = {
    id: 1,
    created_at: '2026-12-25T00:00:00.000Z',
    author: 'alice',
    title: null,
    url: null,
    text: '<p>Comentário com <img src=x onerror=alert(1)> texto seguro.</p>',
    points: null,
    children: [
      {
        id: 2,
        created_at: '2026-12-25T00:30:00.000Z',
        author: 'bob',
        title: null,
        url: null,
        text: '<p>Resposta aninhada</p>',
        points: null,
        children: [],
      },
    ],
  };

  it('renders comment text safely without injecting HTML elements', () => {
    const fixture = TestBed.createComponent(CommentTreeComponent);
    fixture.componentRef.setInput('comment', nestedComment);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Comentário com texto seguro.');
    expect(fixture.nativeElement.textContent).toContain('Resposta aninhada');
  });

  it('collapses and expands comment body and replies', () => {
    const fixture = TestBed.createComponent(CommentTreeComponent);
    fixture.componentRef.setInput('comment', nestedComment);
    fixture.detectChanges();

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.collapse-btn');
    btn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Resposta aninhada');
    expect(btn.textContent).toContain('+ expandir');
  });
});
