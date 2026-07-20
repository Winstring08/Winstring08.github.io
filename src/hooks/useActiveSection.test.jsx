import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { useActiveSection } from './useActiveSection.js';

function Probe({ ids }) {
  const active = useActiveSection(ids);
  return (
    <>
      <div data-testid="active">{active ?? 'none'}</div>
      {ids.map((id) => <section key={id} id={id} />)}
    </>
  );
}

function setTop(id, top) {
  document.getElementById(id).getBoundingClientRect = () => ({
    top,
    bottom: top + 100,
    left: 0,
    right: 0,
    width: 0,
    height: 100,
  });
}

function setScroll({ innerHeight = 800, scrollY = 0, scrollHeight = 5000 }) {
  Object.defineProperty(window, 'innerHeight', { value: innerHeight, configurable: true });
  Object.defineProperty(window, 'scrollY', { value: scrollY, configurable: true });
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: scrollHeight, configurable: true });
}

describe('useActiveSection', () => {
  beforeEach(() => setScroll({})); // 기본: 바닥 아님(scrollHeight 큼)
  afterEach(cleanup);

  it('트리거 라인 위로 올라온 마지막 섹션을 활성으로 반환한다', () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 10); // 라인 통과
    setTop('b', 500); // 아직 아래
    act(() => window.dispatchEvent(new Event('scroll')));
    expect(screen.getByTestId('active')).toHaveTextContent('a');

    setTop('b', 40); // b도 통과
    act(() => window.dispatchEvent(new Event('scroll')));
    expect(screen.getByTestId('active')).toHaveTextContent('b');
  });

  it('모든 섹션이 트리거 라인 아래면 활성이 없다', () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 500);
    setTop('b', 800);
    act(() => window.dispatchEvent(new Event('scroll')));
    expect(screen.getByTestId('active')).toHaveTextContent('none');
  });

  it('페이지 바닥에서는 마지막 섹션이 활성이다', () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 500);
    setTop('b', 700); // 둘 다 라인 아래지만 바닥이므로 마지막(b)
    setScroll({ innerHeight: 800, scrollY: 1200, scrollHeight: 2000 });
    act(() => window.dispatchEvent(new Event('scroll')));
    expect(screen.getByTestId('active')).toHaveTextContent('b');
  });
});
