import React, { useState } from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Проверка пользователя"
 * Специализированная форма для настройки проверки прав и ролей пользователя
 */
const UserConditionForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  const [whitelistInput, setWhitelistInput] = useState('');

  const checkTypes = [
    { value: 'is_admin', label: 'Администратор', description: 'Проверить, является ли пользователь администратором чата' },
    { value: 'user_id', label: 'ID пользователя', description: 'Проверить конкретный ID пользователя' },
    { value: 'username', label: 'Имя пользователя', description: 'Проверить username пользователя' },
    { value: 'is_bot', label: 'Бот', description: 'Проверить, является ли отправитель ботом' },
    { value: 'in_whitelist', label: 'В белом списке', description: 'Проверить, находится ли пользователь в белом списке' },
    { value: 'is_creator', label: 'Создатель чата', description: 'Проверить, является ли пользователь создателем чата' },
    { value: 'has_premium', label: 'Telegram Premium', description: 'Проверить наличие подписки Telegram Premium' }
  ];

  const selectedCheckType = checkTypes.find(type => type.value === (formData.checkType || 'is_admin'));

  // Добавить пользователя в белый список
  const addToWhitelist = () => {
    if (!whitelistInput.trim()) return;
    
    const currentWhitelist = formData.whitelist || [];
    const newWhitelist = [...currentWhitelist, whitelistInput.trim()];
    onChange('whitelist', newWhitelist);
    setWhitelistInput('');
  };

  // Удалить пользователя из белого списка
  const removeFromWhitelist = (index: number) => {
    const currentWhitelist = formData.whitelist || [];
    const newWhitelist = currentWhitelist.filter((_: any, i: number) => i !== index);
    onChange('whitelist', newWhitelist);
  };

  return (
    <div className={styles.nodeForm}>
      {/* Тип проверки */}
      <div className={styles.field}>
        <label htmlFor="checkType" className={styles.label}>
          Тип проверки
          <span className={styles.required}>*</span>
        </label>
        <select
          id="checkType"
          value={formData.checkType || 'is_admin'}
          onChange={(e) => onChange('checkType', e.target.value)}
          className={styles.select}
          disabled={disabled}
          required
        >
          {checkTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <div className={styles.description}>
          {selectedCheckType?.description}
        </div>
      </div>

      {/* Значение для сравнения (для user_id и username) */}
      {['user_id', 'username'].includes(formData.checkType || 'is_admin') && (
        <div className={styles.field}>
          <label htmlFor="value" className={styles.label}>
            {formData.checkType === 'user_id' ? 'ID пользователя' : 'Имя пользователя'}
            <span className={styles.required}>*</span>
          </label>
          <input
            id="value"
            type={formData.checkType === 'user_id' ? 'number' : 'text'}
            value={formData.value || ''}
            onChange={(e) => onChange('value', e.target.value)}
            placeholder={
              formData.checkType === 'user_id' 
                ? '123456789' 
                : '@username или username'
            }
            className={styles.input}
            disabled={disabled}
            required
          />
          <div className={styles.description}>
            {formData.checkType === 'user_id' 
              ? 'Уникальный числовой ID пользователя в Telegram'
              : 'Username пользователя (с @ или без)'
            }
          </div>
        </div>
      )}

      {/* Белый список пользователей */}
      {formData.checkType === 'in_whitelist' && (
        <div className={styles.field}>
          <label className={styles.label}>
            Белый список пользователей
            <span className={styles.required}>*</span>
          </label>
          
          {/* Добавление в белый список */}
          <div className={styles.whitelistInput}>
            <input
              type="text"
              value={whitelistInput}
              onChange={(e) => setWhitelistInput(e.target.value)}
              placeholder="ID или username пользователя"
              className={styles.input}
              disabled={disabled}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addToWhitelist();
                }
              }}
            />
            <button
              type="button"
              onClick={addToWhitelist}
              className={styles.addButton}
              disabled={disabled || !whitelistInput.trim()}
            >
              Добавить
            </button>
          </div>

          {/* Список пользователей */}
          <div className={styles.whitelistItems}>
            {(formData.whitelist || []).map((user: string, index: number) => (
              <div key={index} className={styles.whitelistItem}>
                <span className={styles.whitelistUser}>{user}</span>
                <button
                  type="button"
                  onClick={() => removeFromWhitelist(index)}
                  className={styles.removeButton}
                  disabled={disabled}
                  title="Удалить из списка"
                >
                  ✕
                </button>
              </div>
            ))}
            {(!formData.whitelist || formData.whitelist.length === 0) && (
              <div className={styles.emptyWhitelist}>
                Белый список пуст. Добавьте пользователей выше.
              </div>
            )}
          </div>

          <div className={styles.description}>
            Добавьте ID пользователей (123456789) или username (@username)
          </div>
        </div>
      )}

      {/* Инвертировать результат */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.invert || false}
            onChange={(e) => onChange('invert', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Инвертировать результат
          </span>
        </label>
        <div className={styles.description}>
          Изменить результат проверки на противоположный (НЕ администратор, НЕ в списке и т.д.)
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
          Сохранить результат проверки для повторного использования в рамках сессии
        </div>
      </div>

      {/* Время кэша (если включено кэширование) */}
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
            value={formData.cacheTime || 60}
            onChange={(e) => onChange('cacheTime', parseInt(e.target.value) || 60)}
            className={styles.input}
            disabled={disabled}
          />
          <div className={styles.description}>
            Время хранения результата проверки в кэше (от 1 до 1440 минут)
          </div>
        </div>
      )}

      {/* Пример использования */}
      <div className={styles.field}>
        <label className={styles.label}>Пример использования</label>
        <div className={styles.conditionExample}>
          <div className={styles.exampleCase}>
            <strong>Проверка:</strong> {selectedCheckType?.label}
            {formData.value && (
              <>
                <br />
                <strong>Значение:</strong> {formData.value}
              </>
            )}
            {formData.whitelist && formData.whitelist.length > 0 && (
              <>
                <br />
                <strong>Белый список:</strong> {formData.whitelist.join(', ')}
              </>
            )}
            {formData.invert && (
              <>
                <br />
                <strong>Инверсия:</strong> Да (результат будет противоположным)
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserConditionForm;