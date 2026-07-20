import React from 'react';
import { profile } from '../../data/profile.js';
import { Section } from '../ui/Section.jsx';
import { Button } from '../ui/Button.jsx';
import styles from './Contact.module.css';

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className={`${styles.lead} type-body-lg`}>제안이나 협업 문의는 언제든 환영합니다.</p>
      <div className={styles.links}>
        <a className={`${styles.mail} type-headline-sm`} href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className={styles.actions}>
          <Button as="a" href={profile.github} target="_blank" rel="noreferrer">GitHub</Button>
          {profile.resumeUrl && (
            <Button as="a" href={profile.resumeUrl} variant="secondary" target="_blank" rel="noreferrer">
              이력서 PDF
            </Button>
          )}
        </div>
      </div>
    </Section>
  );
}
