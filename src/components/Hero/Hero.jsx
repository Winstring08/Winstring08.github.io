import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import { Button } from '../ui/Button.jsx';
import { Section } from '../ui/Section.jsx';
import styles from './Hero.module.css';

export function Hero() {
  const { t } = useTranslation();
  const { profile } = useContent();

  // 전면 섹션 레이아웃(100svh · 세로 중앙 · 컨테이너 폭 · 짧은 화면 해제)은 Section이 소유한다.
  // Hero는 제목(h2) 없는 섹션이며, 첫 화면이라 등장 애니메이션만 끈다.
  return (
    <Section id="top" reveal={false}>
      <div className={styles.hero}>
        <p className={`${styles.eyebrow} type-label-mono`}>{profile.title}</p>
        <h1 className={`${styles.name} type-display`}>{profile.name}</h1>
        <p className={`${styles.summary} type-body-lg`}>{profile.heroSummary}</p>

        <ul className={styles.highlights}>
          {profile.heroHighlights.map((line) => (
            <li key={line} className={`${styles.highlight} type-body-md`}>
              {line}
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <Button as="a" href="#about">{t('hero.contact')}</Button>
          <Button as="a" href={profile.github} variant="secondary" target="_blank" rel="noreferrer">
            {t('hero.github')}
          </Button>
          {profile.resumePdf ? (
            <Button
              as="a"
              href={profile.resumePdf}
              variant="secondary"
              target="_blank"
              rel="noreferrer"
            >
              {t('hero.resume')}
            </Button>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
