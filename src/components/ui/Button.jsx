import React from 'react';
import styles from './Button.module.css';

export function Button({ as = 'button', variant = 'primary', children, ...rest }) {
  const Tag = as;
  return (
    <Tag className={`${styles.btn} ${styles[variant]} type-label-md`} {...rest}>
      {children}
    </Tag>
  );
}
