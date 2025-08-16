import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Отправить текст"
 * Специализированная форма с полями для текста сообщения и настроек форматирования
 */
const SendMessageForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  return (
    <div className={styles.nodeForm}>
      {/* Текст сообщения */}
      <div className={styles.field}>
        <label htmlFor="text" className={styles.label}>
          Текст сообщения
          <span className={styles.required}>*</span>
        </label>
        <textarea
          id="text"
          value={formData.text || ''}
          onChange={(e) => onChange('text', e.target.value)}
          placeholder="Введите текст сообщения..."
          className={styles.textarea}
          disabled={disabled}
          rows={4}
          required
        />
        <div className={styles.description}>
          Текст, который будет отправлен пользователю
        </div>
      </div>

      {/* Режим разметки */}
      <div className={styles.field}>
        <label htmlFor="parseMode" className={styles.label}>
          Режим разметки
        </label>
        <select
          id="parseMode"
          value={formData.parseMode || 'HTML'}
          onChange={(e) => onChange('parseMode', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          <option value="HTML">HTML</option>
          <option value="Markdown">Markdown</option>
          <option value="none">Без разметки</option>
        </select>
        <div className={styles.description}>
          Формат разметки для текста сообщения
        </div>
      </div>

      {/* Отключить превью ссылок */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.disablePreview || false}
            onChange={(e) => onChange('disablePreview', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Отключить превью ссылок
          </span>
        </label>
        <div className={styles.description}>
          Не показывать предпросмотр ссылок в сообщении
        </div>
      </div>

      {/* Дополнительные настройки */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.silentMessage || false}
            onChange={(e) => onChange('silentMessage', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Тихое сообщение
          </span>
        </label>
        <div className={styles.description}>
          Отправить сообщение без уведомления
        </div>
      </div>

      {/* Защита контента */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.protectContent || false}
            onChange={(e) => onChange('protectContent', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Защитить контент
          </span>
        </label>
        <div className={styles.description}>
          Запретить пересылку и сохранение сообщения
        </div>
      </div>
    </div>
  );
};

export default SendMessageForm;