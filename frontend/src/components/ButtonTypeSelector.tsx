import React from 'react';
import { ButtonType } from '../types/Buttons';
import styles from './ButtonTypeSelector.module.css';

interface ButtonTypeSelectorProps {
  selectedType: ButtonType;
  onTypeChange: (type: ButtonType) => void;
  disabled?: boolean;
}

/**
 * Компонент для выбора типа кнопки при создании/редактировании
 * Отображает все доступные типы кнопок с описанием
 */
export const ButtonTypeSelector: React.FC<ButtonTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
  disabled = false
}) => {
  // Описания типов кнопок
  const buttonTypeDescriptions: Record<ButtonType, { label: string; description: string }> = {
    callback_data: {
      label: 'Callback',
      description: 'Кнопка с данными для обработки ботом'
    },
    url: {
      label: 'URL',
      description: 'Кнопка для открытия ссылки'
    },
    web_app: {
      label: 'Web App',
      description: 'Кнопка для запуска веб-приложения'
    },
    login_url: {
      label: 'Login URL',
      description: 'Кнопка для авторизации через Telegram'
    },
    switch_inline_query: {
      label: 'Inline Query',
      description: 'Переключение в режим inline-запроса'
    },
    switch_inline_query_current_chat: {
      label: 'Inline Query (текущий чат)',
      description: 'Inline-запрос в текущем чате'
    },
    pay: {
      label: 'Платеж',
      description: 'Кнопка для оплаты (только для invoice)'
    }
  };

  return (
    <div className={styles.container}>
      <label className={styles.label}>Тип кнопки</label>
      <div className={styles.typeGrid}>
        {Object.entries(buttonTypeDescriptions).map(([type, info]) => (
          <div
            key={type}
            className={`${
              styles.typeOption
            } ${
              selectedType === type ? styles.selected : ''
            } ${
              disabled ? styles.disabled : ''
            }`}
            onClick={() => !disabled && onTypeChange(type as ButtonType)}
          >
            <div className={styles.typeLabel}>{info.label}</div>
            <div className={styles.typeDescription}>{info.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};