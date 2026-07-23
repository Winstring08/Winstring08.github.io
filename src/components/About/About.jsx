import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import { Chip } from '../ui/Chip.jsx';
import { Button } from '../ui/Button.jsx';
import styles from './About.module.css';

// 정규식 리터럴은 평가될 때마다 새로 만들어진다. 렌더 경로 밖으로 올린다.
const NON_DIAL_CHARS = /[^0-9+]/g;

export function About() {
  const { t } = useTranslation();
  const { profile } = useContent();
  const telHref = profile.phone ? `tel:${profile.phone.replace(NON_DIAL_CHARS, '')}` : null;

  return (
    <div className={styles.grid}>
      <aside className={styles.card}>
        <img
          className={styles.photo}
          src={profile.photo}
          alt={t('about.photoAlt')}
          width="280"
          height="373"
          loading="eager"
        />
        <h3 className={`${styles.name} type-headline-sm`}>{profile.name}</h3>

        <dl className={styles.facts}>
          <dt className={`${styles.factLabel} type-label-mono`}>{t('about.email')}</dt>
          <dd className={styles.factValue}>
            <a className="type-body-sm" href={`mailto:${profile.email}`}>{profile.email}</a>
          </dd>

          {profile.phone ? (
            <>
              <dt className={`${styles.factLabel} type-label-mono`}>{t('about.phone')}</dt>
              <dd className={styles.factValue}>
                <a
                  className="type-body-sm"
                  href={telHref}
                  aria-label={t('about.phoneAria', { phone: profile.phone })}
                >
                  {profile.phone}
                </a>
              </dd>
            </>
          ) : null}

          {profile.location ? (
            <>
              <dt className={`${styles.factLabel} type-label-mono`}>{t('about.location')}</dt>
              <dd className={`${styles.factValue} type-body-sm`}>{profile.location}</dd>
            </>
          ) : null}
        </dl>

        <div className={styles.actions}>
          <Button as="a" href={profile.github} variant="secondary" target="_blank" rel="noreferrer">
            {t('about.github')}
          </Button>
          {profile.resumePdf ? (
            <Button
              as="a"
              href={profile.resumePdf}
              variant="secondary"
              target="_blank"
              rel="noreferrer"
            >
              {t('about.resume')}
            </Button>
          ) : null}
        </div>
      </aside>

      <div className={styles.body}>
        <p className={`${styles.lead} type-body-lg`}>{profile.aboutParagraphs[0]}</p>
        {profile.aboutParagraphs.slice(1).map((p) => (
          <p key={p} className={`${styles.paragraph} type-body-md`}>{p}</p>
        ))}
        <div className={styles.interests}>
          {profile.interests.map((it) => <Chip key={it} tone="soft">{it}</Chip>)}
        </div>
      </div>
    </div>
  );
}
