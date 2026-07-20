import { profile } from '../../data/profile.js';
import { Button } from '../ui/Button.jsx';
import styles from './Contact.module.css';

export function Contact() {
  return (
    <>
      <p className={`${styles.lead} type-body-lg`}>제안이나 협업 문의는 언제든 환영합니다.</p>
      <div className={styles.links}>
        <div className={styles.facts}>
          <a className={`${styles.mail} type-headline-sm`} href={`mailto:${profile.email}`}>{profile.email}</a>
          {(profile.phone || profile.location) && (
            <p className={`${styles.meta} type-body-md`}>
              {profile.phone && (
                <a
                  className={styles.metaLink}
                  href={`tel:${profile.phone.replace(/[^0-9+]/g, '')}`}
                  aria-label={`전화 ${profile.phone}`}
                >
                  {profile.phone}
                </a>
              )}
              {profile.phone && profile.location && <span aria-hidden="true">·</span>}
              {profile.location && <span>{profile.location}</span>}
            </p>
          )}
        </div>
        <div className={styles.actions}>
          <Button as="a" href={profile.github} target="_blank" rel="noreferrer">GitHub</Button>
          {profile.resumeUrl && (
            <Button as="a" href={profile.resumeUrl} variant="secondary" target="_blank" rel="noreferrer">
              이력서 PDF
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
