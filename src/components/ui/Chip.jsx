import React from 'react';
import styles from './Chip.module.css';

export function Chip({ children }) {
  return <span className={`${styles.chip} type-label-mono`}>{children}</span>;
}
