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

// 스크롤 핸들러는 rAF로 프레임당 한 번만 측정한다. 이벤트를 쏜 뒤 그 프레임을 흘려보낸다.
async function scroll() {
  await act(async () => {
    window.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });
}

describe('useActiveSection', () => {
  beforeEach(() => setScroll({})); // 기본: 바닥 아님(scrollHeight 큼)
  afterEach(cleanup);

  it('트리거 라인 위로 올라온 마지막 섹션을 활성으로 반환한다', async () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 10); // 라인 통과
    setTop('b', 500); // 아직 아래
    await scroll();
    expect(screen.getByTestId('active')).toHaveTextContent('a');

    setTop('b', 40); // b도 통과
    await scroll();
    expect(screen.getByTestId('active')).toHaveTextContent('b');
  });

  it('모든 섹션이 트리거 라인 아래면 활성이 없다', async () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 500);
    setTop('b', 800);
    await scroll();
    expect(screen.getByTestId('active')).toHaveTextContent('none');
  });

  it('페이지 바닥에서는 마지막 섹션이 활성이다', async () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 500);
    setTop('b', 700); // 둘 다 라인 아래지만 바닥이므로 마지막(b)
    setScroll({ innerHeight: 800, scrollY: 1200, scrollHeight: 2000 });
    await scroll();
    expect(screen.getByTestId('active')).toHaveTextContent('b');
  });

  it('한 프레임에 스크롤이 여러 번 와도 측정은 한 번만 한다', async () => {
    render(<Probe ids={['a', 'b']} />);
    setTop('a', 10);
    let reads = 0;
    const el = document.getElementById('b');
    const base = el.getBoundingClientRect;
    el.getBoundingClientRect = (...args) => {
      reads += 1;
      return base ? base.apply(el, args) : { top: 500, bottom: 600, left: 0, right: 0, width: 0, height: 100 };
    };
    await act(async () => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(reads).toBe(1);
  });
});
