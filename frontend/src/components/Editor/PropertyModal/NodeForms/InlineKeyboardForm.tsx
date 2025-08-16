import React, { useState } from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

interface KeyboardButton {
  text: string;
  callback?: string;
  url?: string;
  type: 'callback' | 'url';
}

interface KeyboardRow {
  buttons: KeyboardButton[];
}

/**
 * Форма для узла "Инлайн клавиатура"
 * Специализированная форма с интерфейсом для управления кнопками
 */
const InlineKeyboardForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  // Инициализируем кнопки из formData или создаем пустую структуру
  const [rows, setRows] = useState<KeyboardRow[]>(() => {
    if (formData.buttons && Array.isArray(formData.buttons)) {
      return formData.buttons.map((row: any[]) => ({
        buttons: row.map((btn: any) => ({
          text: btn.text || '',
          callback: btn.callback || btn.text?.toLowerCase() || '',
          url: btn.url || '',
          type: btn.url ? 'url' : 'callback'
        }))
      }));
    }
    return [{ buttons: [{ text: '', callback: '', url: '', type: 'callback' }] }];
  });

  // Обновляем formData при изменении кнопок
  const updateFormData = (newRows: KeyboardRow[]) => {
    setRows(newRows);
    const buttonsData = newRows.map(row => 
      row.buttons.map(btn => ({
        text: btn.text,
        ...(btn.type === 'url' ? { url: btn.url } : { callback: btn.callback })
      }))
    );
    onChange('buttons', buttonsData);
  };

  // Добавить кнопку в ряд
  const addButton = (rowIndex: number) => {
    const newRows = [...rows];
    newRows[rowIndex].buttons.push({
      text: '',
      callback: '',
      url: '',
      type: 'callback' as const
    });
    updateFormData(newRows);
  };

  // Удалить кнопку из ряда
  const removeButton = (rowIndex: number, buttonIndex: number) => {
    const newRows = [...rows];
    if (newRows[rowIndex].buttons.length > 1) {
      newRows[rowIndex].buttons.splice(buttonIndex, 1);
      updateFormData(newRows);
    }
  };

  // Добавить новый ряд
  const addRow = () => {
    const newRows: KeyboardRow[] = [...rows, { buttons: [{ text: '', callback: '', url: '', type: 'callback' as const }] }];
    updateFormData(newRows);
  };

  // Удалить ряд
  const removeRow = (rowIndex: number) => {
    if (rows.length > 1) {
      const newRows = rows.filter((_, index) => index !== rowIndex);
      updateFormData(newRows);
    }
  };

  // Обновить кнопку
  const updateButton = (rowIndex: number, buttonIndex: number, field: keyof KeyboardButton, value: any) => {
    const newRows = [...rows];
    newRows[rowIndex].buttons[buttonIndex] = {
      ...newRows[rowIndex].buttons[buttonIndex],
      [field]: value
    };
    updateFormData(newRows);
  };

  return (
    <div className={styles.nodeForm}>
      <div className={styles.field}>
        <label className={styles.label}>
          Кнопки клавиатуры
          <span className={styles.required}>*</span>
        </label>
        
        <div className={styles.keyboardBuilder}>
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className={styles.keyboardRow}>
              <div className={styles.rowHeader}>
                <span className={styles.rowLabel}>Ряд {rowIndex + 1}</span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(rowIndex)}
                    className={styles.removeRowButton}
                    disabled={disabled}
                    title="Удалить ряд"
                  >
                    🗑️
                  </button>
                )}
              </div>
              
              <div className={styles.buttonsInRow}>
                {row.buttons.map((button, buttonIndex) => (
                  <div key={buttonIndex} className={styles.buttonEditor}>
                    <div className={styles.buttonFields}>
                      {/* Текст кнопки */}
                      <div className={styles.buttonField}>
                        <label className={styles.buttonFieldLabel}>Текст</label>
                        <input
                          type="text"
                          value={button.text}
                          onChange={(e) => updateButton(rowIndex, buttonIndex, 'text', e.target.value)}
                          placeholder="Текст кнопки"
                          className={styles.buttonInput}
                          disabled={disabled}
                        />
                      </div>

                      {/* Тип кнопки */}
                      <div className={styles.buttonField}>
                        <label className={styles.buttonFieldLabel}>Тип</label>
                        <select
                          value={button.type}
                          onChange={(e) => updateButton(rowIndex, buttonIndex, 'type', e.target.value)}
                          className={styles.buttonSelect}
                          disabled={disabled}
                        >
                          <option value="callback">Callback</option>
                          <option value="url">URL</option>
                        </select>
                      </div>

                      {/* Значение (callback или URL) */}
                      <div className={styles.buttonField}>
                        <label className={styles.buttonFieldLabel}>
                          {button.type === 'url' ? 'URL' : 'Callback'}
                        </label>
                        <input
                          type={button.type === 'url' ? 'url' : 'text'}
                          value={button.type === 'url' ? button.url : button.callback}
                          onChange={(e) => updateButton(
                            rowIndex, 
                            buttonIndex, 
                            button.type === 'url' ? 'url' : 'callback', 
                            e.target.value
                          )}
                          placeholder={button.type === 'url' ? 'https://example.com' : 'callback_data'}
                          className={styles.buttonInput}
                          disabled={disabled}
                        />
                      </div>
                    </div>

                    {/* Удалить кнопку */}
                    {row.buttons.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeButton(rowIndex, buttonIndex)}
                        className={styles.removeButtonButton}
                        disabled={disabled}
                        title="Удалить кнопку"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Добавить кнопку в ряд */}
              <button
                type="button"
                onClick={() => addButton(rowIndex)}
                className={styles.addButton}
                disabled={disabled}
              >
                + Добавить кнопку
              </button>
            </div>
          ))}

          {/* Добавить новый ряд */}
          <button
            type="button"
            onClick={addRow}
            className={styles.addRowButton}
            disabled={disabled}
          >
            + Добавить ряд
          </button>
        </div>

        <div className={styles.description}>
          Создайте интерактивную клавиатуру с кнопками. Callback кнопки отправляют данные боту, URL кнопки открывают ссылки.
        </div>
      </div>

      {/* Предпросмотр клавиатуры */}
      <div className={styles.field}>
        <label className={styles.label}>Предпросмотр</label>
        <div className={styles.keyboardPreview}>
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className={styles.previewRow}>
              {row.buttons.map((button, buttonIndex) => (
                <div
                  key={buttonIndex}
                  className={`${styles.previewButton} ${button.type === 'url' ? styles.urlButton : styles.callbackButton}`}
                  title={button.type === 'url' ? button.url : button.callback}
                >
                  {button.text || 'Кнопка'}
                  {button.type === 'url' && ' 🔗'}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InlineKeyboardForm;