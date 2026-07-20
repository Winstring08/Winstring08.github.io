import React from 'react';
import { career } from '../../data/career.js';
import { Section } from '../ui/Section.jsx';
import styles from './Career.module.css';

export function Career() {
  return (
    <Section id="career" title="Career">
      <ol className={styles.timeline}>
        {career.map((item, i) => (
          <li key={i} className={styles.item}>
            <span className={`${styles.period} type-label-mono`}>{item.period}</span>
            <div>
              <h3 className={`${styles.role} type-headline-sm`}>{item.role}</h3>
              <p className={`${styles.org} type-label-md`}>{item.org}</p>
              <p className={`${styles.desc} type-body-md`}>{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
