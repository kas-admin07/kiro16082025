# Руководство по миграции системы команд

Пошаговое руководство для перехода от простого к сложному подходу.

## Этап 1 → Этап 2: JSON к модульной структуре

### Текущее состояние (Этап 1)
```
config/commands.json - все команды в одном файле
handlers/ - обработчики в отдельных файлах
```

### Целевое состояние (Этап 2)
```
commands/
  bot/
    __init__.py
    handlers.py
    config.json
  template/
    __init__.py
    handlers.py
    config.json
```

### Шаги миграции:

1. **Создайте модульные директории:**
```bash
mkdir commands\bot
mkdir commands\template
```

2. **Разделите JSON-конфигурацию:**
```json
# commands/bot/config.json
{
  "commands": {
    "bot:start": "commands.bot.handlers.start_bot",
    "bot:stop": "commands.bot.handlers.stop_bot"
  }
}

# commands/template/config.json
{
  "commands": {
    "template:create": "commands.template.handlers.create_bot_template"
  }
}
```

3. **Переместите обработчики:**
```python
# commands/bot/handlers.py
def start_bot(bot_config):
    # Код из handlers/bot_handlers.py
    pass
```

4. **Создайте автозагрузчики:**
```python
# commands/bot/__init__.py
from ..command_loader import CommandLoader

def register_commands(loader: CommandLoader):
    loader.load_from_json("commands/bot/config.json")
```

## Этап 2 → Этап 3: Модульная к Registry

### Шаги миграции:

1. **Добавьте декораторы к существующим функциям:**
```python
# Было:
def start_bot(bot_config):
    pass

# Стало:
@CommandRegistry.register(
    command_name="bot:start",
    description="Запуск бота",
    category="bot"
)
def start_bot(bot_config):
    pass
```

2. **Создайте гибридный загрузчик:**
```python
class HybridLoader:
    def __init__(self):
        self.json_loader = CommandLoader()
        self.registry = CommandRegistry()
    
    def execute(self, command_name, *args, **kwargs):
        # Сначала пробуем Registry
        try:
            return self.registry.execute(command_name, *args, **kwargs)
        except ValueError:
            # Затем JSON-загрузчик
            return self.json_loader.execute(command_name, *args, **kwargs)
```

3. **Постепенно переводите команды на декораторы**

## Совместимость подходов

### Использование обоих подходов одновременно:
```python
# main.py
from commands.command_loader import CommandLoader
from commands.command_registry import CommandRegistry

# Загружаем JSON-команды
loader = CommandLoader()
loader.load_from_json("config/commands.json")

# Импортируем модули с декораторами
import handlers.bot_handlers
import handlers.template_handlers

# Выполняем команды из любого источника
def execute_command(command_name, *args, **kwargs):
    try:
        # Сначала пробуем Registry
        return CommandRegistry.execute(command_name, *args, **kwargs)
    except ValueError:
        # Затем JSON-загрузчик
        return loader.execute(command_name, *args, **kwargs)
```

## Рекомендации по миграции

### Когда мигрировать:
- **Этап 1 → 2**: Когда команд становится > 20
- **Этап 2 → 3**: Когда нужны метаданные и фильтрация

### Стратегия миграции:
1. **Постепенная** - переводите по одной категории команд
2. **Тестирование** - проверяйте каждый этап
3. **Обратная совместимость** - сохраняйте старые интерфейсы

### Контрольные точки:
- [ ] Все команды работают после миграции
- [ ] Производительность не ухудшилась
- [ ] Документация обновлена
- [ ] Тесты пройдены

## Откат изменений

В случае проблем можно быстро откатиться:

```python
# Временный откат к JSON
loader = CommandLoader()
loader.load_from_json("config/commands_backup.json")

# Отключение Registry
CommandRegistry.clear()
```

## Производительность

| Подход | Время загрузки | Время выполнения | Память |
|--------|---------------|------------------|--------|
| JSON | ~10ms | ~1ms | Низкое |
| Registry | ~5ms | ~0.5ms | Среднее |
| Гибридный | ~15ms | ~1.5ms | Высокое |

**Рекомендация:** Используйте гибридный подход только во время миграции.