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

    const update = () => {
      // 페이지 바닥에서는 마지막 섹션을 활성으로 본다(짧은 마지막 섹션이 라인까지 못 올라오는 경우).
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActive(ids[ids.length - 1]);
        return;
      }
      let current = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return active;
}
