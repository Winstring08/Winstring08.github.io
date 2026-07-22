import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero.jsx';
import { getContent } from '../../content.js';

const profile = getContent('ko').profile;

describe('Hero', () => {
  it('이름과 타이틀을 렌더한다', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { name: new RegExp(profile.name) })).toBeInTheDocument();
    expect(screen.getByText(profile.tagline)).toBeInTheDocument();
  });
});
