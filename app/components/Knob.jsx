import React from 'react';
import styles from './Knob.module.css';

export function Knob({ selected, onClick, ariaLabel, disabled = false }) {
  return (
    <button
      type="button"
      className={`${styles.knob} ${selected ? styles.selected : ''} ${disabled ? styles.disabled : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={selected}
    >
      <div className={styles.track}>
        <div className={styles.thumb} />
      </div>
    </button>
  );
} 