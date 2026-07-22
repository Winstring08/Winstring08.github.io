import { useContent } from '../../hooks/useContent.js';
import { Button } from '../ui/Button.jsx';
import styles from './Hero.module.css';

export function Hero() {
  const { profile } = useContent();
  return (
    <section id="top" className={styles.hero}>
      <p className={`${styles.eyebrow} type-label-mono`}>{profile.title}</p>
      <h1 className={`${styles.name} type-display`}>{profile.name}</h1>
      <p className={`${styles.tagline} type-body-lg`}>{profile.tagline}</p>
      <div className={styles.actions}>
        <Button as="a" href="#contact">연락하기</Button>
        <Button as="a" href={profile.github} variant="secondary" target="_blank" rel="noreferrer">
          GitHub
        </Button>
      </div>
    </section>
  );
}
