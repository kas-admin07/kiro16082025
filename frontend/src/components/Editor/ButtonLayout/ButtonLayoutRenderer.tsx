import React from 'react';
import { ButtonLayoutType } from './types';
import styles from './ButtonLayoutRenderer.module.css';

interface ButtonLayoutRendererProps {
  layout: ButtonLayoutType;
  buttons: React.ReactNode;
  content: React.ReactNode;
  className?: string;
}

const ButtonLayoutRenderer: React.FC<ButtonLayoutRendererProps> = ({
  layout,
  buttons,
  content,
  className
}) => {
  const getLayoutClass = () => {
    switch (layout) {
      case 'top':
        return styles.topLayout;
      case 'bottom':
        return styles.bottomLayout;
      case 'side':
        return styles.sideLayout;
      default:
        return styles.bottomLayout; // default fallback
    }
  };

  return (
    <div className={`${styles.layoutContainer} ${getLayoutClass()} ${className || ''}`}>
      {layout === 'top' && (
        <>
          <div className={styles.buttonsSection}>{buttons}</div>
          <div className={styles.contentSection}>{content}</div>
        </>
      )}
      
      {layout === 'bottom' && (
        <>
          <div className={styles.contentSection}>{content}</div>
          <div className={styles.buttonsSection}>{buttons}</div>
        </>
      )}
      
      {layout === 'side' && (
        <div className={styles.sideContainer}>
          <div className={styles.contentSection}>{content}</div>
          <div className={styles.buttonsSection}>{buttons}</div>
        </div>
      )}
    </div>
  );
};

export default ButtonLayoutRenderer;