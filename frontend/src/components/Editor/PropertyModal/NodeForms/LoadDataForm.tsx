import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Загрузить данные"
 * Специализированная форма для настройки загрузки сохраненных данных
 */
const LoadDataForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  const storageTypes = [
    { value: 'session', label: 'Сессия', description: 'Загрузить данные из текущей сессии' },
    { value: 'user', label: 'Пользователь', description: 'Загрузить данные конкретного пользователя' },
    { value: 'chat', label: 'Чат', description: 'Загрузить данные конкретного чата' },
    { value: 'global', label: 'Глобальные', description: 'Загрузить глобальные данные' },
    { value: 'temporary', label: 'Временные', description: 'Загрузить временные данные' }
  ];

  const selectedStorage = storageTypes.find(type => type.value === (formData.storageType || 'session'));

  return (
    <div className={styles.nodeForm}>
      {/* Ключ для загрузки */}
      <div className={styles.field}>
        <label htmlFor="key" className={styles.label}>
          Ключ для загрузки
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
          Имя ключа, по которому были сохранены данные
        </div>
      </div>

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

      {/* Значение по умолчанию */}
      <div className={styles.field}>
        <label htmlFor="defaultValue" className={styles.label}>
          Значение по умолчанию
        </label>
        <textarea
          id="defaultValue"
          value={formData.defaultValue || ''}
          onChange={(e) => onChange('defaultValue', e.target.value)}
          placeholder="Значение, если данные не найдены"
          className={styles.textarea}
          disabled={disabled}
          rows={3}
        />
        <div className={styles.description}>
          Значение, которое будет использовано, если данные по ключу не найдены
        </div>
      </div>

      {/* Ключ в контексте */}
      <div className={styles.field}>
        <label htmlFor="contextKey" className={styles.label}>
          Ключ в контексте
        </label>
        <input
          id="contextKey"
          type="text"
          value={formData.contextKey || formData.key || ''}
          onChange={(e) => onChange('contextKey', e.target.value)}
          placeholder="loaded_data"
          className={styles.input}
          disabled={disabled}
        />
        <div className={styles.description}>
          Ключ для сохранения загруженных данных в контексте (по умолчанию = ключ загрузки)
        </div>
      </div>

      {/* Тип данных */}
      <div className={styles.field}>
        <label htmlFor="dataType" className={styles.label}>
          Ожидаемый тип данных
        </label>
        <select
          id="dataType"
          value={formData.dataType || 'string'}
          onChange={(e) => onChange('dataType', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          <option value="string">Строка</option>
          <option value="number">Число</option>
          <option value="boolean">Логическое значение</option>
          <option value="json">JSON объект</option>
          <option value="array">Массив</option>
          <option value="auto">Автоопределение</option>
        </select>
        <div className={styles.description}>
          Тип данных для валидации и преобразования
        </div>
      </div>

      {/* Расшифровать данные */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.decrypt || false}
            onChange={(e) => onChange('decrypt', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Расшифровать данные
          </span>
        </label>
        <div className={styles.description}>
          Расшифровать данные после загрузки (если они были зашифрованы при сохранении)
        </div>
      </div>

      {/* Кэшировать результат */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.cacheResult !== false} // по умолчанию true
            onChange={(e) => onChange('cacheResult', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Кэшировать результат
          </span>
        </label>
        <div className={styles.description}>
          Сохранить загруженные данные в кэше для быстрого доступа
        </div>
      </div>

      {/* Время кэша */}
      {formData.cacheResult !== false && (
        <div className={styles.field}>
          <label htmlFor="cacheTime" className={styles.label}>
            Время кэширования (минуты)
          </label>
          <input
            id="cacheTime"
            type="number"
            min="1"
            max="1440"
            value={formData.cacheTime || 30}
            onChange={(e) => onChange('cacheTime', parseInt(e.target.value) || 30)}
            className={styles.input}
            disabled={disabled}
          />
          <div className={styles.description}>
            Время хранения данных в кэше (от 1 до 1440 минут)
          </div>
        </div>
      )}

      {/* Обновлять при каждом запросе */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.alwaysRefresh || false}
            onChange={(e) => onChange('alwaysRefresh', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Всегда обновлять данные
          </span>
        </label>
        <div className={styles.description}>
          Игнорировать кэш и всегда загружать свежие данные из хранилища
        </div>
      </div>

      {/* Обработка ошибок */}
      <div className={styles.field}>
        <label htmlFor="errorHandling" className={styles.label}>
          Обработка ошибок
        </label>
        <select
          id="errorHandling"
          value={formData.errorHandling || 'use_default'}
          onChange={(e) => onChange('errorHandling', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          <option value="use_default">Использовать значение по умолчанию</option>
          <option value="throw_error">Выбросить ошибку</option>
          <option value="return_null">Вернуть null</option>
          <option value="skip_node">Пропустить узел</option>
        </select>
        <div className={styles.description}>
          Что делать, если данные не найдены или произошла ошибка
        </div>
      </div>

      {/* Пример загрузки */}
      <div className={styles.field}>
        <label className={styles.label}>Пример загрузки</label>
        <div className={styles.loadExample}>
          <div className={styles.exampleCase}>
            <strong>Ключ:</strong> {formData.key || 'user_data'}
            <br />
            <strong>Хранилище:</strong> {selectedStorage?.label}
            <br />
            <strong>Контекст:</strong> {formData.contextKey || formData.key || 'loaded_data'}
            {formData.defaultValue && (
              <>
                <br />
                <strong>По умолчанию:</strong> "{formData.defaultValue}"
              </>
            )}
            {formData.decrypt && (
              <>
                <br />
                <strong>Расшифровка:</strong> Включена
              </>
            )}
            {formData.cacheResult !== false && (
              <>
                <br />
                <strong>Кэш:</strong> {formData.cacheTime || 30} минут
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadDataForm;