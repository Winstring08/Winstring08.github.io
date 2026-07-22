import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About.jsx';
import { getContent } from '../../content.js';

const profile = getContent('ko').profile;

describe('About', () => {
  it('소개 문구와 관심 분야를 렌더한다', () => {
    render(<About />);
    expect(screen.getByText(profile.about)).toBeInTheDocument();
    expect(screen.getByText(profile.interests[0])).toBeInTheDocument();
  });
});
