import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Projects } from './Projects.jsx';
import { projects } from '../../data/projects.js';

describe('Projects', () => {
  it('프로젝트 제목과 GitHub 링크를 렌더한다', () => {
    render(<Projects />);
    expect(screen.getByText(projects[0].title)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /GitHub/ })[0]).toHaveAttribute('href', projects[0].github);
  });
});
