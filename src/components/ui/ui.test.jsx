import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button.jsx';
import { Chip } from './Chip.jsx';
import { TechStack } from './TechStack.jsx';
import { ProblemSolution } from './ProblemSolution.jsx';
import { Section } from './Section.jsx';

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

describe('TechStack', () => {
  const groups = [{ group: 'Backend', items: ['Java 17', 'Spring Boot'] }];

  it('그룹 라벨과 항목 칩을 렌더한다', () => {
    render(<TechStack groups={groups} />);
    expect(screen.getByText('Backend')).toBeInTheDocument();
    expect(screen.getByText('Java 17')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
  });

  it('tone을 칩에 전달한다', () => {
    const { container } = render(<TechStack groups={groups} tone="soft" />);
    const chips = container.querySelectorAll('dd > span');
    expect(chips[0].className).toMatch(/soft/);
  });
});

describe('Section', () => {
  // 아직 교차하지 않은 요소를 흉내낸다. jsdom에는 IntersectionObserver가 없어
  // useReveal이 곧바로 visible로 떨어지므로, 스텁 없이는 reveal 분기를 구분할 수 없다.
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      disconnect() {}
    });
  });

  it('기본값에서는 뷰포트에 들어오기 전까지 visible이 아니다', () => {
    const { container } = render(<Section id="s">본문</Section>);
    expect(container.querySelector('#s').className).not.toMatch(/visible/);
  });

  it('reveal={false}이면 등장 애니메이션 없이 즉시 보인다', () => {
    const { container } = render(<Section id="s" reveal={false}>본문</Section>);
    expect(container.querySelector('#s').className).toMatch(/visible/);
  });

  it('title이 없으면 h2를 렌더하지 않는다', () => {
    render(<Section id="s" reveal={false}>본문</Section>);
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });
});

describe('ProblemSolution', () => {
  const items = [{ problem: '문제 문장', solution: '해결 문장' }];

  it('문제와 해결을 라벨과 함께 렌더한다', () => {
    render(<ProblemSolution items={items} />);
    expect(screen.getByText('문제 문장')).toBeInTheDocument();
    expect(screen.getByText('해결 문장')).toBeInTheDocument();
    expect(screen.getByText('문제')).toBeInTheDocument();
    expect(screen.getByText('해결')).toBeInTheDocument();
  });
});
