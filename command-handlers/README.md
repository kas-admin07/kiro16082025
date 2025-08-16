# Command Handlers - Словари команд

Самописное решение для обработки команд с архитектурой:
**Язык → Функция → Команды**

## Структура проекта

```
command-handlers/
├── README.md
├── typescript/
│   ├── registry.ts      # Центральный реестр TS команд
│   ├── executor.ts      # Исполнитель команд
│   ├── user/           # Пользовательские команды
│   ├── auth/           # Авторизация
│   ├── api/            # API команды
│   └── react/          # React компоненты как команды
├── python/
│   ├── registry.py     # Центральный реестр Python команд
│   ├── executor.py     # Исполнитель команд
│   ├── user/           # Пользовательские команды
│   ├── data/           # Обработка данных
│   └── ml/             # Машинное обучение
└── shared/
    └── types.json      # Общие типы команд
```

## Принципы

- **Модульность**: каждая функция в отдельной папке
- **Ленивая загрузка**: команды загружаются по требованию
- **Простота**: минимум абстракций
- **Типизация**: TypeScript для фронтенда
- **Обработка ошибок**: graceful fallback для неизвестных команд

## Использование

### TypeScript
```typescript
import { CommandRegistry } from './typescript/registry';

const registry = new CommandRegistry();
const result = await registry.execute('user:create', { name: 'John' });
```

### Python
```python
from python.registry import CommandRegistry

registry = CommandRegistry()
result = registry.execute('data:process', {'file': 'data.csv'})
```

## Добавление новых команд

1. Создать обработчик в соответствующей папке
2. Зарегистрировать в registry
3. Команда автоматически доступна для использования

## Конфигурация

Все команды конфигурируются через registry файлы.
Никаких внешних зависимостей не требуется.