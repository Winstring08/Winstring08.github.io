import { useContent } from '../../hooks/useContent.js';
import { Button } from '../ui/Button.jsx';
import styles from './Contact.module.css';

export function Contact() {
  const { profile } = useContent();
  const telHref = profile.phone ? `tel:${profile.phone.replace(/[^0-9+]/g, '')}` : null;

  return (
    <>
      <p className={`${styles.lead} type-body-lg`}>제안이나 협업 문의는 언제든 환영합니다.</p>
      <div className={styles.links}>
        <div className={styles.facts}>
          <a className={`${styles.mail} type-headline-sm`} href={`mailto:${profile.email}`}>{profile.email}</a>
          {profile.phone || profile.location ? (
            <p className={`${styles.meta} type-body-md`}>
              {profile.phone ? (
                <a
                  className={styles.metaLink}
                  href={telHref}
                  aria-label={`전화 ${profile.phone}`}
                >
                  {profile.phone}
                </a>
              ) : null}
              {profile.phone && profile.location ? <span aria-hidden="true">·</span> : null}
              {profile.location ? <span>{profile.location}</span> : null}
            </p>
          ) : null}
        </div>
        <div className={styles.actions}>
          <Button as="a" href={profile.github} target="_blank" rel="noreferrer">GitHub</Button>
          {profile.resumePdf && (
            <Button as="a" href={profile.resumePdf} variant="secondary" target="_blank" rel="noreferrer">
              이력서 PDF
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
