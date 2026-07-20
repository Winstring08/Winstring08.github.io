import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Contact } from './Contact.jsx';
import { profile } from '../../data/profile.js';

describe('Contact', () => {
  it('이메일 mailto 링크를 렌더한다', () => {
    render(<Contact />);
    const mail = screen.getByRole('link', { name: new RegExp(profile.email) });
    expect(mail).toHaveAttribute('href', `mailto:${profile.email}`);
  });
});
