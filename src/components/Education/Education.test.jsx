import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Education } from './Education.jsx';
import { getContent } from '../../content.js';

const education = getContent('ko').education;

describe('Education', () => {
  it('교육 기관과 기간을 렌더한다', () => {
    render(<Education />);
    expect(screen.getByText(education[0].name)).toBeInTheDocument();
    expect(screen.getByText(education[0].period)).toBeInTheDocument();
  });
});
