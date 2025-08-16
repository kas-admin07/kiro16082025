import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Сохранить данные"
 * Специализированная форма для настройки сохранения данных
 */
const SaveDataForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  const sourceTypes = [
    { value: 'message_text', label: 'Текст сообщения', description: 'Сохранить текст полученного сообщения' },
    { value: 'user_input', label: 'Ввод пользователя', description: 'Сохранить данные, введенные пользователем' },
    { value: 'custom', label: 'Пользовательское значение', description: 'Сохранить заданное значение' },
    { value: 'context', label: 'Из контекста', description: 'Сохранить значение из контекста выполнения' },
    { value: 'user_id', label: 'ID пользователя', description: 'Сохранить ID пользователя' },
    { value: 'username', label: 'Имя пользователя', description: 'Сохранить username пользователя' },
    { value: 'chat_id', label: 'ID чата', description: 'Сохранить ID текущего чата' },
    { value: 'timestamp', label: 'Временная метка', description: 'Сохранить текущее время' }
  ];

  const storageTypes = [
    { value: 'session', label: 'Сессия', description: 'Данные доступны только в текущей сессии' },
    { value: 'user', label: 'Пользователь', description: 'Данные привязаны к конкретному пользователю' },
    { value: 'chat', label: 'Чат', description: 'Данные привязаны к конкретному чату' },
    { value: 'global', label: 'Глобальные', description: 'Данные доступны всем пользователям' },
    { value: 'temporary', label: 'Временные', description: 'Данные с ограниченным временем жизни' }
  ];

  const selectedSource = sourceTypes.find(type => type.value === (formData.source || 'message_text'));
  const selectedStorage = storageTypes.find(type => type.value === (formData.storageType || 'session'));

  return (
    <div className={styles.nodeForm}>
      {/* Ключ для сохранения */}
      <div className={styles.field}>
        <label htmlFor="key" className={styles.label}>
          Ключ для сохранения
          <span className={styles.required}>*</span>
        </label>
        <input
          id="key"
          type="text"
          value={formData.key || ''}
          onChange={(e) => onChange('key', e.target.value)}
          placeholder="user_name"
          className={styles.input}
          disabled={disabled}
          required
        />
        <div className={styles.description}>
          Уникальное имя для сохраняемых данных (используйте snake_case)
        </div>
      </div>

      {/* Источник данных */}
      <div className={styles.field}>
        <label htmlFor="source" className={styles.label}>
          Источник данных
          <span className={styles.required}>*</span>
        </label>
        <select
          id="source"
          value={formData.source || 'message_text'}
          onChange={(e) => onChange('source', e.target.value)}
          className={styles.select}
          disabled={disabled}
          required
        >
          {sourceTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <div className={styles.description}>
          {selectedSource?.description}
        </div>
      </div>

      {/* Пользовательское значение (если source = custom) */}
      {formData.source === 'custom' && (
        <div className={styles.field}>
          <label htmlFor="value" className={styles.label}>
            Значение для сохранения
            <span className={styles.required}>*</span>
          </label>
          <textarea
            id="value"
            value={formData.value || ''}
            onChange={(e) => onChange('value', e.target.value)}
            placeholder="Введите значение для сохранения"
            className={styles.textarea}
            disabled={disabled}
            rows={3}
            required
          />
          <div className={styles.description}>
            Статическое значение, которое будет сохранено
          </div>
        </div>
      )}

      {/* Ключ контекста (если source = context) */}
      {formData.source === 'context' && (
        <div className={styles.field}>
          <label htmlFor="contextKey" className={styles.label}>
            Ключ в контексте
            <span className={styles.required}>*</span>
          </label>
          <input
            id="contextKey"
            type="text"
            value={formData.contextKey || ''}
            onChange={(e) => onChange('contextKey', e.target.value)}
            placeholder="previous_result"
            className={styles.input}
            disabled={disabled}
            required
          />
          <div className={styles.description}>
            Ключ данных в контексте выполнения
          </div>
        </div>
      )}

      {/* Тип хранилища */}
      <div className={styles.field}>
        <label htmlFor="storageType" className={styles.label}>
          Тип хранилища
        </label>
        <select
          id="storageType"
          value={formData.storageType || 'session'}
          onChange={(e) => onChange('storageType', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          {storageTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <div className={styles.description}>
          {selectedStorage?.description}
        </div>
      </div>

      {/* TTL для временных данных */}
      {formData.storageType === 'temporary' && (
        <div className={styles.field}>
          <label htmlFor="ttl" className={styles.label}>
            Время жизни (минуты)
            <span className={styles.required}>*</span>
          </label>
          <input
            id="ttl"
            type="number"
            min="1"
            max="10080" // неделя
            value={formData.ttl || 60}
            onChange={(e) => onChange('ttl', parseInt(e.target.value) || 60)}
            className={styles.input}
            disabled={disabled}
            required
          />
          <div className={styles.description}>
            Время хранения данных в минутах (от 1 до 10080)
          </div>
        </div>
      )}

      {/* Перезаписать существующие данные */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.overwrite !== false} // по умолчанию true
            onChange={(e) => onChange('overwrite', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Перезаписать существующие данные
          </span>
        </label>
        <div className={styles.description}>
          Заменить данные, если ключ уже существует
        </div>
      </div>

      {/* Шифровать данные */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.encrypt || false}
            onChange={(e) => onChange('encrypt', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Шифровать данные
          </span>
        </label>
        <div className={styles.description}>
          Зашифровать данные перед сохранением (для чувствительной информации)
        </div>
      </div>

      {/* Формат данных */}
      <div className={styles.field}>
        <label htmlFor="format" className={styles.label}>
          Формат данных
        </label>
        <select
          id="format"
          value={formData.format || 'string'}
          onChange={(e) => onChange('format', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          <option value="string">Строка</option>
          <option value="number">Число</option>
          <option value="boolean">Логическое значение</option>
          <option value="json">JSON объект</option>
          <option value="array">Массив</option>
        </select>
        <div className={styles.description}>
          Тип данных для сохранения и валидации
        </div>
      </div>

      {/* Пример сохранения */}
      <div className={styles.field}>
        <label className={styles.label}>Пример сохранения</label>
        <div className={styles.saveExample}>
          <div className={styles.exampleCase}>
            <strong>Ключ:</strong> {formData.key || 'user_data'}
            <br />
            <strong>Источник:</strong> {selectedSource?.label}
            <br />
            <strong>Хранилище:</strong> {selectedStorage?.label}
            {formData.ttl && formData.storageType === 'temporary' && (
              <>
                <br />
                <strong>Время жизни:</strong> {formData.ttl} минут
              </>
            )}
            {formData.encrypt && (
              <>
                <br />
                <strong>Шифрование:</strong> Включено
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaveDataForm;