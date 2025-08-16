# API модуль - REST API документация

## Структура модуля

### 01 - Обзор API
- `01-overview.md` - Общий обзор API
- `02-authentication.md` - Аутентификация
- `03-error-handling.md` - Обработка ошибок
- `04-rate-limiting.md` - Ограничения запросов

### 02 - Endpoints для ботов
- `01-bots-crud.md` - CRUD операции с ботами
- `02-bot-deployment.md` - Развертывание ботов
- `03-bot-statistics.md` - Статистика ботов

### 03 - Endpoints для шаблонов
- `01-templates-list.md` - Список шаблонов
- `02-template-apply.md` - Применение шаблонов
- `03-template-management.md` - Управление шаблонами

### 04 - Webhook endpoints
- `01-telegram-webhooks.md` - Webhook'и Telegram
- `02-webhook-security.md` - Безопасность webhook'ов
- `03-webhook-processing.md` - Обработка webhook'ов

### 05 - Утилитарные endpoints
- `01-health-check.md` - Проверка состояния
- `02-logs.md` - Получение логов
- `03-canvas-log.md` - Логирование канваса

## Базовый URL
```
http://localhost:3002/api
```

## Основные endpoints

### Боты
- `GET /api/bots` - Список ботов пользователя
- `POST /api/bots` - Создание нового бота
- `GET /api/bots/:id` - Получение бота по ID
- `PUT /api/bots/:id` - Обновление бота
- `DELETE /api/bots/:id` - Удаление бота

### Шаблоны
- `GET /api/templates` - Список доступных шаблонов
- `POST /api/templates/:id/apply` - Применение шаблона

### Развертывание
- `POST /api/runtime/deploy/:id` - Развертывание бота
- `POST /api/runtime/stop/:id` - Остановка бота
- `GET /api/runtime/status/:id` - Статус бота

### Webhook'и
- `POST /webhook/:token` - Обработка входящих сообщений

## Форматы данных

Все API endpoints используют JSON для обмена данными.

### Стандартный ответ
```json
{
  "success": true,
  "data": {},
  "message": "string"
}
```

### Ответ с ошибкой
```json
{
  "success": false,
  "error": "error_code",
  "message": "Error description"
}
```