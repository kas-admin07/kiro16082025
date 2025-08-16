"""Центральный реестр команд Python
Управляет регистрацией и выполнением команд по паттерну функция:команда
"""

import asyncio
import importlib
import logging
from typing import Any, Callable, Dict, List, Optional, Union
from dataclasses import dataclass
from datetime import datetime

# Настройка логирования
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Типы для обработчиков команд
CommandHandler = Callable[[Any], Union[Any, asyncio.Future]]

@dataclass
class CommandResult:
    """Результат выполнения команды"""
    success: bool
    data: Any = None
    error: Optional[str] = None
    execution_time: Optional[float] = None

class CommandRegistry:
    """Реестр команд Python с поддержкой синхронных и асинхронных обработчиков"""
    
    def __init__(self):
        self._commands: Dict[str, CommandHandler] = {}
        self._modules: Dict[str, bool] = {}
        self._logger = logger
    
    def register(self, key: str, handler: CommandHandler) -> None:
        """Регистрирует команду в реестре
        
        Args:
            key: ключ команды в формате "функция:команда"
            handler: обработчик команды (синхронный или асинхронный)
        """
        if key in self._commands:
            self._logger.warning(f"Команда {key} уже зарегистрирована, перезаписываем")
        
        self._commands[key] = handler
        self._logger.debug(f"Команда {key} зарегистрирована")
    
    async def execute(self, key: str, params: Any = None) -> CommandResult:
        """Выполняет команду по ключу
        
        Args:
            key: ключ команды
            params: параметры для команды
            
        Returns:
            CommandResult: результат выполнения команды
        """
        start_time = datetime.now()
        
        try:
            # Ленивая загрузка модуля если не загружен
            await self._ensure_module_loaded(key)
            
            handler = self._commands.get(key)
            if not handler:
                return CommandResult(
                    success=False,
                    error=f"Команда {key} не найдена"
                )
            
            # Выполняем команду (синхронную или асинхронную)
            if asyncio.iscoroutinefunction(handler):
                result = await handler(params)
            else:
                result = handler(params)
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            return CommandResult(
                success=True,
                data=result,
                execution_time=execution_time
            )
            
        except Exception as e:
            execution_time = (datetime.now() - start_time).total_seconds()
            error_msg = str(e) if str(e) else "Неизвестная ошибка"
            
            self._logger.error(f"Ошибка выполнения команды {key}: {error_msg}")
            
            return CommandResult(
                success=False,
                error=error_msg,
                execution_time=execution_time
            )
    
    def execute_sync(self, key: str, params: Any = None) -> CommandResult:
        """Синхронная версия execute для совместимости
        
        Args:
            key: ключ команды
            params: параметры для команды
            
        Returns:
            CommandResult: результат выполнения команды
        """
        try:
            loop = asyncio.get_event_loop()
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
        
        return loop.run_until_complete(self.execute(key, params))
    
    def has(self, key: str) -> bool:
        """Проверяет существование команды
        
        Args:
            key: ключ команды
            
        Returns:
            bool: True если команда существует
        """
        return key in self._commands
    
    def list_commands(self) -> List[str]:
        """Возвращает список всех зарегистрированных команд
        
        Returns:
            List[str]: массив ключей команд
        """
        return list(self._commands.keys())
    
    def list_by_module(self, module: str) -> List[str]:
        """Возвращает команды по функции
        
        Args:
            module: название функции
            
        Returns:
            List[str]: массив команд функции
        """
        prefix = f"{module}:"
        return [key for key in self._commands.keys() if key.startswith(prefix)]
    
    async def _ensure_module_loaded(self, key: str) -> None:
        """Ленивая загрузка модуля команд
        
        Args:
            key: ключ команды
        """
        module_name = key.split(':')[0]
        
        if module_name in self._modules:
            return
        
        try:
            # Динамический импорт модуля
            module_path = f".{module_name}"
            module = importlib.import_module(module_path, package=__package__)
            
            # Регистрируем команды из модуля
            if hasattr(module, 'register_commands'):
                module.register_commands(self)
            
            self._modules[module_name] = True
            self._logger.info(f"Модуль {module_name} загружен")
            
        except ImportError as e:
            self._logger.warning(f"Не удалось загрузить модуль {module_name}: {e}")
            self._modules[module_name] = False
    
    def clear(self) -> None:
        """Очищает все команды (для тестирования)"""
        self._commands.clear()
        self._modules.clear()
        self._logger.info("Реестр команд очищен")
    
    def get_stats(self) -> Dict[str, Any]:
        """Возвращает статистику реестра
        
        Returns:
            Dict: статистика реестра
        """
        modules = {}
        for key in self._commands.keys():
            module = key.split(':')[0]
            modules[module] = modules.get(module, 0) + 1
        
        return {
            'total_commands': len(self._commands),
            'loaded_modules': len([m for m, loaded in self._modules.items() if loaded]),
            'failed_modules': len([m for m, loaded in self._modules.items() if not loaded]),
            'commands_by_module': modules
        }

# Глобальный экземпляр реестра
command_registry = CommandRegistry()