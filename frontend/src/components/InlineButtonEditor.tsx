import React, { useState, useEffect } from 'react';
import { InlineButton, ButtonType, ValidationError } from '../types/Buttons';
import { inlineKeyboardValidator } from '../utils/InlineKeyboardValidator';
import { ButtonTypeSelector } from './ButtonTypeSelector';
import styles from './InlineButtonEditor.module.css';

interface InlineButtonEditorProps {
  button?: InlineButton;
  onSave: (button: InlineButton) => void;
  onCancel: () => void;
  isOpen: boolean;
}

/**
 * Компонент для создания и редактирования инлайн-кнопок
 * Поддерживает все типы кнопок Telegram Bot API с валидацией
 */
export const InlineButtonEditor: React.FC<InlineButtonEditorProps> = ({
  button,
  onSave,
  onCancel,
  isOpen
}) => {
  const [formData, setFormData] = useState<Partial<InlineButton>>({});
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  // Инициализация формы при открытии
  useEffect(() => {
    if (isOpen) {
      if (button) {
        setFormData({ ...button });
        setIsEditing(true);
      } else {
        setFormData({
          id: `btn_${Date.now()}`,
          text: '',
          type: 'callback_data'
        });
        setIsEditing(false);
      }
      setErrors([]);
    }
  }, [isOpen, button]);

  // Валидация при изменении данных
  useEffect(() => {
    if (formData.id && formData.text && formData.type) {
      const validationErrors = inlineKeyboardValidator.validateSingleButton(formData as InlineButton);
      setErrors(validationErrors);
    }
  }, [formData]);

  /**
   * Обработка изменения типа кнопки
   */
  const handleTypeChange = (type: ButtonType) => {
    const newFormData: Partial<InlineButton> = {
      id: formData.id,
      text: formData.text,
      type
    };

    // Очистка специфичных полей при смене типа
    setFormData(newFormData);
  };

  /**
   * Обработка изменения текста кнопки
   */
  const handleTextChange = (text: string) => {
    setFormData(prev => ({ ...prev, text }));
  };

  /**
   * Обработка изменения специфичных полей
   */
  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Сохранение кнопки
   */
  const handleSave = () => {
    if (!formData.id || !formData.text || !formData.type) {
      return;
    }

    const validationErrors = inlineKeyboardValidator.validateSingleButton(formData as InlineButton);
    const hasErrors = validationErrors.filter(e => e.type === 'error').length > 0;

    if (hasErrors) {
      setErrors(validationErrors);
      return;
    }

    onSave(formData as InlineButton);
  };

  /**
   * Рендер полей для конкретного типа кнопки
   */
  const renderTypeSpecificFields = () => {
    if (!formData.type) return null;

    switch (formData.type) {
      case 'callback_data':
        return (
          <div className={styles.field}>
            <label className={styles.label}>Callback Data</label>
            <input
              type="text"
              className={styles.input}
              value={formData.type === 'callback_data' && 'callback_data' in formData ? formData.callback_data || '' : ''}
              onChange={(e) => handleFieldChange('callback_data', e.target.value)}
              placeholder="Данные для обработки ботом"
              maxLength={64}
            />
            <div className={styles.hint}>Максимум 64 байта</div>
          </div>
        );

      case 'url':
        return (
          <div className={styles.field}>
            <label className={styles.label}>URL</label>
            <input
              type="url"
              className={styles.input}
              value={formData.type === 'url' && 'url' in formData ? formData.url || '' : ''}
              onChange={(e) => handleFieldChange('url', e.target.value)}
              placeholder="https://example.com"
            />
          </div>
        );

      case 'web_app':
        return (
          <div className={styles.field}>
            <label className={styles.label}>Web App URL</label>
            <input
              type="url"
              className={styles.input}
              value={formData.type === 'web_app' && 'web_app' in formData ? formData.web_app?.url || '' : ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                web_app: { url: e.target.value }
              }))}
              placeholder="https://webapp.example.com"
            />
          </div>
        );

      case 'login_url':
        return (
          <div className={styles.fieldGroup}>
            <div className={styles.field}>
              <label className={styles.label}>Login URL</label>
              <input
                type="url"
                className={styles.input}
                value={formData.type === 'login_url' && 'login_url' in formData ? formData.login_url?.url || '' : ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  login_url: { url: e.target.value }
                }))}
                placeholder="https://example.com/auth"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Forward Text (опционально)</label>
              <input
                type="text"
                className={styles.input}
                value={formData.type === 'login_url' && 'login_url' in formData ? formData.login_url?.forward_text || '' : ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  ...(prev.type === 'login_url' ? {
                    login_url: { 
                      url: (prev as any).login_url?.url || '',
                      ...(prev as any).login_url, 
                      forward_text: e.target.value 
                    }
                  } : {})
                }))}
                placeholder="Текст для пересылки"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Bot Username (опционально)</label>
              <input
                type="text"
                className={styles.input}
                value={formData.type === 'login_url' && 'login_url' in formData ? formData.login_url?.bot_username || '' : ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  ...(prev.type === 'login_url' ? {
                    login_url: { 
                      url: (prev as any).login_url?.url || '',
                      ...(prev as any).login_url, 
                      bot_username: e.target.value 
                    }
                  } : {})
                }))}
                placeholder="@botusername"
              />
            </div>
          </div>
        );

      case 'switch_inline_query':
        return (
          <div className={styles.field}>
            <label className={styles.label}>Inline Query</label>
            <input
              type="text"
              className={styles.input}
              value={formData.type === 'switch_inline_query' && 'switch_inline_query' in formData ? formData.switch_inline_query || '' : ''}
              onChange={(e) => handleFieldChange('switch_inline_query', e.target.value)}
              placeholder="Текст запроса (может быть пустым)"
            />
          </div>
        );

      case 'switch_inline_query_current_chat':
        return (
          <div className={styles.field}>
            <label className={styles.label}>Inline Query (текущий чат)</label>
            <input
              type="text"
              className={styles.input}
              value={formData.type === 'switch_inline_query_current_chat' && 'switch_inline_query_current_chat' in formData ? formData.switch_inline_query_current_chat || '' : ''}
              onChange={(e) => handleFieldChange('switch_inline_query_current_chat', e.target.value)}
              placeholder="Текст запроса (может быть пустым)"
            />
          </div>
        );

      case 'pay':
        return (
          <div className={styles.field}>
            <div className={styles.payInfo}>
              <strong>Платежная кнопка</strong>
              <p>Используется только в сообщениях с invoice. Поле pay автоматически устанавливается в true.</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>{isEditing ? 'Редактировать кнопку' : 'Создать кнопку'}</h3>
          <button className={styles.closeButton} onClick={onCancel}>×</button>
        </div>

        <div className={styles.content}>
          {/* Выбор типа кнопки */}
          <ButtonTypeSelector
            selectedType={formData.type || 'callback_data'}
            onTypeChange={handleTypeChange}
          />

          {/* Текст кнопки */}
          <div className={styles.field}>
            <label className={styles.label}>Текст кнопки</label>
            <input
              type="text"
              className={styles.input}
              value={formData.text || ''}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Введите текст кнопки"
              maxLength={64}
            />
            <div className={styles.hint}>Максимум 64 символа</div>
          </div>

          {/* Поля для конкретного типа */}
          {renderTypeSpecificFields()}

          {/* Ошибки валидации */}
          {errors.length > 0 && (
            <div className={styles.errors}>
              {errors.map((error, index) => (
                <div
                  key={index}
                  className={`${styles.error} ${error.type === 'warning' ? styles.warning : ''}`}
                >
                  {error.message}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelButton} onClick={onCancel}>
            Отмена
          </button>
          <button
            className={styles.saveButton}
            onClick={handleSave}
            disabled={errors.filter(e => e.type === 'error').length > 0}
          >
            {isEditing ? 'Сохранить' : 'Создать'}
          </button>
        </div>
      </div>
    </div>
  );
};