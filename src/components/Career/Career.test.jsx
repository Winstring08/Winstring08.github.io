import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Career } from './Career.jsx';
import { getContent } from '../../content.js';

const career = getContent('ko').career;

describe('Career', () => {
  it('경력 기간과 소속을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText(career[0].period)).toBeInTheDocument();
    expect(screen.getByText(career[0].org)).toBeInTheDocument();
  });
});
