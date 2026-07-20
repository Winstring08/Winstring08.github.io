import React from 'react';
import { useReveal } from '../../hooks/useReveal.js';
import styles from './Section.module.css';

export function Section({ id, title, alt = false, children }) {
  const { ref, visible } = useReveal();
  return (
    <section
      id={id}
      ref={ref}
      className={`${styles.section} ${alt ? styles.alt : ''} ${visible ? styles.visible : ''}`}
    >
      <div className={styles.inner}>
        {title && <h2 className={`${styles.title} type-headline-lg`}>{title}</h2>}
        {children}
      </div>
    </section>
  );
}
