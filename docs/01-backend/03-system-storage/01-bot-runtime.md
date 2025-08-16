# BotRuntime - Среда выполнения ботов

**Файл:** `utils/BotRuntime.js`  
**Индекс:** 01.03.01  
**Статус:** ✅ Реализовано  
**Версия:** 2.0  

## Обзор

BotRuntime - основной класс для управления жизненным циклом ботов, их загрузки, выполнения и мониторинга.

## Архитектура класса

### 01.03.01.01 - Конструктор и инициализация
```javascript
/**
 * @index 01.03.01.01.01
 * @constructor BotRuntime
 * @description Инициализация среды выполнения ботов
 */
constructor() {
  this.activeBots = new Map();      // Map<botId, MessengerAdapter>
  this.botConfigs = new Map();      // Map<botId, botConfig>
  this.nodeProcessors = new Map();  // Map<botId, NodeProcessor>
  // ... другие свойства
}
```

### 01.03.01.02 - Управление ботами

#### 01.03.01.02.01 - Загрузка ботов
```javascript
/**
 * @index 01.03.01.02.01
 * @method loadAllBots
 * @description Загружает всех активных ботов из файловой системы
 * @returns {Promise<number>} Количество загруженных ботов
 */
async loadAllBots()

/**
 * @index 01.03.01.02.02
 * @method loadBot
 * @description Загружает конкретного бота
 * @param {string} botId - ID бота
 * @param {Object} botConfig - Конфигурация бота
 * @returns {Promise<MessengerAdapter>} Адаптер мессенджера
 */
async loadBot(botId, botConfig)
```

#### 01.03.01.02.02 - Остановка и перезагрузка
```javascript
/**
 * @index 01.03.01.02.03
 * @method stopBot
 * @description Останавливает бота и освобождает ресурсы
 * @param {string} botId - ID бота
 * @returns {Promise<boolean>} Успешность остановки
 */
async stopBot(botId)

/**
 * @index 01.03.01.02.04
 * @method reloadBot
 * @description Перезагружает бота с обновленной конфигурацией
 * @param {string} botId - ID бота
 * @returns {Promise<boolean>} Успешность перезагрузки
 */
async reloadBot(botId)

/**
 * @index 01.03.01.02.05
 * @method autoRestartBot
 * @description Автоматически перезапускает бота при изменении конфигурации
 * @param {string} botId - ID бота
 * @returns {Promise<boolean>} Успешность перезапуска
 */
async autoRestartBot(botId)
```

### 01.03.01.03 - Мониторинг здоровья

#### 01.03.01.03.01 - Система health check
```javascript
/**
 * @index 01.03.01.03.01
 * @method startHealthCheck
 * @description Запускает периодическую проверку здоровья ботов
 */
startHealthCheck()

/**
 * @index 01.03.01.03.02
 * @method performHealthCheck
 * @description Выполняет проверку здоровья всех активных ботов
 * @returns {Promise<void>}
 */
async performHealthCheck()

/**
 * @index 01.03.01.03.03
 * @method stopHealthCheck
 * @description Останавливает периодическую проверку здоровья ботов
 */
stopHealthCheck()
```

### 01.03.01.04 - Обработка сообщений

#### 01.03.01.04.01 - Основная обработка
```javascript
/**
 * @index 01.03.01.04.01
 * @method processMessage
 * @description Обрабатывает сообщение в зависимости от типа конфигурации бота
 * @param {string} botId - ID бота
 * @param {Object} message - Сообщение
 */
async processMessage(botId, message)

/**
 * @index 01.03.01.04.02
 * @method processMessageWithNodeProcessor
 * @description Обрабатывает сообщение с использованием NodeProcessor
 * @param {string} botId - ID бота
 * @param {Object} message - Сообщение
 */
async processMessageWithNodeProcessor(botId, message)

/**
 * @index 01.03.01.04.03
 * @method processMessageLegacy
 * @description Старый метод обработки сообщений (для обратной совместимости)
 * @param {string} botId - ID бота
 * @param {Object} message - Сообщение
 */
async processMessageLegacy(botId, message)
```

#### 01.03.01.04.02 - Выполнение узлов
```javascript
/**
 * @index 01.03.01.04.04
 * @method executeNode
 * @description Выполняет узел схемы бота
 * @param {Object} botInstance - Экземпляр бота
 * @param {Object} node - Узел для выполнения
 * @param {Object} message - Сообщение
 * @param {Object} context - Контекст выполнения
 */
async executeNode(botInstance, node, message, context = {})

/**
 * @index 01.03.01.04.05
 * @method executeAction
 * @description Выполняет действие узла
 * @param {Object} botInstance - Экземпляр бота
 * @param {Object} node - Узел действия
 * @param {Object} message - Сообщение
 * @param {Object} context - Контекст
 */
async executeAction(botInstance, node, message, context)
```

### 01.03.01.05 - Работа с визуальными схемами

