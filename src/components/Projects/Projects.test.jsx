import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Projects } from './Projects.jsx';
import { getContent } from '../../content.js';

const projects = getContent('ko').projects;

describe('Projects', () => {
  it('모든 프로젝트 제목과 라벨이 붙은 외부 링크를 렌더한다', () => {
    render(<Projects />);
    for (const p of projects) {
      expect(screen.getByText(p.title)).toBeInTheDocument();
    }
    const firstLink = projects[0].links[0];
    expect(screen.getByRole('link', { name: new RegExp(firstLink.label) })).toHaveAttribute('href', firstLink.url);
  });

  it('버전이 명시된 기술 스택과 이슈·해결을 상세히 렌더한다', () => {
    render(<Projects />);
    // 버전을 포함한 스택 항목
    expect(screen.getByText('Spring Boot 3.4.1')).toBeInTheDocument();
    // 이슈 -> 해결 상세
    expect(screen.getByText(projects[0].problems[0].problem)).toBeInTheDocument();
    expect(screen.getByText(projects[0].problems[0].solution)).toBeInTheDocument();
  });
});
