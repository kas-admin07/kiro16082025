// Переводы ошибок на русский язык - расширенная версия

export const errorTranslations: Record<string, string> = {
  // Общие системные ошибки
  'Network Error': 'Ошибка сети',
  'Request failed': 'Запрос не выполнен',
  'Server Error': 'Ошибка сервера',
  'Internal Server Error': 'Внутренняя ошибка сервера',
  'Bad Request': 'Неверный запрос',
  'Unauthorized': 'Нет доступа',
  'Forbidden': 'Доступ запрещен',
  'Not Found': 'Не найдено',
  'Timeout': 'Превышено время ожидания',
  'Connection refused': 'Соединение отклонено',
  'Service unavailable': 'Сервис недоступен',
  // Общие ошибки валидации
  'Node validation failed': 'Ошибка настройки узла',
  'Connection not allowed': 'Невозможно создать соединение',
  'Missing required field': 'Не заполнено обязательное поле',
  'Invalid field value': 'Неверное значение поля',
  'Duplicate node ID': 'Дублирующийся идентификатор узла',
  'Invalid node type': 'Неверный тип узла',
  'Missing node configuration': 'Отсутствует конфигурация узла',
  
  // Ошибки соединений
  'Source node not found': 'Исходный узел не найден',
  'Target node not found': 'Целевой узел не найден',
  'Invalid connection type': 'Неверный тип соединения',
  'Circular dependency detected': 'Обнаружена циклическая зависимость',
  'Connection already exists': 'Соединение уже существует',
  'Cannot connect to same node': 'Нельзя соединить узел с самим собой',
  'Invalid output port': 'Неверный выходной порт',
  'Invalid input port': 'Неверный входной порт',
  'Port already connected': 'Порт уже подключен',
  
  // Ошибки узлов
  'Start node is required': 'Требуется стартовый узел',
  'Multiple start nodes found': 'Найдено несколько стартовых узлов',
  'Node has no connections': 'Узел не имеет соединений',
  'Unreachable node detected': 'Обнаружен недостижимый узел',
  'Dead end node': 'Узел без выходных соединений',
  
  // Ошибки конфигурации узлов
  'Message text is required': 'Требуется текст сообщения',
  'Command is required': 'Требуется команда',
  'Callback data is required': 'Требуются данные обратного вызова',
  'Photo URL is required': 'Требуется URL фотографии',
  'Video URL is required': 'Требуется URL видео',
  'Audio URL is required': 'Требуется URL аудио',
  'Document URL is required': 'Требуется URL документа',
  'Condition value is required': 'Требуется значение условия',
  'Variable name is required': 'Требуется имя переменной',
  'API URL is required': 'Требуется URL API',
  'Webhook URL is required': 'Требуется URL webhook',
  
  // Ошибки кнопок и клавиатуры
  'Button text is required': 'Требуется текст кнопки',
  'Button callback data is required': 'Требуются данные обратного вызова кнопки',
  'Invalid button configuration': 'Неверная конфигурация кнопки',
  'Too many buttons per row': 'Слишком много кнопок в ряду',
  'Empty keyboard configuration': 'Пустая конфигурация клавиатуры',
  
  // Ошибки интеграций
  'Invalid HTTP method': 'Неверный HTTP метод',
  'Invalid JSON format': 'Неверный формат JSON',
  'Missing API key': 'Отсутствует API ключ',
  'Invalid database connection': 'Неверное подключение к базе данных',
  'Query execution failed': 'Ошибка выполнения запроса',
  
  // Ошибки времени выполнения
  'Execution timeout': 'Превышено время выполнения',
  'Memory limit exceeded': 'Превышен лимит памяти',
  'Rate limit exceeded': 'Превышен лимит запросов',
  'Network error': 'Ошибка сети',
  
  // Ошибки пользователей
  'User not found': 'Пользователь не найден',
  'Access denied': 'Доступ запрещен',
  'Insufficient permissions': 'Недостаточно прав',
  'User is banned': 'Пользователь заблокирован',
  'Session expired': 'Сессия истекла'
};

// Контекстные подсказки для исправления ошибок
export const errorSolutions: Record<string, string> = {
  'Node validation failed': 'Проверьте настройки узла и заполните все обязательные поля',
  'Connection not allowed': 'Убедитесь, что типы портов совместимы для соединения',
  'Missing required field': 'Заполните все поля, отмеченные как обязательные',
  'Start node is required': 'Добавьте узел "Точка входа" или "Старт" в схему',
  'Multiple start nodes found': 'Оставьте только один стартовый узел в схеме',
  'Message text is required': 'Введите текст сообщения в поле "Сообщение"',
  'Command is required': 'Укажите команду в формате /command',
  'Circular dependency detected': 'Удалите соединения, создающие циклические зависимости',
  'Button text is required': 'Добавьте текст для всех кнопок в меню',
  'Invalid HTTP method': 'Выберите корректный HTTP метод (GET, POST, PUT, DELETE)',
  'User not found': 'Проверьте правильность идентификатора пользователя',
  'Access denied': 'Убедитесь, что у пользователя есть необходимые права'
};

// Функция для получения переведенного сообщения об ошибке
export const getErrorTranslation = (error: string): string => {
  return errorTranslations[error] || error;
};

// Функция для получения подсказки по исправлению ошибки
export const getErrorSolution = (error: string): string | null => {
  return errorSolutions[error] || null;
};

// Функция для форматирования полного сообщения об ошибке с подсказкой
export const formatErrorMessage = (error: string, context?: string): string => {
  const translatedError = getErrorTranslation(error);
  const solution = getErrorSolution(error);
  
  let message = translatedError;
  
  if (context) {
    message += ` (${context})`;
  }
  
  if (solution) {
    message += `\n\n💡 Как исправить: ${solution}`;
  }
  
  return message;
};

// Типы ошибок для категоризации
export enum ErrorCategory {
  VALIDATION = 'validation',
  CONNECTION = 'connection',
  CONFIGURATION = 'configuration',
  RUNTIME = 'runtime',
  PERMISSION = 'permission',
  NETWORK = 'network'
}

// Функция для определения категории ошибки
export const getErrorCategory = (error: string): ErrorCategory => {
  if (error.includes('validation') || error.includes('required') || error.includes('invalid')) {
    return ErrorCategory.VALIDATION;
  }
  if (error.includes('connection') || error.includes('port') || error.includes('dependency')) {
    return ErrorCategory.CONNECTION;
  }
  if (error.includes('configuration') || error.includes('missing') || error.includes('format')) {
    return ErrorCategory.CONFIGURATION;
  }
  if (error.includes('timeout') || error.includes('execution') || error.includes('memory')) {
    return ErrorCategory.RUNTIME;
  }
  if (error.includes('access') || error.includes('permission') || error.includes('banned')) {
    return ErrorCategory.PERMISSION;
  }
  if (error.includes('network') || error.includes('service') || error.includes('unavailable')) {
    return ErrorCategory.NETWORK;
  }
  
  return ErrorCategory.VALIDATION;
};

// Иконки для разных категорий ошибок
export const getErrorIcon = (category: ErrorCategory): string => {
  const icons = {
    [ErrorCategory.VALIDATION]: '⚠️',
    [ErrorCategory.CONNECTION]: '🔗',
    [ErrorCategory.CONFIGURATION]: '⚙️',
    [ErrorCategory.RUNTIME]: '⏱️',
    [ErrorCategory.PERMISSION]: '🔒',
    [ErrorCategory.NETWORK]: '🌐'
  };
  
  return icons[category] || '❌';
};