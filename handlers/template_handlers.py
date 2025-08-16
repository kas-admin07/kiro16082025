# -*- coding: utf-8 -*-
"""
Обработчики команд для шаблонов ботов
Содержит команды создания, управления и оптимизации шаблонов
"""

from commands.command_registry import CommandRegistry
from typing import Dict, Any, List
import json
from pathlib import Path


@CommandRegistry.register(
    command_name="template:create",
    description="Создание нового шаблона бота",
    category="template",
    language="ru"
)
def create_bot_template(template_name: str, template_type: str = "basic") -> Dict[str, Any]:
    """Создает новый шаблон бота
    
    Args:
        template_name: Имя шаблона
        template_type: Тип шаблона (basic, advanced, custom)
        
    Returns:
        Результат создания шаблона
    """
    print(f"Создание шаблона: {template_name} (тип: {template_type})")
    
    # Базовая структура шаблона
    template_structure = {
        "id": f"template_{template_name.lower().replace(' ', '_')}",
        "name": template_name,
        "type": template_type,
        "description": f"Шаблон бота: {template_name}",
        "version": "1.0.0",
        "nodes": [
            {
                "id": "entry-point",
                "type": "entry-point",
                "position": {"x": 100, "y": 100},
                "data": {
                    "title": "Точка входа",
                    "message": "Добро пожаловать!"
                }
            }
        ],
        "connections": [],
        "settings": {
            "language": "ru",
            "timezone": "Europe/Moscow"
        }
    }
    
    return {
        'status': 'created',
        'template_name': template_name,
        'template_id': template_structure['id'],
        'structure': template_structure
    }


@CommandRegistry.register(
    command_name="template:load",
    description="Загрузка шаблона из файла",
    category="template",
    language="ru"
)
def load_template(template_path: str) -> Dict[str, Any]:
    """Загружает шаблон из JSON-файла
    
    Args:
        template_path: Путь к файлу шаблона
        
    Returns:
        Загруженный шаблон
    """
    try:
        with open(template_path, 'r', encoding='utf-8') as f:
            template_data = json.load(f)
        
        return {
            'status': 'loaded',
            'template_path': template_path,
            'template_data': template_data
        }
    
    except FileNotFoundError:
        return {
            'status': 'error',
            'message': f'Файл шаблона не найден: {template_path}'
        }
    except json.JSONDecodeError as e:
        return {
            'status': 'error',
            'message': f'Ошибка парсинга JSON: {e}'
        }


@CommandRegistry.register(
    command_name="template:save",
    description="Сохранение шаблона в файл",
    category="template",
    language="ru"
)
def save_template(template_data: Dict[str, Any], save_path: str) -> Dict[str, Any]:
    """Сохраняет шаблон в JSON-файл
    
    Args:
        template_data: Данные шаблона
        save_path: Путь для сохранения
        
    Returns:
        Результат сохранения
    """
    try:
        # Создаем директорию если не существует
        Path(save_path).parent.mkdir(parents=True, exist_ok=True)
        
        with open(save_path, 'w', encoding='utf-8') as f:
            json.dump(template_data, f, ensure_ascii=False, indent=2)
        
        return {
            'status': 'saved',
            'save_path': save_path,
            'template_id': template_data.get('id', 'unknown')
        }
    
    except Exception as e:
        return {
            'status': 'error',
            'message': f'Ошибка сохранения: {e}'
        }


@CommandRegistry.register(
    command_name="template:optimize",
    description="Оптимизация шаблона бота",
    category="template",
    language="ru"
)
def optimize_template(template_data: Dict[str, Any]) -> Dict[str, Any]:
    """Оптимизирует структуру шаблона
    
    Args:
        template_data: Данные шаблона для оптимизации
        
    Returns:
        Оптимизированный шаблон
    """
    optimized = template_data.copy()
    optimizations = []
    
    # Удаляем дублирующиеся узлы
    nodes = optimized.get('nodes', [])
    unique_nodes = []
    seen_ids = set()
    
    for node in nodes:
        node_id = node.get('id')
        if node_id not in seen_ids:
            unique_nodes.append(node)
            seen_ids.add(node_id)
        else:
            optimizations.append(f"Удален дублирующийся узел: {node_id}")
    
    optimized['nodes'] = unique_nodes
    
    # Очищаем неиспользуемые соединения
    connections = optimized.get('connections', [])
    valid_connections = []
    
    for conn in connections:
        source_exists = any(n.get('id') == conn.get('source') for n in unique_nodes)
        target_exists = any(n.get('id') == conn.get('target') for n in unique_nodes)
        
        if source_exists and target_exists:
            valid_connections.append(conn)
        else:
            optimizations.append(f"Удалено недействительное соединение: {conn}")
    
    optimized['connections'] = valid_connections
    
    return {
        'status': 'optimized',
        'original_nodes': len(nodes),
        'optimized_nodes': len(unique_nodes),
        'original_connections': len(connections),
        'optimized_connections': len(valid_connections),
        'optimizations': optimizations,
        'template_data': optimized
    }


@CommandRegistry.register(
    command_name="template:list",
    description="Список доступных шаблонов",
    category="template",
    language="ru"
)
def list_templates(templates_dir: str = "data/templates") -> Dict[str, Any]:
    """Возвращает список доступных шаблонов
    
    Args:
        templates_dir: Директория с шаблонами
        
    Returns:
        Список шаблонов
    """
    templates_path = Path(templates_dir)
    templates = []
    
    if templates_path.exists():
        for template_file in templates_path.glob('*.json'):
            try:
                with open(template_file, 'r', encoding='utf-8') as f:
                    template_data = json.load(f)
                
                templates.append({
                    'file': str(template_file),
                    'id': template_data.get('id', 'unknown'),
                    'name': template_data.get('name', template_file.stem),
                    'type': template_data.get('type', 'unknown'),
                    'version': template_data.get('version', '1.0.0')
                })
            
            except Exception as e:
                print(f"Ошибка чтения шаблона {template_file}: {e}")
    
    return {
        'status': 'success',
        'templates_dir': str(templates_path),
        'count': len(templates),
        'templates': templates
    }