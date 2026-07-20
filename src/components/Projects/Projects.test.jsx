import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Projects } from './Projects.jsx';
import { projects } from '../../data/projects.js';

describe('Projects', () => {
  it('모든 프로젝트 제목과 데모 링크를 렌더한다', () => {
    render(<Projects />);
    for (const p of projects) {
      expect(screen.getByText(p.title)).toBeInTheDocument();
    }
    // demo가 있는 프로젝트는 Demo 링크를 렌더한다.
    expect(screen.getByRole('link', { name: /Demo/ })).toHaveAttribute('href', projects[0].demo);
  });
});