#### 01.03.01.05.01 - Загрузка схем
```javascript
/**
 * @index 01.03.01.05.01
 * @method loadAndConvertVisualSchema
 * @description Загружает и конвертирует визуальную схему для бота
 * @param {string} botId - ID бота
 * @param {Object} botConfig - Конфигурация бота
 */
async loadAndConvertVisualSchema(botId, botConfig)

/**
 * @index 01.03.01.05.02
 * @method loadVisualSchema
 * @description Загружает визуальную схему для бота
 * @param {string} botId - ID бота
 * @param {string} userId - ID пользователя
 * @returns {Object|null} Визуальная схема или null
 */
async loadVisualSchema(botId, userId)
```

### 01.03.01.06 - Утилиты и статистика

#### 01.03.01.06.01 - Статистика
```javascript
/**
 * @index 01.03.01.06.01
 * @method getRuntimeStats
 * @description Получает статистику среды выполнения
 * @returns {Object} Статистика runtime
 */
getRuntimeStats()

/**
 * @index 01.03.01.06.02
 * @method getBotInfo
 * @description Получает информацию о конкретном боте
 * @param {string} botId - ID бота
 * @returns {Object|null} Информация о боте
 */
getBotInfo(botId)

/**
 * @index 01.03.01.06.03
 * @method updateBotStats
 * @description Обновляет статистику бота
 * @param {string} botId - ID бота
 * @param {Object} stats - Статистика
 */
async updateBotStats(botId, stats)
```

#### 01.03.01.06.02 - Вспомогательные методы
```javascript
/**
 * @index 01.03.01.06.04
 * @method replaceVariables
 * @description Замена переменных в тексте
 * @param {string} text - Исходный текст
 * @param {Object} message - Сообщение
 * @param {Object} context - Контекст
 * @returns {string} Текст с замененными переменными
 */
replaceVariables(text, message, context)

/**
 * @index 01.03.01.06.05
 * @method playRockPaperScissors
 * @description Логика игры камень-ножницы-бумага
 * @param {string} userText - Выбор пользователя
 * @returns {Object} Результат игры
 */
playRockPaperScissors(userText)
```

## Интеграция с другими компонентами

### 01.03.01.07 - Связанные модули
- **NodeProcessor** (`@index 01.03.02`) - Обработчик узлов схемы
- **MessengerAdapterFactory** (`@index 01.03.03`) - Фабрика адаптеров мессенджеров
- **Logger** (`@index 01.05.01`) - Система логирования
- **BotDeploymentManager** (`@index 01.03.04`) - Менеджер развертывания

### 01.03.01.08 - Файловая структура
```
utils/BotRuntime.js                 # @index 01.03.01
├── constructor()                   # @index 01.03.01.01.01
├── loadAllBots()                   # @index 01.03.01.02.01
├── loadBot()                       # @index 01.03.01.02.02
├── stopBot()                       # @index 01.03.01.02.03
├── reloadBot()                     # @index 01.03.01.02.04
├── processMessage()                # @index 01.03.01.04.01
├── executeNode()                   # @index 01.03.01.04.04
├── performHealthCheck()            # @index 01.03.01.03.02
└── getRuntimeStats()               # @index 01.03.01.06.01
```

## Конфигурация

### 01.03.01.09 - Переменные окружения
- `WEBHOOK_URL` - URL для webhook'ов
- `USE_POLLING` - Использовать polling вместо webhook'ов
- `NODE_ENV` - Окружение (development/production)

### 01.03.01.10 - Константы
```javascript
this.healthCheckIntervalMs = 30 * 60 * 1000; // 30 минут
this.botsDir = path.join(__dirname, '..', 'data', 'bots');
this.schemasDir = path.join(__dirname, '..', 'data', 'visual_schemas');
```

## Производительность

### 01.03.01.11 - Оптимизации
1. **Map структуры** - быстрый доступ к ботам по ID
2. **Lazy loading** - загрузка NodeProcessor по требованию
3. **Health check** - автоматическое восстановление неисправных ботов
4. **Кеширование** - сохранение конфигураций в памяти

### 01.03.01.12 - Метрики
- Время загрузки бота: ~500-1000ms
- Время обработки сообщения: ~10-50ms
- Память на бота: ~5-10MB
- Максимум ботов: ~100 (зависит от ресурсов)

## Обработка ошибок

### 01.03.01.13 - Типы ошибок
1. **Ошибки загрузки** - неверная конфигурация, отсутствие токена
2. **Ошибки выполнения** - проблемы с API мессенджера
3. **Ошибки схемы** - некорректная визуальная схема
4. **Ошибки сети** - проблемы с подключением

### 01.03.01.14 - Стратегии восстановления
1. **Автоматический перезапуск** - при сбоях адаптера
2. **Деактивация** - при критических ошибках
3. **Логирование** - детальная запись всех ошибок
4. **Уведомления** - оповещение о проблемах

## Связанная документация

- [NodeProcessor](01-node-processor.md) - Обработчик узлов
- [MessengerAdapters](02-messenger-adapters.md) - Адаптеры мессенджеров
- [Logger System](../05-utilities/01-logger.md) - Система логирования
- [API Runtime](../../05-api/04-runtime-api.md) - API среды выполнения

---

**Последнее обновление:** 06.08.2025  
**Автор:** Kiro AI Assistant  
**Версия документации:** 1.0