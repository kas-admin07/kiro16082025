import React from 'react';
import { NodeFormProps } from './index';
import styles from '../PropertyModal.module.css';

/**
 * Форма для узла "Команда бота"
 * Специализированная форма для настройки команд бота
 */
const CommandTriggerForm: React.FC<NodeFormProps> = ({ formData, onChange, disabled = false }) => {
  // Предустановленные команды
  const commonCommands = [
    { value: '/start', label: '/start - Запуск бота' },
    { value: '/help', label: '/help - Помощь' },
    { value: '/settings', label: '/settings - Настройки' },
    { value: '/menu', label: '/menu - Главное меню' },
    { value: '/cancel', label: '/cancel - Отмена' },
    { value: '/stop', label: '/stop - Остановка' }
  ];

  const handleCommandSelect = (command: string) => {
    onChange('command', command);
    // Автоматически заполняем описание для стандартных команд
    const commandInfo = commonCommands.find(cmd => cmd.value === command);
    if (commandInfo && !formData.description) {
      onChange('description', commandInfo.label.split(' - ')[1]);
    }
  };

  return (
    <div className={styles.nodeForm}>
      {/* Команда */}
      <div className={styles.field}>
        <label htmlFor="command" className={styles.label}>
          Команда
          <span className={styles.required}>*</span>
        </label>
        <div className={styles.commandInput}>
          <input
            id="command"
            type="text"
            value={formData.command || ''}
            onChange={(e) => onChange('command', e.target.value)}
            placeholder="/start"
            className={styles.input}
            disabled={disabled}
            required
          />
          <div className={styles.commandSuggestions}>
            <label className={styles.suggestionsLabel}>Популярные команды:</label>
            <div className={styles.commandButtons}>
              {commonCommands.map((cmd) => (
                <button
                  key={cmd.value}
                  type="button"
                  onClick={() => handleCommandSelect(cmd.value)}
                  className={`${styles.commandButton} ${formData.command === cmd.value ? styles.active : ''}`}
                  disabled={disabled}
                  title={cmd.label}
                >
                  {cmd.value}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.description}>
          Команда должна начинаться с символа "/" (например: /start, /help)
        </div>
      </div>

      {/* Описание команды */}
      <div className={styles.field}>
        <label htmlFor="description" className={styles.label}>
          Описание команды
        </label>
        <textarea
          id="description"
          value={formData.description || ''}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Краткое описание того, что делает команда"
          className={styles.textarea}
          disabled={disabled}
          rows={3}
        />
        <div className={styles.description}>
          Описание будет показано пользователям в списке команд бота
        </div>
      </div>

      {/* Доступность команды */}
      <div className={styles.field}>
        <label htmlFor="scope" className={styles.label}>
          Доступность команды
        </label>
        <select
          id="scope"
          value={formData.scope || 'all'}
          onChange={(e) => onChange('scope', e.target.value)}
          className={styles.select}
          disabled={disabled}
        >
          <option value="all">Все пользователи</option>
          <option value="private">Только в личных чатах</option>
          <option value="group">Только в группах</option>
          <option value="admin">Только администраторы</option>
        </select>
        <div className={styles.description}>
          Определяет, кто может использовать эту команду
        </div>
      </div>

      {/* Скрытая команда */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.hidden || false}
            onChange={(e) => onChange('hidden', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Скрытая команда
          </span>
        </label>
        <div className={styles.description}>
          Команда не будет показана в меню команд, но будет работать
        </div>
      </div>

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
          Команда будет срабатывать только при точном совпадении регистра
        </div>
      </div>

      {/* Разрешить аргументы */}
      <div className={styles.field}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.allowArgs !== false} // по умолчанию true
            onChange={(e) => onChange('allowArgs', e.target.checked)}
            className={styles.checkbox}
            disabled={disabled}
          />
          <span className={styles.checkboxText}>
            Разрешить аргументы
          </span>
        </label>
        <div className={styles.description}>
          Команда может принимать дополнительные параметры (например: /start ref123)
        </div>
      </div>

      {/* Пример использования */}
      {formData.command && (
        <div className={styles.field}>
          <label className={styles.label}>Пример использования</label>
          <div className={styles.commandExample}>
            <code>{formData.command}</code>
            {formData.allowArgs !== false && (
              <span className={styles.exampleArgs}> [аргументы]</span>
            )}
          </div>
          <div className={styles.description}>
            Так команда будет выглядеть для пользователей
          </div>
        </div>
      )}
    </div>
  );
};

export default CommandTriggerForm;