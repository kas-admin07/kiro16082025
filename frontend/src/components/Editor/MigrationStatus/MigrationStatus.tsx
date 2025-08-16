/**
 * Компонент для отображения статуса миграции данных модулей
 */

import React from 'react';
import styles from './MigrationStatus.module.css';

interface MigrationStats {
  colorZones: { original: number; migrated: number };
  edgeLabels: { original: number; migrated: number };
  expandedNodes: { original: number; migrated: number };
  buttonLayouts: { original: number; migrated: number };
}

interface MigrationStatusProps {
  isLoading: boolean;
  isCompleted: boolean;
  hasError: boolean;
  error: string | null;
  stats: MigrationStats | null;
  onReset: () => void;
  onHide: () => void;
}

export const MigrationStatus: React.FC<MigrationStatusProps> = ({
  isLoading,
  isCompleted,
  hasError,
  error,
  stats,
  onReset,
  onHide
}) => {
  if (!isLoading && !isCompleted && !hasError) {
    return null;
  }

  if (isLoading) {
    return (
      <div className={styles.migrationIndicator}>
        <div className={styles.migrationSpinner}></div>
        <span>Миграция данных модулей...</span>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className={styles.migrationError}>
        <span>⚠️ Ошибка миграции: {error}</span>
        <button onClick={onReset} className={styles.resetButton}>
          Повторить
        </button>
        <button onClick={onHide} className={styles.hideButton}>
          Скрыть
        </button>
      </div>
    );
  }

  if (isCompleted && stats) {
    const totalOriginal = stats.colorZones.original + stats.edgeLabels.original + 
                         stats.expandedNodes.original + stats.buttonLayouts.original;
    const totalMigrated = stats.colorZones.migrated + stats.edgeLabels.migrated + 
                         stats.expandedNodes.migrated + stats.buttonLayouts.migrated;

    return (
      <div className={styles.migrationSuccess}>
        <div className={styles.successHeader}>
          <span>✅ Миграция завершена успешно</span>
          <button onClick={onHide} className={styles.hideButton}>
            ×
          </button>
        </div>
        
        <div className={styles.statsContainer}>
          <div className={styles.statsSummary}>
            <span>Всего элементов: {totalMigrated}/{totalOriginal}</span>
          </div>
          
          <div className={styles.statsDetails}>
            {stats.colorZones.original > 0 && (
              <div className={styles.statItem}>
                <span className={styles.statIcon}>🎨</span>
                <span>Цветовые зоны: {stats.colorZones.migrated}/{stats.colorZones.original}</span>
              </div>
            )}
            
            {stats.edgeLabels.original > 0 && (
              <div className={styles.statItem}>
                <span className={styles.statIcon}>🏷️</span>
                <span>Подписи стрелок: {stats.edgeLabels.migrated}/{stats.edgeLabels.original}</span>
              </div>
            )}
            
            {stats.expandedNodes.original > 0 && (
              <div className={styles.statItem}>
                <span className={styles.statIcon}>📦</span>
                <span>Мульти-узлы: {stats.expandedNodes.migrated}/{stats.expandedNodes.original}</span>
              </div>
            )}
            
            {stats.buttonLayouts.original > 0 && (
              <div className={styles.statItem}>
                <span className={styles.statIcon}>🔘</span>
                <span>Раскладки кнопок: {stats.buttonLayouts.migrated}/{stats.buttonLayouts.original}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default MigrationStatus;