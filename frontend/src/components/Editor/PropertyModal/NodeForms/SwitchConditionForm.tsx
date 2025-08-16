import React, { useState } from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

interface SwitchCase {
  id: string;
  type: 'equals' | 'contains' | 'regex' | 'range';
  value: string;
  min?: number;
  max?: number;
  label: string;
}

/**
 * Форма для узла "Множественный выбор"
 * Специализированная форма для настройки ветвления по нескольким условиям
 */
const SwitchConditionForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  const [cases, setCases] = useState<SwitchCase[]>(() => {
    if (formData.cases && Array.isArray(formData.cases)) {
      return formData.cases.map((caseItem: any, index: number) => ({
        id: caseItem.id || `case_${index}`,
        type: caseItem.type || 'equals',
        value: caseItem.value || '',
        min: caseItem.min,
        max: caseItem.max,
        label: caseItem.label || `Случай ${index + 1}`
      }));
    }
    return [
      { id: 'case_0', type: 'equals' as const, value: '', label: 'Случай 1' }
    ];
  });

  const inputSources = [
    { value: 'message_text', label: 'Текст сообщения', description: 'Проверять текст входящего сообщения' },
    { value: 'user_input', label: 'Ввод пользователя', description: 'Проверять данные, введенные пользователем' },
    { value: 'context', label: 'Значение из контекста', description: 'Проверять значение из контекста выполнения' },
    { value: 'user_id', label: 'ID пользователя', description: 'Проверять ID пользователя' },
    { value: 'chat_type', label: 'Тип чата', description: 'Проверять тип чата (private, group, supergroup)' }
  ];

  const caseTypes = [
    { value: 'equals', label: 'Равно', description: 'Точное совпадение' },
    { value: 'contains', label: 'Содержит', description: 'Содержит подстроку' },
    { value: 'regex', label: 'Регулярное выражение', description: 'Соответствует регулярному выражению' },
    { value: 'range', label: 'Диапазон чисел', description: 'Число в указанном диапазоне' }
  ];

  // Обновить formData при изменении случаев
  const updateFormData = (newCases: SwitchCase[]) => {
    setCases(newCases);
    onChange('cases', newCases);
  };

  // Добавить новый случай
  const addCase = () => {
    const newCases = [...cases, {
      id: `case_${cases.length}`,
      type: 'equals' as const,
      value: '',
      label: `Случай ${cases.length + 1}`
    }];
    updateFormData(newCases);
  };

  // Удалить случай
  const removeCase = (index: number) => {
    if (cases.length > 1) {
      const newCases = cases.filter((_, i) => i !== index);
      updateFormData(newCases);
    }
  };

  // Обновить случай
  const updateCase = (index: number, field: keyof SwitchCase, value: any) => {
    const newCases = [...cases];
    newCases[index] = { ...newCases[index], [field]: value };
    updateFormData(newCases);
  };

  const selectedInputSource = inputSources.find(source => source.value === (formData.inputSource || 'message_text'));

  return (
    <div className={styles.nodeForm}>
      {/* Источник данных для проверки */}
      <div className={styles.field}>
        <label htmlFor="inputSource" className={styles.label}>
          Источник данных для проверки
          <span className={styles.required}>*</span>
        </label>
        <select
          id="inputSource"
          value={formData.inputSource || 'message_text'}
          onChange={(e) => onChange('inputSource', e.target.value)}
          className={styles.select}
          disabled={disabled}
          required
        >
          {inputSources.map((source) => (
            <option key={source.value} value={source.value}>
              {source.label}
            </option>
          ))}
        </select>
        <div className={styles.description}>
          {selectedInputSource?.description}
        </div>
      </div>

      {/* Ключ контекста (если источник = context) */}
      {formData.inputSource === 'context' && (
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
            placeholder="variable_name"
            className={styles.input}
            disabled={disabled}
            required
          />
          <div className={styles.description}>
            Название переменной в контексте для проверки
          </div>
        </div>
      )}

      {/* Случаи для проверки */}
      <div className={styles.field}>
        <label className={styles.label}>
          Случаи для проверки
          <span className={styles.required}>*</span>
        </label>
        
        <div className={styles.switchCases}>
          {cases.map((caseItem, index) => (
            <div key={caseItem.id} className={styles.switchCase}>
              <div className={styles.caseHeader}>
                <span className={styles.caseLabel}>Случай {index + 1}</span>
                {cases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCase(index)}
                    className={styles.removeCaseButton}
                    disabled={disabled}
                    title="Удалить случай"
                  >
                    🗑️
                  </button>
                )}
              </div>
              
              <div className={styles.caseFields}>
                {/* Название случая */}
                <div className={styles.caseField}>
                  <label className={styles.caseFieldLabel}>Название</label>
                  <input
                    type="text"
                    value={caseItem.label}
                    onChange={(e) => updateCase(index, 'label', e.target.value)}
                    placeholder={`Случай ${index + 1}`}
                    className={styles.caseInput}
                    disabled={disabled}
                  />
                </div>

                {/* Тип проверки */}
                <div className={styles.caseField}>
                  <label className={styles.caseFieldLabel}>Тип проверки</label>
                  <select
                    value={caseItem.type}
                    onChange={(e) => updateCase(index, 'type', e.target.value)}
                    className={styles.caseSelect}
                    disabled={disabled}
                  >
                    {caseTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Значение для проверки (не для range) */}
                {caseItem.type !== 'range' && (
                  <div className={styles.caseField}>
                    <label className={styles.caseFieldLabel}>
                      {caseItem.type === 'regex' ? 'Регулярное выражение' : 'Значение'}
                    </label>
                    <input
                      type="text"
                      value={caseItem.value}
                      onChange={(e) => updateCase(index, 'value', e.target.value)}
                      placeholder={
                        caseItem.type === 'regex' 
                          ? '^[0-9]+$' 
                          : caseItem.type === 'contains'
                          ? 'подстрока'
                          : 'точное значение'
                      }
                      className={styles.caseInput}
                      disabled={disabled}
                    />
                  </div>
                )}

                {/* Диапазон (для range) */}
                {caseItem.type === 'range' && (
                  <>
                    <div className={styles.caseField}>
                      <label className={styles.caseFieldLabel}>Минимум</label>
                      <input
                        type="number"
                        value={caseItem.min || ''}
                        onChange={(e) => updateCase(index, 'min', parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        className={styles.caseInput}
                        disabled={disabled}
                      />
                    </div>
                    <div className={styles.caseField}>
                      <label className={styles.caseFieldLabel}>Максимум</label>
                      <input
                        type="number"
                        value={caseItem.max || ''}
                        onChange={(e) => updateCase(index, 'max', parseFloat(e.target.value) || 100)}
                        placeholder="100"
                        className={styles.caseInput}
                        disabled={disabled}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          {/* Добавить новый случай */}
          <button
            type="button"
            onClick={addCase}
            className={styles.addCaseButton}
            disabled={disabled}
          >
            + Добавить случай
          </button>
        </div>
      </div>

      {/* Случай по умолчанию */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.hasDefaultCase || false}
            onChange={(e) => onChange('hasDefaultCase', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Добавить случай по умолчанию
          </span>
        </label>
        <div className={styles.description}>
          Выполнить действие, если ни один из случаев не подошел
        </div>
      </div>

      {/* Название случая по умолчанию */}
      {formData.hasDefaultCase && (
        <div className={styles.field}>
          <label htmlFor="defaultCaseLabel" className={styles.label}>
            Название случая по умолчанию
          </label>
          <input
            id="defaultCaseLabel"
            type="text"
            value={formData.defaultCaseLabel || 'По умолчанию'}
            onChange={(e) => onChange('defaultCaseLabel', e.target.value)}
            placeholder="По умолчанию"
            className={styles.input}
            disabled={disabled}
          />
        </div>
      )}

      {/* Учитывать регистр */}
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
          Различать заглавные и строчные буквы при проверке (для текстовых условий)
        </div>
      </div>

      {/* Предпросмотр логики */}
      <div className={styles.field}>
        <label className={styles.label}>Предпросмотр логики</label>
        <div className={styles.switchPreview}>
          <div className={styles.previewSource}>
            <strong>Источник:</strong> {selectedInputSource?.label}
            {formData.contextKey && ` (${formData.contextKey})`}
          </div>
          <div className={styles.previewCases}>
            {cases.map((caseItem, index) => (
              <div key={caseItem.id} className={styles.previewCase}>
                <strong>Случай {index + 1}:</strong> {caseItem.label}
                <br />
                <span className={styles.previewCondition}>
                  {caseItem.type === 'range' 
                    ? `от ${caseItem.min} до ${caseItem.max}`
                    : `${caseTypes.find(t => t.value === caseItem.type)?.label} "${caseItem.value}"`
                  }
                </span>
              </div>
            ))}
            {formData.hasDefaultCase && (
              <div className={styles.previewCase}>
                <strong>По умолчанию:</strong> {formData.defaultCaseLabel || 'По умолчанию'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwitchConditionForm;