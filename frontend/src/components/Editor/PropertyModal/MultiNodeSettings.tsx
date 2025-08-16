import React, { useCallback, useState } from 'react';
import { MultiNodeData, ComponentItem } from '../MultiNode/types';
import styles from './MultiNodeSettings.module.css';

interface MultiNodeSettingsProps {
  value: MultiNodeData;
  onChange: (value: MultiNodeData) => void;
  disabled?: boolean;
}

const MultiNodeSettings: React.FC<MultiNodeSettingsProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [showAddComponent, setShowAddComponent] = useState(false);
  const [newComponentType, setNewComponentType] = useState<'button' | 'text' | 'input' | 'condition'>('button');

  // Обработчик изменения основных настроек
  const handleSettingChange = useCallback((key: keyof MultiNodeData, newValue: any) => {
    onChange({
      ...value,
      [key]: newValue
    });
  }, [value, onChange]);

  // Обработчик добавления нового компонента
  const handleAddComponent = useCallback(() => {
    const newComponent: ComponentItem = {
      id: `component-${Date.now()}`,
      type: newComponentType,
      config: getDefaultConfig(newComponentType),
      position: { x: 0, y: value.children?.length || 0 }
    };

    const newChildren = [...(value.children || []), newComponent];
    onChange({
      ...value,
      children: newChildren
    });

    setShowAddComponent(false);
  }, [value, newComponentType, onChange]);

  // Обработчик удаления компонента
  const handleRemoveComponent = useCallback((componentId: string) => {
    const newChildren = value.children?.filter(child => child.id !== componentId) || [];
    onChange({
      ...value,
      children: newChildren
    });
  }, [value, onChange]);

  // Обработчик изменения конфигурации компонента
  const handleComponentConfigChange = useCallback((componentId: string, configKey: string, configValue: any) => {
    const newChildren = value.children?.map(child => {
      if (child.id === componentId) {
        return {
          ...child,
          config: {
            ...child.config,
            [configKey]: configValue
          }
        };
      }
      return child;
    }) || [];

    onChange({
      ...value,
      children: newChildren
    });
  }, [value, onChange]);

  // Получение конфигурации по умолчанию для типа компонента
  const getDefaultConfig = (type: ComponentItem['type']) => {
    switch (type) {
      case 'button':
        return { text: 'Новая кнопка', action: 'none' };
      case 'text':
        return { content: 'Новый текст', style: 'normal' };
      case 'input':
        return { placeholder: 'Введите текст...', type: 'text' };
      case 'condition':
        return { condition: 'true', description: 'Новое условие' };
      default:
        return {};
    }
  };

  // Валидация компонента
  const validateComponent = useCallback((component: ComponentItem): string | null => {
    switch (component.type) {
      case 'button':
        if (!component.config?.text?.trim()) {
          return 'Текст кнопки не может быть пустым';
        }
        break;
      case 'text':
        if (!component.config?.content?.trim()) {
          return 'Содержимое текста не может быть пустым';
        }
        break;
      case 'input':
        if (!component.config?.placeholder?.trim()) {
          return 'Подсказка для ввода не может быть пустой';
        }
        break;
      case 'condition':
        if (!component.config?.condition?.trim()) {
          return 'Условие не может быть пустым';
        }
        break;
    }
    return null;
  }, []);

  // Получение статуса валидации для всех компонентов (удалено как неиспользуемое)

  // Получение иконки для типа компонента
  const getComponentIcon = (type: ComponentItem['type']) => {
    switch (type) {
      case 'button': return '🔘';
      case 'text': return '📝';
      case 'input': return '📥';
      case 'condition': return '❓';
      default: return '📦';
    }
  };

  // Получение названия типа компонента
  const getComponentTypeName = (type: ComponentItem['type']) => {
    switch (type) {
      case 'button': return 'Кнопка';
      case 'text': return 'Текст';
      case 'input': return 'Поле ввода';
      case 'condition': return 'Условие';
      default: return 'Компонент';
    }
  };

  return (
    <div className={styles.multiNodeSettings}>
      {/* Основные настройки мульти-узла */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Основные настройки</h4>
        
        <div className={styles.field}>
          <label className={styles.label}>
            <input
              type="checkbox"
              checked={value.isExpanded}
              onChange={(e) => handleSettingChange('isExpanded', e.target.checked)}
              disabled={disabled}
              className={styles.checkbox}
            />
            <span className={styles.checkboxText}>Развернутый режим</span>
          </label>
          <div className={styles.description}>
            Показывать компоненты узла в развернутом виде
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Расположение кнопок</label>
          <select
            value={value.buttonLayout}
            onChange={(e) => handleSettingChange('buttonLayout', e.target.value as 'top' | 'bottom' | 'side')}
            disabled={disabled}
            className={styles.select}
          >
            <option value="bottom">⬇️ Снизу (рекомендуется)</option>
            <option value="top">⬆️ Сверху</option>
            <option value="side">➡️ Сбоку</option>
          </select>
          <div className={styles.description}>
            Определяет расположение кнопок управления мульти-узлом на канвасе
          </div>
        </div>
      </div>

      {/* Управление компонентами */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>
            Компоненты ({value.children?.length || 0})
          </h4>
          <button
            type="button"
            onClick={() => setShowAddComponent(true)}
            disabled={disabled}
            className={styles.addButton}
            title="Добавить компонент"
          >
            + Добавить
          </button>
        </div>

        {/* Список компонентов */}
        {value.children && value.children.length > 0 ? (
          <div className={styles.componentsList}>
            {value.children.map((component) => (
              <div key={component.id} className={styles.componentItem}>
                <div className={styles.componentHeader}>
                  <span className={styles.componentIcon}>
                    {getComponentIcon(component.type)}
                  </span>
                  <span className={styles.componentType}>
                    {getComponentTypeName(component.type)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveComponent(component.id)}
                    disabled={disabled}
                    className={styles.removeButton}
                    title="Удалить компонент"
                  >
                    ✕
                  </button>
                </div>

                {/* Настройки компонента */}
                <div className={styles.componentConfig}>
                  {component.type === 'button' && (
                    <>
                      <input
                        type="text"
                        value={component.config?.text || ''}
                        onChange={(e) => handleComponentConfigChange(component.id, 'text', e.target.value)}
                        placeholder="Текст кнопки"
                        disabled={disabled}
                        className={`${styles.input} ${validateComponent(component) ? styles.inputError : ''}`}
                      />
                      <select
                        value={component.config?.action || 'none'}
                        onChange={(e) => handleComponentConfigChange(component.id, 'action', e.target.value)}
                        disabled={disabled}
                        className={styles.select}
                      >
                        <option value="none">Без действия</option>
                        <option value="next">Перейти к следующему</option>
                        <option value="callback">Вызвать функцию</option>
                      </select>
                      {validateComponent(component) && (
                        <div className={styles.errorMessage}>
                          {validateComponent(component)}
                        </div>
                      )}
                    </>
                  )}

                  {component.type === 'text' && (
                    <>
                      <textarea
                        value={component.config?.content || ''}
                        onChange={(e) => handleComponentConfigChange(component.id, 'content', e.target.value)}
                        placeholder="Содержимое текста"
                        disabled={disabled}
                        className={styles.textarea}
                        rows={2}
                      />
                      <select
                        value={component.config?.style || 'normal'}
                        onChange={(e) => handleComponentConfigChange(component.id, 'style', e.target.value)}
                        disabled={disabled}
                        className={styles.select}
                      >
                        <option value="normal">Обычный</option>
                        <option value="bold">Жирный</option>
                        <option value="italic">Курсив</option>
                        <option value="code">Код</option>
                      </select>
                    </>
                  )}

                  {component.type === 'input' && (
                    <>
                      <input
                        type="text"
                        value={component.config?.placeholder || ''}
                        onChange={(e) => handleComponentConfigChange(component.id, 'placeholder', e.target.value)}
                        placeholder="Подсказка для ввода"
                        disabled={disabled}
                        className={styles.input}
                      />
                      <select
                        value={component.config?.type || 'text'}
                        onChange={(e) => handleComponentConfigChange(component.id, 'type', e.target.value)}
                        disabled={disabled}
                        className={styles.select}
                      >
                        <option value="text">Текст</option>
                        <option value="number">Число</option>
                        <option value="email">Email</option>
                        <option value="password">Пароль</option>
                      </select>
                    </>
                  )}

                  {component.type === 'condition' && (
                    <>
                      <input
                        type="text"
                        value={component.config?.condition || ''}
                        onChange={(e) => handleComponentConfigChange(component.id, 'condition', e.target.value)}
                        placeholder="Условие (например: user.role === 'admin')"
                        disabled={disabled}
                        className={styles.input}
                      />
                      <input
                        type="text"
                        value={component.config?.description || ''}
                        onChange={(e) => handleComponentConfigChange(component.id, 'description', e.target.value)}
                        placeholder="Описание условия"
                        disabled={disabled}
                        className={styles.input}
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📦</div>
            <div className={styles.emptyText}>Нет компонентов</div>
            <div className={styles.emptySubtext}>
              Добавьте компоненты для создания интерактивного мульти-узла
            </div>
          </div>
        )}
      </div>

      {/* Модальное окно добавления компонента */}
      {showAddComponent && (
        <div className={styles.addComponentModal}>
          <div className={styles.modalContent}>
            <h4 className={styles.modalTitle}>Добавить компонент</h4>
            
            <div className={styles.field}>
              <label className={styles.label}>Тип компонента</label>
              <select
                value={newComponentType}
                onChange={(e) => setNewComponentType(e.target.value as any)}
                className={styles.select}
              >
                <option value="button">🔘 Кнопка</option>
                <option value="text">📝 Текст</option>
                <option value="input">📥 Поле ввода</option>
                <option value="condition">❓ Условие</option>
              </select>
            </div>

            <div className={styles.modalButtons}>
              <button
                type="button"
                onClick={() => setShowAddComponent(false)}
                className={styles.cancelButton}
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={handleAddComponent}
                className={styles.confirmButton}
              >
                Добавить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiNodeSettings;