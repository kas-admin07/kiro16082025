# -*- coding: utf-8 -*-
"""
Пример использования системы команд
Демонстрирует оба подхода: JSON-загрузчик и Registry с декораторами
"""

import json
from pathlib import Path

# Импортируем наши модули
from commands.command_loader import CommandLoader
from commands.command_registry import CommandRegistry

# Импортируем обработчики для регистрации через декораторы
import handlers.bot_handlers
import handlers.template_handlers


def demo_json_loader():
    """Демонстрация работы с JSON-загрузчиком команд"""
    print("=== Демонстрация JSON-загрузчика команд ===")
    
    # Создаем загрузчик
    loader = CommandLoader()
    
    # Загружаем команды из JSON
    config_path = "config/commands.json"
    loader.load_from_json(config_path)
    
    # Показываем доступные команды
    commands = loader.get_available_commands()
    print(f"Загружено команд: {len(commands)}")
    print("Доступные команды:", commands)
    
    # Пример выполнения команды создания шаблона
    try:
        result = loader.execute("template:create", "Мой первый бот", "basic")
        print("\nРезультат создания шаблона:")
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except Exception as e:
        print(f"Ошибка выполнения команды: {e}")


def demo_registry():
    """Демонстрация работы с Registry команд"""
    print("\n=== Демонстрация Registry команд ===")
    
    # Получаем команды по категориям
    bot_commands = CommandRegistry.get_commands(category="bot")
    template_commands = CommandRegistry.get_commands(category="template")
    
    print(f"Команды ботов: {len(bot_commands)}")
    for cmd_name, metadata in bot_commands.items():
        print(f"  {cmd_name}: {metadata['description']}")
    
    print(f"\nКоманды шаблонов: {len(template_commands)}")
    for cmd_name, metadata in template_commands.items():
        print(f"  {cmd_name}: {metadata['description']}")
    
    # Пример выполнения команды через Registry
    try:
        # Загружаем существующий бот для демонстрации
        bot_config_path = "data/bots/bot_01_main_test_bot.json"
        if Path(bot_config_path).exists():
            with open(bot_config_path, 'r', encoding='utf-8') as f:
                bot_config = json.load(f)
            
            # Выполняем команду показа меню
            result = CommandRegistry.execute("bot:menu", bot_config, "user123")
            print("\nРезультат команды bot:menu:")
            print(json.dumps(result, ensure_ascii=False, indent=2))
        else:
            print(f"Файл бота не найден: {bot_config_path}")
            
    except Exception as e:
        print(f"Ошибка выполнения команды: {e}")


def demo_template_operations():
    """Демонстрация операций с шаблонами"""
    print("\n=== Демонстрация операций с шаблонами ===")
    
    # Создаем новый шаблон
    result = CommandRegistry.execute("template:create", "Интернет-магазин", "advanced")
    template_data = result['structure']
    
    print("Создан шаблон:")
    print(f"  ID: {template_data['id']}")
    print(f"  Название: {template_data['name']}")
    print(f"  Тип: {template_data['type']}")
    
    # Добавляем узел меню к шаблону
    template_data['nodes'].append({
        "id": "main-menu",
        "type": "interactive-menu",
        "position": {"x": 300, "y": 100},
        "data": {
            "title": "Главное меню магазина",
            "buttons": [
                {"text": "Каталог товаров", "action": "show_catalog"},
                {"text": "Корзина", "action": "show_cart"},
                {"text": "Поддержка", "action": "contact_support"}
            ]
        }
    })
    
    # Оптимизируем шаблон
    optimization_result = CommandRegistry.execute("template:optimize", template_data)
    print("\nРезультат оптимизации:")
    print(f"  Узлов до: {optimization_result['original_nodes']}")
    print(f"  Узлов после: {optimization_result['optimized_nodes']}")
    print(f"  Оптимизации: {optimization_result['optimizations']}")
    
    # Сохраняем шаблон
    save_path = "data/templates/shop_template.json"
    save_result = CommandRegistry.execute("template:save", 
                                        optimization_result['template_data'], 
                                        save_path)
    print(f"\nШаблон сохранен: {save_result['status']}")
    print(f"Путь: {save_result['save_path']}")


def main():
    """Главная функция демонстрации"""
    print("Демонстрация модульной системы команд")
    print("=" * 50)
    
    # Демонстрируем JSON-загрузчик
    demo_json_loader()
    
    # Демонстрируем Registry
    demo_registry()
    
    # Демонстрируем операции с шаблонами
    demo_template_operations()
    
    print("\n=== Завершение демонстрации ===")
    print("Система команд готова к использованию!")
    print("\nВозможности масштабирования:")
    print("1. Добавление новых обработчиков в handlers/")
    print("2. Расширение JSON-конфигурации")
    print("3. Использование декораторов для автоматической регистрации")
    print("4. Разделение по языкам и категориям")


if __name__ == "__main__":
    main()