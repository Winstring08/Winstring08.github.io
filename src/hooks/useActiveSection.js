import { useEffect, useState } from 'react';

// 스크롤 위치를 기준으로 현재 섹션 id를 반환한다. Navbar가 활성 링크를 강조하는 데 쓴다.
// 고정 navbar 아래 트리거 라인을 지나온 "마지막" 섹션이 활성이다.
// 최상단(Hero)처럼 어떤 섹션도 라인을 넘지 않았으면 null.
export function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(',');

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (els.length === 0) return undefined;

    const NAVBAR = 64;
    const line = NAVBAR + 24; // 트리거 라인: navbar 바로 아래
    const last = ids[ids.length - 1];

    const measure = () => {
      // 페이지 바닥에서는 마지막 섹션을 활성으로 본다(짧은 마지막 섹션이 라인까지 못 올라오는 경우).
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActive(last);
        return;
      }
      // 뒤에서부터 훑어 라인을 통과한 첫 섹션에서 멈춘다(= 통과한 마지막 섹션). 대부분 1~2회 측정으로 끝난다.
      let current = null;
      for (let i = els.length - 1; i >= 0; i -= 1) {
        if (els[i].getBoundingClientRect().top <= line) {
          current = els[i].id;
          break;
        }
      }
      setActive(current);
    };

    // 스크롤 이벤트는 프레임당 여러 번 올 수 있고 getBoundingClientRect()는 강제 레이아웃을 유발한다.
    // rAF로 한 프레임에 한 번만 측정해 스크롤 중 레이아웃 스래싱을 막는다.
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return active;
}
