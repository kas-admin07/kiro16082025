# -*- coding: utf-8 -*-
"""
Обработчики команд для ботов
Содержит базовые команды управления ботами
"""

from commands.command_registry import CommandRegistry
from typing import Dict, Any


@CommandRegistry.register(
    command_name="bot:start",
    description="Запуск бота",
    category="bot",
    language="ru"
)
def start_bot(bot_config: Dict[str, Any]) -> Dict[str, Any]:
    """Запускает бота по конфигурации
    
    Args:
        bot_config: Конфигурация бота
        
    Returns:
        Результат запуска
    """
    bot_id = bot_config.get('id', 'unknown')
    bot_name = bot_config.get('name', 'Безымянный бот')
    
    print(f"Запуск бота: {bot_name} (ID: {bot_id})")
    
    # Здесь будет логика запуска бота
    return {
        'status': 'started',
        'bot_id': bot_id,
        'bot_name': bot_name,
        'message': f"Бот '{bot_name}' успешно запущен"
    }


@CommandRegistry.register(
    command_name="bot:stop",
    description="Остановка бота",
    category="bot",
    language="ru"
)
def stop_bot(bot_id: str) -> Dict[str, Any]:
    """Останавливает бота по ID
    
    Args:
        bot_id: Идентификатор бота
        
    Returns:
        Результат остановки
    """
    print(f"Остановка бота с ID: {bot_id}")
    
    # Здесь будет логика остановки бота
    return {
        'status': 'stopped',
        'bot_id': bot_id,
        'message': f"Бот с ID '{bot_id}' остановлен"
    }


@CommandRegistry.register(
    command_name="bot:status",
    description="Проверка статуса бота",
    category="bot",
    language="ru"
)
def get_bot_status(bot_id: str) -> Dict[str, Any]:
    """Получает статус бота
    
    Args:
        bot_id: Идентификатор бота
        
    Returns:
        Статус бота
    """
    print(f"Проверка статуса бота: {bot_id}")
    
    # Здесь будет логика проверки статуса
    return {
        'bot_id': bot_id,
        'status': 'running',
        'uptime': '00:15:30',
        'message_count': 42
    }


@CommandRegistry.register(
    command_name="bot:menu",
    description="Показать меню бота",
    category="bot",
    language="ru"
)
def show_bot_menu(bot_config: Dict[str, Any], user_id: str = None) -> Dict[str, Any]:
    """Показывает интерактивное меню бота
    
    Args:
        bot_config: Конфигурация бота
        user_id: ID пользователя (опционально)
        
    Returns:
        Данные меню
    """
    # Извлекаем узлы меню из конфигурации
    nodes = bot_config.get('nodes', [])
    menu_nodes = [node for node in nodes if node.get('type') == 'interactive-menu']
    
    if not menu_nodes:
        return {
            'status': 'error',
            'message': 'Меню не найдено в конфигурации бота'
        }
    
    menu_node = menu_nodes[0]
    buttons = menu_node.get('data', {}).get('buttons', [])
    
    return {
        'status': 'success',
        'menu_title': menu_node.get('data', {}).get('title', 'Главное меню'),
        'buttons': buttons,
        'user_id': user_id
    }