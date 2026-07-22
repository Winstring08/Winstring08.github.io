import styles from './Chip.module.css';

// 칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.
//   neutral 섹션 위      → tone 기본 (surface 배경)
//   surface 카드 안      → tone="soft" (neutral 배경)
export function Chip({ children, tone = 'default' }) {
  const toneClass = tone === 'soft' ? styles.soft : '';
  return <span className={`${styles.chip} ${toneClass} type-label-mono`}>{children}</span>;
}
