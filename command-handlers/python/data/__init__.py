"""Модуль обработки данных
Содержит команды для работы с файлами и обработки данных
"""

import json
import csv
import os
from typing import Any, Dict, List, Optional, Union
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

# Типы для команд обработки данных
DataDict = Dict[str, Any]
DataList = List[DataDict]

def read_json(params: Dict[str, Any]) -> DataDict:
    """Читает JSON файл
    
    Args:
        params: словарь с ключом 'file_path'
        
    Returns:
        Dict: содержимое JSON файла
    """
    file_path = params.get('file_path')
    if not file_path:
        raise ValueError("Параметр file_path обязателен")
    
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Файл {file_path} не найден")
    
    try:
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        logger.info(f"JSON файл {file_path} успешно прочитан")
        return data
        
    except json.JSONDecodeError as e:
        raise ValueError(f"Ошибка парсинга JSON: {e}")

def write_json(params: Dict[str, Any]) -> bool:
    """Записывает данные в JSON файл
    
    Args:
        params: словарь с ключами 'file_path' и 'data'
        
    Returns:
        bool: True если запись успешна
    """
    file_path = params.get('file_path')
    data = params.get('data')
    
    if not file_path:
        raise ValueError("Параметр file_path обязателен")
    if data is None:
        raise ValueError("Параметр data обязателен")
    
    path = Path(file_path)
    # Создаем директорию если не существует
    path.parent.mkdir(parents=True, exist_ok=True)
    
    try:
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        logger.info(f"Данные записаны в JSON файл {file_path}")
        return True
        
    except Exception as e:
        raise RuntimeError(f"Ошибка записи JSON: {e}")

def read_csv(params: Dict[str, Any]) -> DataList:
    """Читает CSV файл
    
    Args:
        params: словарь с ключом 'file_path' и опциональным 'delimiter'
        
    Returns:
        List[Dict]: список словарей с данными CSV
    """
    file_path = params.get('file_path')
    delimiter = params.get('delimiter', ',')
    
    if not file_path:
        raise ValueError("Параметр file_path обязателен")
    
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Файл {file_path} не найден")
    
    try:
        data = []
        with open(path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f, delimiter=delimiter)
            data = list(reader)
        
        logger.info(f"CSV файл {file_path} успешно прочитан, строк: {len(data)}")
        return data
        
    except Exception as e:
        raise RuntimeError(f"Ошибка чтения CSV: {e}")

def write_csv(params: Dict[str, Any]) -> bool:
    """Записывает данные в CSV файл
    
    Args:
        params: словарь с ключами 'file_path', 'data' и опциональным 'delimiter'
        
    Returns:
        bool: True если запись успешна
    """
    file_path = params.get('file_path')
    data = params.get('data')
    delimiter = params.get('delimiter', ',')
    
    if not file_path:
        raise ValueError("Параметр file_path обязателен")
    if not data or not isinstance(data, list):
        raise ValueError("Параметр data должен быть непустым списком")
    
    path = Path(file_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    
    try:
        if data:
            fieldnames = data[0].keys()
            
            with open(path, 'w', newline='', encoding='utf-8') as f:
                writer = csv.DictWriter(f, fieldnames=fieldnames, delimiter=delimiter)
                writer.writeheader()
                writer.writerows(data)
        
        logger.info(f"Данные записаны в CSV файл {file_path}, строк: {len(data)}")
        return True
        
    except Exception as e:
        raise RuntimeError(f"Ошибка записи CSV: {e}")

def filter_data(params: Dict[str, Any]) -> DataList:
    """Фильтрует данные по условию
    
    Args:
        params: словарь с ключами 'data', 'field', 'value' и опциональным 'operator'
        
    Returns:
        List[Dict]: отфильтрованные данные
    """
    data = params.get('data')
    field = params.get('field')
    value = params.get('value')
    operator = params.get('operator', 'eq')  # eq, ne, gt, lt, contains
    
    if not data or not isinstance(data, list):
        raise ValueError("Параметр data должен быть списком")
    if not field:
        raise ValueError("Параметр field обязателен")
    
    filtered = []
    
    for item in data:
        if field not in item:
            continue
            
        item_value = item[field]
        
        if operator == 'eq' and item_value == value:
            filtered.append(item)
        elif operator == 'ne' and item_value != value:
            filtered.append(item)
        elif operator == 'gt' and item_value > value:
            filtered.append(item)
        elif operator == 'lt' and item_value < value:
            filtered.append(item)
        elif operator == 'contains' and str(value).lower() in str(item_value).lower():
            filtered.append(item)
    
    logger.info(f"Данные отфильтрованы: {len(filtered)} из {len(data)} записей")
    return filtered

def transform_data(params: Dict[str, Any]) -> DataList:
    """Трансформирует данные по заданным правилам
    
    Args:
        params: словарь с ключами 'data' и 'transformations'
        
    Returns:
        List[Dict]: трансформированные данные
    """
    data = params.get('data')
    transformations = params.get('transformations', {})
    
    if not data or not isinstance(data, list):
        raise ValueError("Параметр data должен быть списком")
    
    transformed = []
    
    for item in data:
        new_item = item.copy()
        
        for field, transformation in transformations.items():
            if field in new_item:
                if transformation == 'upper':
                    new_item[field] = str(new_item[field]).upper()
                elif transformation == 'lower':
                    new_item[field] = str(new_item[field]).lower()
                elif transformation == 'strip':
                    new_item[field] = str(new_item[field]).strip()
                elif isinstance(transformation, dict) and 'replace' in transformation:
                    old_val = transformation['replace']['old']
                    new_val = transformation['replace']['new']
                    new_item[field] = str(new_item[field]).replace(old_val, new_val)
        
        transformed.append(new_item)
    
    logger.info(f"Данные трансформированы: {len(transformed)} записей")
    return transformed

def register_commands(registry) -> None:
    """Регистрирует все команды модуля в реестре
    
    Args:
        registry: экземпляр реестра команд
    """
    # Регистрируем команды с префиксом "data:"
    registry.register('data:read_json', read_json)
    registry.register('data:write_json', write_json)
    registry.register('data:read_csv', read_csv)
    registry.register('data:write_csv', write_csv)
    registry.register('data:filter', filter_data)
    registry.register('data:transform', transform_data)
    
    logger.info('Модуль обработки данных зарегистрирован')