# Backend модуль

## Структура модуля

### 01 - Архитектура и основы
- `01-architecture.md` - Общая архитектура backend
- `02-server-setup.md` - Настройка Express сервера
- `03-middleware.md` - Middleware и обработка запросов

### 02 - Аутентификация и безопасность
- `01-telegram-auth.md` - Система авторизации через Telegram
- `02-jwt-tokens.md` - Работа с JWT токенами
- `03-security.md` - Меры безопасности

### 03 - Система хранения данных
- `01-file-storage.md` - Файловая система хранения
- `02-data-manager.md` - Управление данными
- `03-validation.md` - Валидация данных

### 04 - API Routes
- `01-bots-api.md` - API для управления ботами
- `02-templates-api.md` - API шаблонов
- `03-webhooks.md` - Обработка webhook'ов
- `04-runtime-api.md` - API среды выполнения

### 05 - Утилиты
- `01-logger.md` - Система логирования
- `02-process-manager.md` - Управление процессами
- `03-token-manager.md` - Управление токенами

## Ключевые файлы

- `server.js` - Главный файл сервера
- `utils/FileStorage.js` - Система хранения данных
- `utils/BotRuntime.js` - Среда выполнения ботов
- `routes/` - API маршруты

## Зависимости

- Express.js - веб-фреймворк
- jsonwebtoken - JWT токены
- node-telegram-bot-api - Telegram API
- fs-extra - расширенная работа с файлами