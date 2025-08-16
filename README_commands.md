# Модульная система команд

Масштабируемая архитектура для управления командами ботов с поддержкой JSON-конфигурации и декораторов.

## Структура проекта

```
kiro/
├── commands/                 # Ядро системы команд
│   ├── __init__.py
│   ├── command_loader.py     # JSON-загрузчик команд
│   └── command_registry.py   # Registry с декораторами
├── handlers/                 # Обработчики команд
│   ├── __init__.py
│   ├── bot_handlers.py       # Команды для ботов
│   └── template_handlers.py  # Команды для шаблонов
├── config/                   # Конфигурационные файлы
│   └── commands.json         # JSON-конфигурация команд
├── data/                     # Данные проекта
│   ├── bots/                 # Конфигурации ботов
│   └── templates/            # Шаблоны ботов
└── example_usage.py          # Примеры использования
```

## Подходы к реализации

### 1. JSON-загрузчик (простой старт)

**Использование:**
```python
from commands.command_loader import CommandLoader

# Создаем загрузчик
loader = CommandLoader()

# Загружаем команды из JSON
loader.load_from_json("config/commands.json")

# Выполняем команду
result = loader.execute("bot:start", bot_config)
```

**Преимущества:**
- Быстрая настройка
- Простая конфигурация
- Легкое добавление команд

### 2. Registry с декораторами (продвинутый)

**Использование:**
```python
from commands.command_registry import CommandRegistry

# Регистрация команды через декоратор
@CommandRegistry.register(
    command_name="my:command",
    description="Моя команда",
    category="custom",
    language="ru"
)
def my_handler(param1, param2):
    return {"result": "success"}

# Выполнение команды
result = CommandRegistry.execute("my:command", "arg1", "arg2")
```

**Преимущества:**
- Автоматическая регистрация
- Метаданные команд
- Фильтрация по категориям
- Расширенные возможности

## Доступные команды

### Команды ботов (категория: bot)

| Команда | Описание | Параметры |
|---------|----------|----------|
| `bot:start` | Запуск бота | `bot_config: Dict` |
| `bot:stop` | Остановка бота | `bot_id: str` |
| `bot:status` | Статус бота | `bot_id: str` |
| `bot:menu` | Показать меню | `bot_config: Dict, user_id: str` |

### Команды шаблонов (категория: template)

| Команда | Описание | Параметры |
|---------|----------|----------|
| `template:create` | Создать шаблон | `name: str, type: str` |
| `template:load` | Загрузить шаблон | `path: str` |
| `template:save` | Сохранить шаблон | `data: Dict, path: str` |
| `template:optimize` | Оптимизировать | `data: Dict` |
| `template:list` | Список шаблонов | `dir: str` |

## Конфигурация команд (JSON)

```json
{
  "commands": {
    "bot:start": "handlers.bot_handlers.start_bot",
    "template:create": "handlers.template_handlers.create_bot_template"
  },
  "categories": {
    "bot": {
      "name": "Команды ботов",
      "description": "Управление ботами",
      "language": "ru"
    }
  },
  "settings": {
    "default_language": "ru",
    "auto_reload": true
  }
}
```

## Добавление новых команд

### Способ 1: Через JSON

1. Создайте функцию-обработчик:
```python
# handlers/my_handlers.py
def my_new_command(param1, param2):
    return {"status": "success"}
```

2. Добавьте в `config/commands.json`:
```json
{
  "commands": {
    "my:new": "handlers.my_handlers.my_new_command"
  }
}
```

### Способ 2: Через декоратор

```python
@CommandRegistry.register(
    command_name="my:new",
    description="Новая команда",
    category="custom"
)
def my_new_command(param1, param2):
    return {"status": "success"}
```

## Масштабирование

### Этап 1: Простой JSON (текущий)
- Быстрый старт
- 50 строк кода
- JSON-конфигурация

### Этап 2: Модульная структура
```python
# Автозагрузка из папок
commands/
  bot/
    __init__.py  # register_commands()
    handlers.py
  template/
    __init__.py
    generators.py
```

### Этап 3: Registry с оптимизацией
- Кэширование команд
- Ленивая загрузка
- Метрики выполнения
- Middleware поддержка

## Запуск примера

```bash
# Переход в директорию проекта
cd c:\Users\пользователь\Documents\kiro

# Запуск демонстрации
python example_usage.py
```

## Безопасность и лучшие практики

1. **Валидация параметров** - проверяйте входные данные
2. **Обработка ошибок** - используйте try/except блоки
3. **Логирование** - записывайте выполнение команд
4. **Изоляция** - команды не должны влиять друг на друга
5. **Документация** - описывайте параметры и возвращаемые значения

## Миграция между подходами

Система спроектирована для легкой миграции:
- JSON → Registry: добавьте декораторы к существующим функциям
- Registry → Модульная: разнесите команды по папкам
- Все подходы совместимы и могут использоваться одновременно

## Поддержка языков

Система поддерживает разделение команд по языкам:
```python
# Получить команды только на русском
ru_commands = CommandRegistry.get_commands(language="ru")

# Получить команды определенной категории
bot_commands = CommandRegistry.get_commands(category="bot")
```

Это позволяет создавать многоязычные боты с локализованными командами.