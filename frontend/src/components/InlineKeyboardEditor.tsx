import React, { useState, useEffect } from 'react';
import { InlineKeyboard, InlineButton, ValidationResult } from '../types/Buttons';
import { inlineKeyboardValidator } from '../utils/InlineKeyboardValidator';
import { InlineButtonEditor } from './InlineButtonEditor';
import styles from './InlineKeyboardEditor.module.css';

interface InlineKeyboardEditorProps {
  keyboard: InlineKeyboard;
  onChange: (keyboard: InlineKeyboard) => void;
  disabled?: boolean;
}

/**
 * Компонент для редактирования инлайн-клавиатуры
 * Поддерживает drag & drop, валидацию и предпросмотр
 */
export const InlineKeyboardEditor: React.FC<InlineKeyboardEditorProps> = ({
  keyboard,
  onChange,
  disabled = false
}) => {
  const [validationResult, setValidationResult] = useState<ValidationResult>({ valid: true, errors: [], warnings: [] });
  const [editingButton, setEditingButton] = useState<InlineButton | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [draggedButton, setDraggedButton] = useState<{ button: InlineButton; rowIndex: number; colIndex: number } | null>(null);

  // Валидация при изменении клавиатуры
  useEffect(() => {
    const result = inlineKeyboardValidator.validate(keyboard);
    setValidationResult(result);
  }, [keyboard]);

  /**
   * Добавление новой кнопки
   */
  const handleAddButton = () => {
    if (disabled) return;
    
    // Проверяем, можно ли добавить кнопку
    if (!inlineKeyboardValidator.canAddButtonToKeyboard(keyboard)) {
      alert('Достигнуто максимальное количество кнопок (100)');
      return;
    }

    setEditingButton(null);
    setIsEditorOpen(true);
  };

  /**
   * Редактирование существующей кнопки
   */
  const handleEditButton = (button: InlineButton) => {
    if (disabled) return;
    
    setEditingButton(button);
    setIsEditorOpen(true);
  };

  /**
   * Сохранение кнопки (создание или обновление)
   */
  const handleSaveButton = (button: InlineButton) => {
    const newKeyboard = { ...keyboard };

    if (editingButton) {
      // Обновление существующей кнопки
      newKeyboard.rows = newKeyboard.rows.map(row =>
        row.map(btn => btn.id === editingButton.id ? button : btn)
      );
    } else {
      // Добавление новой кнопки в последний ряд или создание нового ряда
      if (newKeyboard.rows.length === 0) {
        newKeyboard.rows = [[button]];
      } else {
        const lastRow = newKeyboard.rows[newKeyboard.rows.length - 1];
        if (inlineKeyboardValidator.canAddButtonToRow(lastRow)) {
          lastRow.push(button);
        } else {
          newKeyboard.rows.push([button]);
        }
      }
    }

    onChange(newKeyboard);
    setIsEditorOpen(false);
    setEditingButton(null);
  };

  /**
   * Удаление кнопки
   */
  const handleDeleteButton = (buttonId: string) => {
    if (disabled) return;
    
    const newKeyboard = { ...keyboard };
    newKeyboard.rows = newKeyboard.rows
      .map(row => row.filter(btn => btn.id !== buttonId))
      .filter(row => row.length > 0); // Удаляем пустые ряды

    onChange(newKeyboard);
  };

  /**
   * Добавление нового ряда
   */
  const handleAddRow = () => {
    if (disabled) return;
    
    const newKeyboard = { ...keyboard };
    newKeyboard.rows.push([]);
    onChange(newKeyboard);
  };

  /**
   * Удаление ряда
   */
  const handleDeleteRow = (rowIndex: number) => {
    if (disabled) return;
    
    const newKeyboard = { ...keyboard };
    newKeyboard.rows.splice(rowIndex, 1);
    onChange(newKeyboard);
  };

  /**
   * Начало перетаскивания кнопки
   */
  const handleDragStart = (e: React.DragEvent, button: InlineButton, rowIndex: number, colIndex: number) => {
    if (disabled) return;
    
    setDraggedButton({ button, rowIndex, colIndex });
    e.dataTransfer.effectAllowed = 'move';
  };

  /**
   * Обработка drop кнопки
   */
  const handleDrop = (e: React.DragEvent, targetRowIndex: number, targetColIndex?: number) => {
    e.preventDefault();
    
    if (!draggedButton || disabled) return;

    const { button, rowIndex: sourceRowIndex, colIndex: sourceColIndex } = draggedButton;
    
    // Если перетаскиваем в то же место, ничего не делаем
    if (sourceRowIndex === targetRowIndex && sourceColIndex === targetColIndex) {
      setDraggedButton(null);
      return;
    }

    const newKeyboard = { ...keyboard };
    
    // Удаляем кнопку из исходного места
    newKeyboard.rows[sourceRowIndex].splice(sourceColIndex, 1);
    
    // Добавляем кнопку в новое место
    if (targetColIndex !== undefined) {
      // Вставка в конкретную позицию в ряду
      newKeyboard.rows[targetRowIndex].splice(targetColIndex, 0, button);
    } else {
      // Добавление в конец ряда
      newKeyboard.rows[targetRowIndex].push(button);
    }
    
    // Удаляем пустые ряды
    newKeyboard.rows = newKeyboard.rows.filter(row => row.length > 0);
    
    onChange(newKeyboard);
    setDraggedButton(null);
  };

  /**
   * Разрешение drop
   */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  /**
   * Рендер кнопки
   */
  const renderButton = (button: InlineButton, rowIndex: number, colIndex: number) => {
    const buttonErrors = validationResult.errors.filter(e => e.buttonId === button.id);
    const hasErrors = buttonErrors.length > 0;

    return (
      <div
        key={button.id}
        className={`${styles.button} ${hasErrors ? styles.buttonError : ''} ${disabled ? styles.disabled : ''}`}
        draggable={!disabled}
        onDragStart={(e) => handleDragStart(e, button, rowIndex, colIndex)}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
        onClick={() => handleEditButton(button)}
        title={hasErrors ? buttonErrors.map(e => e.message).join(', ') : button.text}
      >
        <div className={styles.buttonText}>{button.text || 'Без текста'}</div>
        <div className={styles.buttonType}>{button.type}</div>
        <button
          className={styles.deleteButton}
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteButton(button.id);
          }}
          disabled={disabled}
        >
          ×
        </button>
      </div>
    );
  };

  /**
   * Рендер ряда кнопок
   */
  const renderRow = (row: InlineButton[], rowIndex: number) => {
    const rowErrors = validationResult.errors.filter(e => e.rowIndex === rowIndex && !e.buttonId);
    const hasRowErrors = rowErrors.length > 0;

    return (
      <div
        key={rowIndex}
        className={`${styles.row} ${hasRowErrors ? styles.rowError : ''}`}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, rowIndex)}
      >
        <div className={styles.rowHeader}>
          <span className={styles.rowLabel}>Ряд {rowIndex + 1}</span>
          <button
            className={styles.deleteRowButton}
            onClick={() => handleDeleteRow(rowIndex)}
            disabled={disabled}
            title="Удалить ряд"
          >
            🗑️
          </button>
        </div>
        
        <div className={styles.rowButtons}>
          {row.map((button, colIndex) => renderButton(button, rowIndex, colIndex))}
          
          {/* Кнопка добавления в ряд */}
          {!disabled && inlineKeyboardValidator.canAddButtonToRow(row) && (
            <button
              className={styles.addButtonToRow}
              onClick={() => handleAddButton()}
              title="Добавить кнопку в ряд"
            >
              +
            </button>
          )}
        </div>
        
        {hasRowErrors && (
          <div className={styles.rowErrors}>
            {rowErrors.map((error, index) => (
              <div key={index} className={styles.errorMessage}>
                {error.message}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Инлайн-клавиатура</h3>
        <div className={styles.headerActions}>
          {!disabled && (
            <>
              <button
                className={styles.addButton}
                onClick={() => handleAddButton()}
                disabled={!inlineKeyboardValidator.canAddButtonToKeyboard(keyboard)}
              >
                Добавить кнопку
              </button>
              <button
                className={styles.addRowButton}
                onClick={handleAddRow}
              >
                Добавить ряд
              </button>
            </>
          )}
        </div>
      </div>

      {/* Статистика клавиатуры */}
      <div className={styles.stats}>
        <span>Рядов: {keyboard.rows.length}</span>
        <span>Кнопок: {keyboard.rows.flat().length}</span>
        <span className={validationResult.valid ? styles.valid : styles.invalid}>
          {validationResult.valid ? '✓ Валидна' : '✗ Есть ошибки'}
        </span>
      </div>

      {/* Ошибки валидации */}
      {(validationResult.errors.length > 0 || validationResult.warnings.length > 0) && (
        <div className={styles.validation}>
          {validationResult.errors.map((error, index) => (
            <div key={index} className={styles.error}>
              {error.message}
            </div>
          ))}
          {validationResult.warnings.map((warning, index) => (
            <div key={index} className={styles.warning}>
              {warning.message}
            </div>
          ))}
        </div>
      )}

      {/* Клавиатура */}
      <div className={styles.keyboard}>
        {keyboard.rows.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Клавиатура пуста</p>
            {!disabled && (
              <button
                className={styles.addFirstButton}
                onClick={() => handleAddButton()}
              >
                Добавить первую кнопку
              </button>
            )}
          </div>
        ) : (
          keyboard.rows.map((row, rowIndex) => renderRow(row, rowIndex))
        )}
      </div>

      {/* Редактор кнопки */}
      <InlineButtonEditor
        button={editingButton || undefined}
        onSave={handleSaveButton}
        onCancel={() => {
          setIsEditorOpen(false);
          setEditingButton(null);
        }}
        isOpen={isEditorOpen}
      />
    </div>
  );
};