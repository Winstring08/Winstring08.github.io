import React from 'react';
import { profile } from '../../data/profile.js';
import { Section } from '../ui/Section.jsx';
import { Chip } from '../ui/Chip.jsx';
import styles from './About.module.css';

export function About() {
  return (
    <Section id="about" title="About">
      <p className={`${styles.lead} type-body-lg`}>{profile.about}</p>
      <div className={styles.interests}>
        {profile.interests.map((it) => <Chip key={it}>{it}</Chip>)}
      </div>
    </Section>
  );
}
