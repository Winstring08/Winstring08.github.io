import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useReveal } from './useReveal.js';

function Probe() {
  const { ref, visible } = useReveal();
  return <div ref={ref} data-testid="box">{visible ? 'visible' : 'hidden'}</div>;
}

describe('useReveal', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb) { this.cb = cb; }
      observe() { this.cb([{ isIntersecting: true }]); }
      disconnect() {}
    });
  });
  it('요소가 교차하면 visible이 된다', () => {
    render(<Probe />);
    expect(screen.getByTestId('box')).toHaveTextContent('visible');
  });
});
