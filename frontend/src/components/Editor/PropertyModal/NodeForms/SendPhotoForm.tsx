import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Отправить фото"
 * Специализированная форма для настройки отправки изображений
 */
const SendPhotoForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  return (
    <div className={styles.nodeForm}>
      {/* Фото */}
      <div className={styles.field}>
        <label htmlFor="photo" className={styles.label}>
          Фото
          <span className={styles.required}>*</span>
        </label>
        <input
          id="photo"
          type="text"
          value={formData.photo || ''}
          onChange={(e) => onChange('photo', e.target.value)}
          placeholder="https://example.com/image.jpg или file_id"
          className={styles.input}
          disabled={disabled}
          required
        />
        <div className={styles.description}>
          URL изображения или file_id уже загруженного в Telegram файла
        </div>
      </div>

      {/* Подпись */}
      <div className={styles.field}>
        <label htmlFor="caption" className={styles.label}>
          Подпись к фото
        </label>
        <textarea
          id="caption"
          value={formData.caption || ''}
          onChange={(e) => onChange('caption', e.target.value)}
          placeholder="Описание изображения..."
          className={styles.textarea}
          disabled={disabled}
          rows={3}
        />
        <div className={styles.description}>
          Текст, который будет показан под изображением
        </div>
      </div>

      {/* Режим разметки для подписи */}
      <div className={styles.field}>
        <label htmlFor="parseMode" className={styles.label}>
          Режим разметки подписи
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
          Формат разметки для подписи к изображению
        </div>
      </div>

      {/* Показать спойлер */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.hasSpoiler || false}
            onChange={(e) => onChange('hasSpoiler', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Показать как спойлер
          </span>
        </label>
        <div className={styles.description}>
          Скрыть изображение под спойлером (размытие)
        </div>
      </div>

      {/* Тихое сообщение */}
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
          Запретить пересылку и сохранение изображения
        </div>
      </div>
    </div>
  );
};

export default SendPhotoForm;