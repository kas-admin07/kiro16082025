/**
 * Словарь переводов для модулей редактора
 * Содержит русские названия и описания модулей
 */

export interface ModuleTranslation {
  name: string;
  description: string;
  statusActive: string;
  statusEnabled: string;
  statusDisabled: string;
}

export const moduleTranslations: Record<string, ModuleTranslation> = {
  'ButtonLayout': {
    name: 'Макет кнопок',
    description: 'Управление расположением кнопок в узлах',
    statusActive: 'Активен',
    statusEnabled: 'Включен',
    statusDisabled: 'Отключен'
  },
  'BidirectionalEdge': {
    name: 'Двунаправленные связи',
    description: 'Стрелки с автоопределением направления',
    statusActive: 'Активен',
    statusEnabled: 'Включен', 
    statusDisabled: 'Отключен'
  },
  'ColorZones': {
    name: 'Цветовые зоны',
    description: 'Группировка узлов по цветным областям',
    statusActive: 'Активен',
    statusEnabled: 'Включен',
    statusDisabled: 'Отключен'
  },
  'MultiNode': {
    name: 'Мульти-узлы',
    description: 'Составные узлы с возможностью расширения',
    statusActive: 'Активен',
    statusEnabled: 'Включен',
    statusDisabled: 'Отключен'
  },
  // NodeRegistry удален - используется только useNodeDictionary
  'CanvasLogger': {
    name: 'Журнал канваса',
    description: 'Логирование действий пользователя',
    statusActive: 'Активен',
    statusEnabled: 'Включен',
    statusDisabled: 'Отключен'
  }
};

/**
 * Получить перевод названия модуля
 */
export function getModuleName(moduleKey: string): string {
  return moduleTranslations[moduleKey]?.name || moduleKey;
}

/**
 * Получить описание модуля
 */
export function getModuleDescription(moduleKey: string): string {
  return moduleTranslations[moduleKey]?.description || '';
}

/**
 * Получить статус модуля на русском
 */
export function getModuleStatus(moduleKey: string, status: 'active' | 'enabled' | 'disabled'): string {
  const translation = moduleTranslations[moduleKey];
  if (!translation) return status;
  
  switch (status) {
    case 'active': return translation.statusActive;
    case 'enabled': return translation.statusEnabled;
    case 'disabled': return translation.statusDisabled;
    default: return status;
  }
}

/**
 * Общие переводы для интерфейса
 */
export const uiTranslations = {
  // Заголовки
  editorModules: 'Модули редактора',
  compatibilityIssues: 'Проблемы совместимости',
  registeredNodeTypes: 'Зарегистрированные типы узлов',
  activeColorZones: 'Активные цветные зоны',
  
  // Кнопки
  showDetails: 'Показать детали',
  hideDetails: 'Скрыть детали',
  reset: 'Сбросить',
  save: 'Сохранить',
  cancel: 'Отменить',
  close: 'Закрыть',
  add: 'Добавить',
  edit: 'Редактировать',
  delete: 'Удалить',
  create: 'Создать',
  update: 'Обновить',
  
  // Статусы
  loading: 'Инициализация модулей...',
  saving: 'Сохранение...',
  noData: 'Нет данных',
  noActiveZones: 'Нет активных зон',
  enabled: 'Включен',
  disabled: 'Отключен',
  active: 'Активен',
  
  // Единицы измерения
  nodes: 'узлов',
  arrows: 'стрелок', 
  zones: 'зон',
  types: 'типов',
  expanded: 'развернуто',
  
  // Подтверждения
  resetConfirm: 'Сбросить состояние всех модулей? Это действие нельзя отменить.',
  
  // Ошибки
  initializationError: 'Ошибка инициализации модулей',
  configError: 'Ошибка конфигурации',
  compatibilityError: 'Проблема совместимости модулей',
  
  // Поиск и навигация
  searchPlaceholder: 'Поиск узлов...',
  clearSearch: 'Очистить поиск',
  noResults: 'Узлы не найдены',
  tryDifferentSearch: 'Попробуйте изменить поисковый запрос',
  
  // Tooltips
  expandPanel: 'Развернуть панель',
  collapsePanel: 'Свернуть панель',
  nodeHelp: 'Справка по узлу',
  expandNode: 'Развернуть узел',
  collapseNode: 'Свернуть узел',
  closeModal: 'Закрыть (ESC)',
  
  // Валидация токенов
  tokenValidating: 'Проверка токена...',
  tokenValid: 'Токен валиден',
  tokenInvalid: 'Токен недействителен',
  enterToken: 'Введите токен',
  
  // Платформы
  telegram: 'Telegram',
  messengerMax: 'Messenger Max',
  platform: 'Платформа'
};