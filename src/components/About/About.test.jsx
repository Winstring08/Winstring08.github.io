import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About.jsx';
import { profile } from '../../data/profile.js';

describe('About', () => {
  it('제목과 소개 문구를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText(profile.about)).toBeInTheDocument();
  });
});
