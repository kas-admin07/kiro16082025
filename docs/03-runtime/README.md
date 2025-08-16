# Runtime модуль - Система выполнения ботов

## Структура модуля

### 01 - Основы среды выполнения
- `01-bot-runtime.md` - Класс BotRuntime
- `02-execution-engine.md` - Движок выполнения
- `03-node-processor.md` - Обработчик узлов

### 02 - Адаптеры мессенджеров
- `01-messenger-adapter.md` - Базовый адаптер
- `02-telegram-adapter.md` - Telegram адаптер
- `03-max-adapter.md` - Max адаптер
- `04-adapter-factory.md` - Фабрика адаптеров

### 03 - Обработка сообщений
- `01-message-processing.md` - Обработка входящих сообщений
- `02-webhook-handling.md` - Обработка webhook'ов
- `03-response-generation.md` - Генерация ответов

### 04 - Управление ботами
- `01-bot-deployment.md` - Развертывание ботов
- `02-bot-lifecycle.md` - Жизненный цикл ботов
- `03-bot-monitoring.md` - Мониторинг работы

## Ключевые файлы

- `utils/BotRuntime.js` - Основной класс среды выполнения
- `utils/ExecutionEngine.js` - Движок выполнения логики
- `utils/NodeProcessor.js` - Обработчик узлов схемы
- `utils/MessengerAdapter.js` - Базовый адаптер мессенджеров
- `utils/TelegramAdapter.js` - Адаптер для Telegram
- `utils/BotDeploymentManager.js` - Менеджер развертывания

## Принципы работы

1. **Загрузка конфигурации** - чтение схемы бота из JSON
2. **Инициализация адаптера** - подключение к мессенджеру
3. **Обработка сообщений** - выполнение логики по схеме
4. **Генерация ответов** - отправка результатов пользователю

## Поддерживаемые узлы

- Entry Point - точка входа
- Command - обработка команд
- Interactive Menu - интерактивные меню
- Action Send Message - отправка сообщений
- Switch Command - переключение команд
- Multi Node - составные узлы