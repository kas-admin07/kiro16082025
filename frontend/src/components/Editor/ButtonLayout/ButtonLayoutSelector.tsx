import React from 'react';
import { ButtonLayoutType, BUTTON_LAYOUT_CONFIGS } from './types';
import styles from './ButtonLayoutSelector.module.css';

interface ButtonLayoutSelectorProps {
  currentLayout: ButtonLayoutType;
  onLayoutChange: (layout: ButtonLayoutType) => void;
  className?: string;
}

const ButtonLayoutSelector: React.FC<ButtonLayoutSelectorProps> = ({
  currentLayout,
  onLayoutChange,
  className
}) => {
  return (
    <div className={`${styles.layoutSelector} ${className || ''}`}>
      <div className={styles.selectorHeader}>
        <span className={styles.selectorTitle}>Расположение кнопок</span>
      </div>
      
      <div className={styles.layoutOptions}>
        {Object.values(BUTTON_LAYOUT_CONFIGS).map((config) => (
          <button
            key={config.type}
            className={`${styles.layoutOption} ${
              currentLayout === config.type ? styles.active : ''
            }`}
            onClick={() => onLayoutChange(config.type)}
            title={config.description}
          >
            <span className={styles.layoutIcon}>{config.icon}</span>
            <span className={styles.layoutLabel}>{config.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ButtonLayoutSelector;