import React, { useEffect, useCallback, useState, useRef } from 'react';
// import { Node } from 'reactflow'; // Не используется
import { PropertyModalProps, PropertyFormData, PropertyField, PropertyFieldConfig } from './types';
import { useCanvasLogger } from '../CanvasLogger/useCanvasLogger';
// import { useTokenValidator } from '../../../hooks/useTokenValidator'; // Не используется
import TokenField from './TokenField';
import MultiNodeSettings from './MultiNodeSettings';
import { MultiNodeData } from '../MultiNode/types';
import {
  SendMessageForm,
  InlineKeyboardForm,
  CommandTriggerForm,
  TextConditionForm,
  UserConditionForm,
  SaveDataForm,
  LoadDataForm,
  HttpRequestForm,
  SendPhotoForm,
  WebhookTriggerForm,
  SwitchConditionForm
} from './NodeForms';
import styles from './PropertyModal.module.css';

const PropertyModal: React.FC<PropertyModalProps> = ({
  isOpen,
  nodeId,
  node,
  onClose,
  onSave,
  onNodeUpdate
}) => {
  const [formData, setFormData] = useState<PropertyFormData>({});
  const [hasChanges, setHasChanges] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const { log } = useCanvasLogger();

  // Инициализация данных формы при изменении узла
  useEffect(() => {
    if (node && isOpen) {
      setFormData(node.data || {});
      setHasChanges(false);
      log('MODAL_OPEN', `Property modal opened for node: ${node.id}`, { nodeId: node.id });
    }
  }, [node, isOpen, log]);

  // Обработка клавиши ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Предотвращаем скролл фона
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Фокус на модальном окне при открытии
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  // Обработчик изменения полей формы
  const handleFieldChange = useCallback((key: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [key]: value };
      
      // Специальная обработка для токенов
      if (key === 'botConfig' && typeof value === 'object') {
        // Обновляем также отдельные поля для совместимости
        newData.platform = value.platform;
        newData.token = value.token;
        newData.tokenValidation = value.validation;
      }
      
      // Специальная обработка для включения мульти-режима
      if (key === 'enableMultiNode' && value === true) {
        // Инициализируем данные мульти-узла
        newData.multiNodeData = {
          id: node?.id || '',
          label: newData.label || node?.data?.label || 'Мульти-узел',
          isExpanded: false,
          children: [],
          buttonLayout: 'bottom'
        };
        newData.isMultiNode = true;
      } else if (key === 'enableMultiNode' && value === false) {
        // Очищаем данные мульти-узла
        delete newData.multiNodeData;
        delete newData.isMultiNode;
      }
      
      // Синхронизация данных мульти-узла с основными полями
      if (key === 'multiNodeData' && typeof value === 'object') {
        newData.isMultiNode = true;
        newData.enableMultiNode = true;
        // Синхронизируем отдельные поля для совместимости
        newData.isExpanded = value.isExpanded;
        newData.children = value.children;
        newData.buttonLayout = value.buttonLayout;
      }
      
      return newData;
    });
    setHasChanges(true);

    // Автосохранение при переключении между узлами
    if (onNodeUpdate && nodeId) {
      const updatedData = { ...formData, [key]: value };
      
      // Специальная обработка для токенов
      if (key === 'botConfig' && typeof value === 'object') {
        updatedData.platform = value.platform;
        updatedData.token = value.token;
        updatedData.tokenValidation = value.validation;
      }
      
      onNodeUpdate(nodeId, updatedData);
    }
  }, [formData, nodeId, onNodeUpdate]);

  // Обработчик сохранения
  const handleSave = useCallback(() => {
    if (nodeId && hasChanges) {
      onSave(nodeId, formData);
      setHasChanges(false);
      log('MODAL_SAVE', `Properties saved for node: ${nodeId}`, { 
        nodeId, 
        metadata: { formData } 
      });
    }
    onClose();
  }, [nodeId, formData, hasChanges, onSave, onClose, log]);

  // Обработчик закрытия
  const handleClose = useCallback(() => {
    if (hasChanges) {
      const confirmClose = window.confirm('У вас есть несохраненные изменения. Закрыть без сохранения?');
      if (!confirmClose) {
        return;
      }
    }
    
    log('MODAL_CLOSE', `Property modal closed for node: ${nodeId}`, { nodeId: nodeId || undefined });
    onClose();
  }, [hasChanges, nodeId, onClose, log]);

  // Обработчик клика по фону
  const handleBackdropClick = useCallback((event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  }, [handleClose]);

  // Проверка является ли узел мульти-узлом
  const isMultiNode = useCallback(() => {
    return node?.type === 'multiNode' || 
           node?.data?.isMultiNode || 
           node?.data?.enableMultiNode || 
           formData.enableMultiNode || 
           false;
  }, [node, formData]);

  // Проверка, нужна ли специализированная форма для узла
  const hasSpecializedForm = useCallback((nodeType: string): boolean => {
    const specializedTypes = [
      'SEND_MESSAGE', 'action-send-message',
      'SEND_PHOTO', 'action-send-photo', 
      'INLINE_KEYBOARD', 'action-inline-keyboard',
      'COMMAND_TRIGGER', 'trigger-command',
      'TEXT_CONDITION', 'condition-text-contains',
      'USER_CONDITION', 'condition-user',
      'SAVE_DATA', 'action-save-data',
      'LOAD_DATA', 'action-load-data',
      'HTTP_REQUEST', 'action-http-request',
      'WEBHOOK_TRIGGER', 'trigger-webhook',
      'SWITCH_CONDITION', 'condition-switch'
    ];
    return specializedTypes.includes(nodeType);
  }, []);

  // Рендер специализированной формы
  const renderSpecializedForm = useCallback(() => {
    if (!node) return null;

    const nodeType = node.type || 'default';
    const commonProps = {
      formData,
      onChange: handleFieldChange,
      disabled: false
    };

    // Маппинг типов узлов на компоненты форм
    switch (nodeType) {
      case 'SEND_MESSAGE':
      case 'action-send-message':
        return <SendMessageForm {...commonProps} />;
      
      case 'SEND_PHOTO':
      case 'action-send-photo':
        return <SendPhotoForm {...commonProps} />;
      
      case 'INLINE_KEYBOARD':
      case 'action-inline-keyboard':
        return <InlineKeyboardForm {...commonProps} />;
      
      case 'COMMAND_TRIGGER':
      case 'trigger-command':
        return <CommandTriggerForm {...commonProps} />;
      
      case 'TEXT_CONDITION':
      case 'condition-text-contains':
        return <TextConditionForm {...commonProps} />;
      
      case 'USER_CONDITION':
      case 'condition-user':
        return <UserConditionForm {...commonProps} />;
      
      case 'SAVE_DATA':
      case 'action-save-data':
        return <SaveDataForm {...commonProps} />;
      
      case 'LOAD_DATA':
      case 'action-load-data':
        return <LoadDataForm {...commonProps} />;
      
      case 'HTTP_REQUEST':
      case 'action-http-request':
        return <HttpRequestForm {...commonProps} />;
      
      case 'WEBHOOK_TRIGGER':
      case 'trigger-webhook':
        return <WebhookTriggerForm {...commonProps} />;
      
      case 'SWITCH_CONDITION':
      case 'condition-switch':
        return <SwitchConditionForm {...commonProps} />;
      
      default:
        return null;
    }
  }, [node, formData, handleFieldChange]);

  // Получение конфигурации полей для типа узла (для узлов без специализированных форм)
  const getFieldsConfig = useCallback((): PropertyFieldConfig[] => {
    if (!node) return [];

    const nodeType = node.type || 'default';
    
    // Если есть специализированная форма, не используем базовые поля
    if (hasSpecializedForm(nodeType)) {
      return [];
    }
    
    // Базовые поля для всех узлов
    const baseFields: PropertyFieldConfig[] = [
      {
        key: 'label',
        label: 'Название узла',
        type: 'text' as const,
        required: true,
        placeholder: 'Введите название узла'
      }
    ];

    // Добавляем поле мульти-узла если это мульти-узел
    if (isMultiNode()) {
      baseFields.push({
        key: 'multiNodeData',
        label: 'Настройки мульти-узла',
        type: 'multinode' as const,
        required: false,
        description: 'Управление компонентами и расположением мульти-узла'
      });
    }

    // Для узлов без специализированных форм добавляем базовые поля
    const defaultFields = [
      ...baseFields,
      {
        key: 'description',
        label: 'Описание',
        type: 'textarea' as const,
        placeholder: 'Описание узла'
      }
    ];

    // Добавляем возможность превратить любой узел в мульти-узел
    defaultFields.push({
      key: 'enableMultiNode',
      label: 'Включить мульти-режим',
      type: 'checkbox' as const,
      required: false,
      description: 'Превратить узел в мульти-узел с компонентами'
    });

    return defaultFields;
  }, [node, isMultiNode, hasSpecializedForm]);

  // Преобразование конфигурации поля в PropertyField
  const convertToPropertyField = useCallback((fieldConfig: PropertyFieldConfig): PropertyField => {
    const value = formData[fieldConfig.key] || '';
    
    return {
      id: fieldConfig.key,
      label: fieldConfig.label,
      type: fieldConfig.type as any,
      value: value,
      placeholder: fieldConfig.placeholder,
      options: fieldConfig.options,
      required: fieldConfig.required || false,
      disabled: false,
      description: fieldConfig.description
    };
  }, [formData]);

  // Рендер поля формы
  const renderField = useCallback((fieldConfig: PropertyFieldConfig) => {
    const propertyField = convertToPropertyField(fieldConfig);
    
    // Используем новую систему рендеринга полей
    return renderFieldByType(propertyField);
  }, [convertToPropertyField]);

  // Рендер поля по типу (новая система)
  const renderFieldByType = useCallback((field: PropertyField) => {
    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={field.value || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={styles.input}
            disabled={field.disabled}
          />
        );
      
      case 'textarea':
        return (
          <textarea
            value={field.value || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={styles.textarea}
            disabled={field.disabled}
            rows={4}
          />
        );
      
      case 'select':
        return (
          <select
            value={field.value || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className={styles.select}
            disabled={field.disabled}
          >
            <option value="">Выберите...</option>
            {field.options?.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      case 'checkbox':
        return (
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={field.value || false}
              onChange={(e) => handleFieldChange(field.id, e.target.checked)}
              className={styles.checkbox}
              disabled={field.disabled}
            />
            <span className={styles.checkboxText}>
              {field.placeholder || 'Включить'}
            </span>
          </label>
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={field.value || ''}
            onChange={(e) => handleFieldChange(field.id, parseFloat(e.target.value) || 0)}
            placeholder={field.placeholder}
            className={styles.input}
            disabled={field.disabled}
          />
        );
      
      case 'token':
        return (
          <TokenField
            field={field}
            onChange={handleFieldChange}
          />
        );
      
      case 'multinode':
        // Получаем данные мульти-узла или создаем значения по умолчанию
        const multiNodeData: MultiNodeData = field.value || {
          id: node?.id || '',
          label: node?.data?.label || 'Мульти-узел',
          isExpanded: node?.data?.isExpanded || false,
          children: node?.data?.children || [],
          buttonLayout: node?.data?.buttonLayout || 'bottom'
        };

        return (
          <MultiNodeSettings
            value={multiNodeData}
            onChange={(newValue) => handleFieldChange(field.id, newValue)}
            disabled={field.disabled}
          />
        );
      
      default:
        return null;
    }
  }, [handleFieldChange]);

  if (!isOpen || !node) {
    return null;
  }

  const fieldsConfig = getFieldsConfig();

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div 
        ref={modalRef}
        className={styles.modal}
        tabIndex={-1}
        role="dialog"
        aria-labelledby="modal-title"
        aria-modal="true"
      >
        {/* Заголовок модального окна */}
        <div className={styles.header}>
          <h2 id="modal-title" className={styles.title}>
            Свойства узла: {node.data?.label || node.type}
          </h2>
          <button
            onClick={handleClose}
            className={styles.closeButton}
            aria-label="Закрыть"
            title="Закрыть (ESC)"
          >
            ✕
          </button>
        </div>

        {/* Содержимое модального окна */}
        <div className={styles.content}>
          <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
            {/* Базовое поле названия узла для всех типов */}
            <div className={styles.field}>
              <label htmlFor="label" className={styles.label}>
                Название узла
                <span className={styles.required}>*</span>
              </label>
              <input
                id="label"
                type="text"
                value={formData.label || ''}
                onChange={(e) => handleFieldChange('label', e.target.value)}
                placeholder="Введите название узла"
                className={styles.input}
                required
              />
            </div>

            {/* Специализированная форма или базовые поля */}
            {hasSpecializedForm(node?.type || 'default') ? (
              renderSpecializedForm()
            ) : (
              fieldsConfig.map((field) => (
                <div key={field.key} className={styles.field}>
                  <label htmlFor={field.key} className={styles.label}>
                    {field.label}
                    {field.required && <span className={styles.required}>*</span>}
                  </label>
                  {renderField(field)}
                  {field.description && (
                    <div className={styles.description}>
                      {field.description}
                    </div>
                  )}
                </div>
              ))
            )}

            {/* Настройки мульти-узла (если включен мульти-режим) */}
            {isMultiNode() && (
              <div className={styles.field}>
                <label className={styles.label}>
                  Настройки мульти-узла
                </label>
                <MultiNodeSettings
                  value={formData.multiNodeData || {
                    id: node?.id || '',
                    label: node?.data?.label || 'Мульти-узел',
                    isExpanded: node?.data?.isExpanded || false,
                    children: node?.data?.children || [],
                    buttonLayout: node?.data?.buttonLayout || 'bottom'
                  }}
                  onChange={(newValue) => handleFieldChange('multiNodeData', newValue)}
                  disabled={false}
                />
              </div>
            )}

            {/* Возможность включить мульти-режим для узлов без специализированных форм */}
            {!hasSpecializedForm(node?.type || 'default') && !isMultiNode() && (
              <div className={styles.field}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.enableMultiNode || false}
                    onChange={(e) => handleFieldChange('enableMultiNode', e.target.checked)}
                    className={styles.checkbox}
                  />
                  <span className={styles.checkboxText}>
                    Включить мульти-режим
                  </span>
                </label>
                <div className={styles.description}>
                  Превратить узел в мульти-узел с компонентами
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Кнопки управления */}
        <div className={styles.footer}>
          <button
            onClick={handleClose}
            className={styles.cancelButton}
          >
            Отмена
          </button>
          <button
            onClick={handleSave}
            className={`${styles.saveButton} ${hasChanges ? styles.hasChanges : ''}`}
            disabled={!hasChanges}
          >
            {hasChanges ? 'Сохранить изменения' : 'Сохранено'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyModal;