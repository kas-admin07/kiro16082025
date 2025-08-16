# -*- coding: utf-8 -*-
"""
Загрузчик команд с поддержкой JSON-конфигурации
Поддерживает модульную архитектуру и динамическую загрузку
"""

import json
import importlib
from typing import Dict, Any, Callable
from pathlib import Path


class CommandLoader:
    """Загрузчик команд из JSON-конфигурации"""
    
    def __init__(self):
        self.commands: Dict[str, Callable] = {}
        self.config_cache: Dict[str, Dict] = {}
    
    def load_from_json(self, config_path: str) -> None:
        """Загружает команды из JSON-файла
        
        Args:
            config_path: Путь к JSON-файлу с конфигурацией команд
        """
        try:
            with open(config_path, 'r', encoding='utf-8') as f:
                config = json.load(f)
            
            self.config_cache[config_path] = config
            
            # Загружаем команды из конфигурации
            if 'commands' in config:
                for command_name, handler_path in config['commands'].items():
                    self._load_handler(command_name, handler_path)
                    
        except FileNotFoundError:
            print(f"Файл конфигурации не найден: {config_path}")
        except json.JSONDecodeError as e:
            print(f"Ошибка парсинга JSON: {e}")
        except Exception as e:
            print(f"Ошибка загрузки команд: {e}")
    
    def _load_handler(self, command_name: str, handler_path: str) -> None:
        """Загружает обработчик команды по пути
        
        Args:
            command_name: Имя команды
            handler_path: Путь к обработчику в формате 'module.function'
        """
        try:
            module_path, function_name = handler_path.rsplit('.', 1)
            module = importlib.import_module(module_path)
            handler = getattr(module, function_name)
            self.commands[command_name] = handler
            
        except (ValueError, ImportError, AttributeError) as e:
            print(f"Ошибка загрузки обработчика {handler_path}: {e}")
    
    def execute(self, command_name: str, *args, **kwargs) -> Any:
        """Выполняет команду по имени
        
        Args:
            command_name: Имя команды
            *args: Позиционные аргументы
            **kwargs: Именованные аргументы
            
        Returns:
            Результат выполнения команды
        """
        if command_name not in self.commands:
            raise ValueError(f"Команда '{command_name}' не найдена")
        
        try:
            return self.commands[command_name](*args, **kwargs)
        except Exception as e:
            print(f"Ошибка выполнения команды '{command_name}': {e}")
            raise
    
    def get_available_commands(self) -> list:
        """Возвращает список доступных команд"""
        return list(self.commands.keys())
    
    def reload_config(self, config_path: str) -> None:
        """Перезагружает конфигурацию команд
        
        Args:
            config_path: Путь к JSON-файлу
        """
        # Очищаем старые команды из этого файла
        if config_path in self.config_cache:
            old_config = self.config_cache[config_path]
            if 'commands' in old_config:
                for cmd_name in old_config['commands'].keys():
                    self.commands.pop(cmd_name, None)
        
        # Загружаем новую конфигурацию
        self.load_from_json(config_path)