# -*- coding: utf-8 -*-
"""
Реестр команд с поддержкой декораторов
Для продвинутого управления командами и автоматической регистрации
"""

from typing import Dict, Callable, Any, Optional
from functools import wraps


class CommandRegistry:
    """Реестр команд с поддержкой декораторов"""
    
    _instance = None
    _commands: Dict[str, Callable] = {}
    _metadata: Dict[str, Dict[str, Any]] = {}
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    @classmethod
    def register(cls, command_name: str, 
                 description: str = "", 
                 category: str = "general",
                 language: str = "ru") -> Callable:
        """Декоратор для регистрации команд
        
        Args:
            command_name: Имя команды
            description: Описание команды
            category: Категория команды (bot, template, system)
            language: Язык команды (ru, en)
            
        Returns:
            Декорированная функция
        """
        def decorator(func: Callable) -> Callable:
            cls._commands[command_name] = func
            cls._metadata[command_name] = {
                'description': description,
                'category': category,
                'language': language,
                'function_name': func.__name__
            }
            
            @wraps(func)
            def wrapper(*args, **kwargs):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    print(f"Ошибка выполнения команды '{command_name}': {e}")
                    raise
            
            return wrapper
        return decorator
    
    @classmethod
    def execute(cls, command_name: str, *args, **kwargs) -> Any:
        """Выполняет зарегистрированную команду
        
        Args:
            command_name: Имя команды
            *args: Позиционные аргументы
            **kwargs: Именованные аргументы
            
        Returns:
            Результат выполнения команды
        """
        if command_name not in cls._commands:
            raise ValueError(f"Команда '{command_name}' не зарегистрирована")
        
        return cls._commands[command_name](*args, **kwargs)
    
    @classmethod
    def get_commands(cls, category: Optional[str] = None, 
                    language: Optional[str] = None) -> Dict[str, Dict]:
        """Возвращает список команд с фильтрацией
        
        Args:
            category: Фильтр по категории
            language: Фильтр по языку
            
        Returns:
            Словарь команд с метаданными
        """
        result = {}
        
        for cmd_name, metadata in cls._metadata.items():
            if category and metadata.get('category') != category:
                continue
            if language and metadata.get('language') != language:
                continue
            
            result[cmd_name] = metadata.copy()
        
        return result
    
    @classmethod
    def unregister(cls, command_name: str) -> bool:
        """Удаляет команду из реестра
        
        Args:
            command_name: Имя команды
            
        Returns:
            True если команда была удалена
        """
        if command_name in cls._commands:
            del cls._commands[command_name]
            cls._metadata.pop(command_name, None)
            return True
        return False
    
    @classmethod
    def clear(cls) -> None:
        """Очищает весь реестр команд"""
        cls._commands.clear()
        cls._metadata.clear()
    
    @classmethod
    def get_command_info(cls, command_name: str) -> Optional[Dict[str, Any]]:
        """Возвращает информацию о команде
        
        Args:
            command_name: Имя команды
            
        Returns:
            Метаданные команды или None
        """
        return cls._metadata.get(command_name)