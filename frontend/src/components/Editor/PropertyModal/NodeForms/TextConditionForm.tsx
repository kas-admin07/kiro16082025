import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Проверка текста"
 * Специализированная форма для настройки условий проверки текста
 */
const TextConditionForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  const conditionTypes = [
    { value: 'contains', label: 'Содержит', description: 'Текст содержит указанную строку' },
    { value: 'equals', label: 'Равно', description: 'Текст точно совпадает с указанной строкой' },
    { value: 'starts_with', label: 'Начинается с', description: 'Текст начинается с указанной строки' },
    { value: 'ends_with', label: 'Заканчивается на', description: 'Текст заканчивается указанной строкой' },
    { value: 'regex', label: 'Регулярное выражение', description: 'Текст соответствует регулярному выражению' },
    { value: 'length', label: 'Длина текста', description: 'Проверка длины текста' },
    { value: 'empty', label: 'Пустой текст', description: 'Проверка на пустое сообщение' }
  ];

  const selectedCondition = conditionTypes.find(type => type.value === (formData.condition || 'contains'));

  return (
    <div className={styles.nodeForm}>
      {/* Тип условия */}
      <div className={styles.field}>
        <label htmlFor="condition" className={styles.label}>
          Тип проверки
          <span className={styles.required}>*</span>
        </label>
        <select
          id="condition"
          value={formData.condition || 'contains'}
          onChange={(e) => onChange('condition', e.target.value)}
          className={styles.select}
          disabled={disabled}
          required
        >
          {conditionTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <div className={styles.description}>
          {selectedCondition?.description}
        </div>
      </div>

      {/* Текст для поиска (не показываем для empty и length) */}
      {!['empty', 'length'].includes(formData.condition || 'contains') && (
        <div className={styles.field}>
          <label htmlFor="searchText" className={styles.label}>
            {formData.condition === 'regex' ? 'Регулярное выражение' : 'Искомый текст'}
            <span className={styles.required}>*</span>
          </label>
          <input
            id="searchText"
            type="text"
            value={formData.searchText || ''}
            onChange={(e) => onChange('searchText', e.target.value)}
            placeholder={
              formData.condition === 'regex' 
                ? '^[0-9]+$' 
                : 'Текст для поиска'
            }
            className={styles.input}
            disabled={disabled}
            required
          />
          <div className={styles.description}>
            {formData.condition === 'regex' 
              ? 'Введите регулярное выражение для проверки текста'
              : 'Текст, который будет искаться в сообщении пользователя'
            }
          </div>
        </div>
      )}

      {/* Настройки для проверки длины */}
      {formData.condition === 'length' && (
        <>
          <div className={styles.field}>
            <label htmlFor="lengthOperator" className={styles.label}>
              Оператор сравнения
            </label>
            <select
              id="lengthOperator"
              value={formData.lengthOperator || 'equals'}
              onChange={(e) => onChange('lengthOperator', e.target.value)}
              className={styles.select}
              disabled={disabled}
            >
              <option value="equals">Равно</option>
              <option value="greater">Больше</option>
              <option value="less">Меньше</option>
              <option value="greater_equal">Больше или равно</option>
              <option value="less_equal">Меньше или равно</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="lengthValue" className={styles.label}>
              Значение длины
              <span className={styles.required}>*</span>
            </label>
            <input
              id="lengthValue"
              type="number"
              min="0"
              value={formData.lengthValue || ''}
              onChange={(e) => onChange('lengthValue', parseInt(e.target.value) || 0)}
              placeholder="0"
              className={styles.input}
              disabled={disabled}
              required
            />
            <div className={styles.description}>
              Количество символов для сравнения
            </div>
          </div>
        </>
      )}

      {/* Учитывать регистр (не для empty и length) */}
      {!['empty', 'length'].includes(formData.condition || 'contains') && (
        <div className={styles.field}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={formData.caseSensitive || false}
              onChange={(e) => onChange('caseSensitive', e.target.checked)}
              className={styles.checkbox}
              disabled={disabled}
            />
            <span className={styles.checkboxText}>
              Учитывать регистр
            </span>
          </label>
          <div className={styles.description}>
            Различать заглавные и строчные буквы при проверке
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
          Изменить результат проверки на противоположный (НЕ содержит, НЕ равно и т.д.)
        </div>
      </div>

      {/* Обрезать пробелы */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.trimSpaces !== false} // по умолчанию true
            onChange={(e) => onChange('trimSpaces', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Обрезать пробелы
          </span>
        </label>
        <div className={styles.description}>
          Удалить пробелы в начале и конце текста перед проверкой
        </div>
      </div>

      {/* Пример проверки */}
      {formData.searchText && !['empty', 'length'].includes(formData.condition || 'contains') && (
        <div className={styles.field}>
          <label className={styles.label}>Пример проверки</label>
          <div className={styles.conditionExample}>
            <div className={styles.exampleCase}>
              <strong>Текст:</strong> "Привет, как дела?"
              <br />
              <strong>Условие:</strong> {selectedCondition?.label.toLowerCase()} "{formData.searchText}"
              {formData.caseSensitive && ' (с учетом регистра)'}
              <br />
              <strong>Результат:</strong> 
              <span className={styles.exampleResult}>
                {getExampleResult(formData, "Привет, как дела?")}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Вспомогательная функция для примера результата
function getExampleResult(formData: any, testText: string): string {
  const { condition, searchText, caseSensitive, invert } = formData;
  
  if (!searchText) return '—';
  
  const text = caseSensitive ? testText : testText.toLowerCase();
  const search = caseSensitive ? searchText : searchText.toLowerCase();
  
  let result = false;
  
  switch (condition) {
    case 'contains':
      result = text.includes(search);
      break;
    case 'equals':
      result = text === search;
      break;
    case 'starts_with':
      result = text.startsWith(search);
      break;
    case 'ends_with':
      result = text.endsWith(search);
      break;
    case 'regex':
      try {
        const regex = new RegExp(searchText, caseSensitive ? '' : 'i');
        result = regex.test(testText);
      } catch {
        return 'Ошибка в регулярном выражении';
      }
      break;
    default:
      result = text.includes(search);
  }
  
  if (invert) result = !result;
  
  return result ? '✅ Истина' : '❌ Ложь';
}

export default TextConditionForm;