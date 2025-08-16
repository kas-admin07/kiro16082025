"""Пример использования Python части архитектуры словарей команд
Демонстрирует основные возможности системы
"""

import asyncio
import json
import tempfile
from pathlib import Path
from registry import command_registry

# Регистрируем простые команды для демонстрации
def demo_hello(params):
    """Простая команда приветствия"""
    name = params.get('name', 'Мир') if params else 'Мир'
    return f"Привет, {name}!"

def demo_calculate(params):
    """Команда для математических вычислений"""
    if not params:
        raise ValueError("Параметры обязательны")
    
    a = params.get('a')
    b = params.get('b')
    operation = params.get('operation')
    
    if a is None or b is None or operation is None:
        raise ValueError("Параметры a, b и operation обязательны")
    
    operations = {
        'add': lambda x, y: x + y,
        'subtract': lambda x, y: x - y,
        'multiply': lambda x, y: x * y,
        'divide': lambda x, y: x / y if y != 0 else None
    }
    
    if operation not in operations:
        raise ValueError(f"Неизвестная операция: {operation}")
    
    if operation == 'divide' and b == 0:
        raise ValueError("Деление на ноль")
    
    return operations[operation](a, b)

async def demo_async_task(params):
    """Асинхронная команда с задержкой"""
    delay = params.get('delay', 1.0) if params else 1.0
    await asyncio.sleep(delay)
    return f"Асинхронная задача выполнена через {delay}с"

def register_demo_commands():
    """Регистрирует демонстрационные команды"""
    command_registry.register('demo:hello', demo_hello)
    command_registry.register('demo:calculate', demo_calculate)
    command_registry.register('demo:async_task', demo_async_task)
    print("Демонстрационные команды зарегистрированы")

async def basic_demo():
    """Базовая демонстрация команд"""
    print("=== Базовая демонстрация ===")
    
    # Простая команда
    result1 = await command_registry.execute('demo:hello', {'name': 'Разработчик'})
    print(f"Результат 1: {result1.data if result1.success else result1.error}")
    
    # Команда с вычислениями
    result2 = await command_registry.execute('demo:calculate', {
        'a': 10,
        'b': 5,
        'operation': 'multiply'
    })
    print(f"Результат 2: {result2.data if result2.success else result2.error}")
    
    # Асинхронная команда
    result3 = await command_registry.execute('demo:async_task', {'delay': 0.5})
    print(f"Результат 3: {result3.data if result3.success else result3.error}")
    
    # Команда с ошибкой
    result4 = await command_registry.execute('demo:calculate', {
        'a': 10,
        'b': 0,
        'operation': 'divide'
    })
    print(f"Результат 4 (ошибка): {result4.error if not result4.success else result4.data}")

async def data_commands_demo():
    """Демонстрация команд обработки данных"""
    print("\n=== Демонстрация команд обработки данных ===")
    
    # Создаем временные файлы для демонстрации
    with tempfile.TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)
        
        # Тестовые данные
        test_data = {
            'users': [
                {'id': 1, 'name': 'Иван', 'age': 25},
                {'id': 2, 'name': 'Мария', 'age': 30},
                {'id': 3, 'name': 'Петр', 'age': 35}
            ],
            'created_at': '2024-01-01T00:00:00Z'
        }
        
        json_file = temp_path / 'test_data.json'
        csv_file = temp_path / 'users.csv'
        
        try:
            # Запись JSON
            result1 = await command_registry.execute('data:write_json', {
                'file_path': str(json_file),
                'data': test_data
            })
            print(f"Запись JSON: {result1.data if result1.success else result1.error}")
            
            # Чтение JSON
            result2 = await command_registry.execute('data:read_json', {
                'file_path': str(json_file)
            })
            print(f"Чтение JSON: {len(result2.data['users']) if result2.success else result2.error} пользователей")
            
            # Запись CSV
            result3 = await command_registry.execute('data:write_csv', {
                'file_path': str(csv_file),
                'data': test_data['users']
            })
            print(f"Запись CSV: {result3.data if result3.success else result3.error}")
            
            # Чтение CSV
            result4 = await command_registry.execute('data:read_csv', {
                'file_path': str(csv_file)
            })
            print(f"Чтение CSV: {len(result4.data) if result4.success else result4.error} записей")
            
            # Фильтрация данных
            result5 = await command_registry.execute('data:filter', {
                'data': test_data['users'],
                'field': 'age',
                'value': 30,
                'operator': 'gt'
            })
            print(f"Фильтрация (возраст > 30): {len(result5.data) if result5.success else result5.error} записей")
            
            # Трансформация данных
            result6 = await command_registry.execute('data:transform', {
                'data': test_data['users'],
                'transformations': {
                    'name': 'upper'
                }
            })
            if result6.success:
                print(f"Трансформация: {[user['name'] for user in result6.data]}")
            else:
                print(f"Ошибка трансформации: {result6.error}")
                
        except Exception as e:
            print(f"Ошибка в демонстрации данных: {e}")

def stats_demo():
    """Демонстрация статистики"""
    print("\n=== Статистика реестра ===")
    
    # Статистика реестра
    stats = command_registry.get_stats()
    print(f"Всего команд: {stats['total_commands']}")
    print(f"Загружено модулей: {stats['loaded_modules']}")
    print(f"Ошибок загрузки: {stats['failed_modules']}")
    print("Команды по модулям:")
    for module, count in stats['commands_by_module'].items():
        print(f"  {module}: {count} команд")
    
    # Список всех команд
    print("\nВсе зарегистрированные команды:")
    commands = command_registry.list_commands()
    for cmd in sorted(commands):
        print(f"  - {cmd}")
    
    # Команды по модулям
    print("\nКоманды по модулям:")
    modules = ['demo', 'data']
    for module in modules:
        module_commands = command_registry.list_by_module(module)
        if module_commands:
            print(f"  {module}: {', '.join(module_commands)}")

async def error_handling_demo():
    """Демонстрация обработки ошибок"""
    print("\n=== Демонстрация обработки ошибок ===")
    
    # Несуществующая команда
    result1 = await command_registry.execute('nonexistent:command')
    print(f"Несуществующая команда: {result1.error}")
    
    # Команда с неправильными параметрами
    result2 = await command_registry.execute('demo:calculate', {'a': 10})
    print(f"Неправильные параметры: {result2.error}")
    
    # Команда с исключением
    result3 = await command_registry.execute('demo:calculate', {
        'a': 10,
        'b': 0,
        'operation': 'divide'
    })
    print(f"Исключение в команде: {result3.error}")

async def main():
    """Главная функция демонстрации"""
    print("🐍 Демонстрация Python части архитектуры словарей команд\n")
    
    try:
        # Регистрируем демонстрационные команды
        register_demo_commands()
        
        # Запускаем демонстрации
        await basic_demo()
        await data_commands_demo()
        await error_handling_demo()
        stats_demo()
        
        print("\n✅ Демонстрация завершена успешно!")
        
    except Exception as e:
        print(f"❌ Ошибка в демонстрации: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    # Запуск демонстрации
    asyncio.run(main())