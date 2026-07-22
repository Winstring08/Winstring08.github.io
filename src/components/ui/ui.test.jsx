import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button.jsx';
import { Chip } from './Chip.jsx';

describe('ui atoms', () => {
  it('Button은 자식 텍스트를 렌더한다', () => {
    render(<Button>연락하기</Button>);
    expect(screen.getByRole('button', { name: '연락하기' })).toBeInTheDocument();
  });
  it('as="a"이면 링크로 렌더한다', () => {
    render(<Button as="a" href="#contact">GitHub</Button>);
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', '#contact');
  });
  it('Chip은 텍스트를 렌더한다', () => {
    render(<Chip>React</Chip>);
    expect(screen.getByText('React')).toBeInTheDocument();
  });
});

describe('Chip', () => {
  it('기본 tone에서는 soft 클래스를 붙이지 않는다', () => {
    const { container } = render(<Chip>Java</Chip>);
    const chip = container.firstChild;
    expect(chip.className).not.toMatch(/soft/);
  });

  it('tone="soft"에서 soft 클래스를 붙인다', () => {
    const { container } = render(<Chip tone="soft">Java</Chip>);
    expect(container.firstChild.className).toMatch(/soft/);
  });
});
