import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import App from './App.jsx';
import { sections } from './sections.js';

describe('App', () => {
  it('레지스트리의 모든 섹션이 렌더된다', () => {
    render(<App />);
    for (const { id } of sections) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('Navbar의 섹션 링크가 실제 렌더된 섹션을 가리킨다 (anti-drift)', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: '주요 메뉴' });
    const sectionHrefs = within(nav)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'))
      .filter((href) => href?.startsWith('#') && href !== '#top');

    // 모든 nav 링크는 실제 존재하는 섹션 id를 가리킨다 (broken anchor 불가능).
    for (const href of sectionHrefs) {
      expect(document.getElementById(href.slice(1))).toBeInTheDocument();
    }
    // nav 링크 집합 == 레지스트리 id 집합 (양방향 일치, drift 방지).
    const linkedIds = sectionHrefs.map((h) => h.slice(1)).sort();
    const registryIds = sections.map((s) => s.id).sort();
    expect(linkedIds).toEqual(registryIds);
  });

  it('앵커 섹션 4개를 렌더하고 contact 앵커는 없다', () => {
    const { container } = render(<App />);
    ['about', 'skills', 'career', 'projects'].forEach((id) => {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    });
    expect(container.querySelector('#contact')).toBeNull();
  });
});
