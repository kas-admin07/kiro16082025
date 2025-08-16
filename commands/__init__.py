# -*- coding: utf-8 -*-
"""
Модуль управления командами
Поддерживает модульную архитектуру с разделением по языкам и назначению
"""

from .command_loader import CommandLoader
from .command_registry import CommandRegistry

__all__ = ['CommandLoader', 'CommandRegistry']