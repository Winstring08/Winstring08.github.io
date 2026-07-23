import { useReveal } from '../../hooks/useReveal.js';
import styles from './Section.module.css';

// reveal={false}는 첫 화면(Hero)용이다. 이미 뷰포트 안에 있는 섹션까지 페이드인시키면
// 등장 연출이 아니라 로드 직후의 깜빡임이 된다.
export function Section({ id, title, alt = false, reveal = true, children }) {
  const { ref, visible } = useReveal();
  const shown = reveal ? visible : true;
  return (
    <section
      id={id}
      ref={ref}
      className={`${styles.section} ${alt ? styles.alt : ''} ${shown ? styles.visible : ''}`}
    >
      <div className={styles.inner}>
        {title ? <h2 className={`${styles.title} type-headline-lg`}>{title}</h2> : null}
        {children}
      </div>
    </section>
  );
}
