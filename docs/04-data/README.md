# Data модуль - Структуры данных и схемы

## Структура модуля

### 01 - Схемы данных
- `01-bot-schema.md` - Схема конфигурации бота
- `02-user-schema.md` - Схема пользователя
- `03-template-schema.md` - Схема шаблонов
- `04-node-schemas.md` - Схемы узлов

### 02 - Валидация данных
- `01-schema-validator.md` - Валидатор схем
- `02-validation-rules.md` - Правила валидации
- `03-error-handling.md` - Обработка ошибок валидации

### 03 - Файловая структура
- `01-directory-structure.md` - Структура директорий
- `02-file-naming.md` - Соглашения именования
- `03-backup-strategy.md` - Стратегия резервного копирования

### 04 - Миграции данных
- `01-version-control.md` - Контроль версий данных
- `02-migration-scripts.md` - Скрипты миграции
- `03-compatibility.md` - Обратная совместимость

## Ключевые файлы

- `utils/SchemaValidator.js` - Валидатор схем (backend)
- `frontend/src/utils/SchemaValidator.ts` - Валидатор схем (frontend)
- `data/templates/` - Шаблоны ботов
- `data/bots/` - Конфигурации ботов
- `data/users/` - Данные пользователей

## Структура данных

### Бот
```json
{
  "id": "uuid",
  "name": "string",
  "description": "string",
  "token": "string",
  "owner": "telegram_id",
  "schema": "object",
  "status": "active|inactive",
  "created": "timestamp",
  "updated": "timestamp"
}
```

### Пользователь
```json
{
  "telegram_id": "number",
  "username": "string",
  "first_name": "string",
  "bots": ["bot_ids"],
  "created": "timestamp",
  "last_login": "timestamp"
}
```

### Узел схемы
```json
{
  "id": "string",
  "type": "node_type",
  "position": {"x": 0, "y": 0},
  "data": "object",
  "connections": ["node_ids"]
}
```