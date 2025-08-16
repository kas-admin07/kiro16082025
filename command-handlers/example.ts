/**
 * Пример использования архитектуры словарей команд
 * Демонстрирует основные возможности системы
 */

import { commandRegistry } from './typescript/registry.js';
import { commandExecutor } from './typescript/executor.js';

// Регистрируем простые команды для демонстрации
commandRegistry.register('demo:hello', (params: { name?: string }) => {
  const name = params?.name || 'Мир';
  return `Привет, ${name}!`;
});

commandRegistry.register('demo:calculate', (params: { a: number; b: number; operation: string }) => {
  const { a, b, operation } = params;
  
  switch (operation) {
    case 'add':
      return a + b;
    case 'subtract':
      return a - b;
    case 'multiply':
      return a * b;
    case 'divide':
      if (b === 0) throw new Error('Деление на ноль');
      return a / b;
    default:
      throw new Error(`Неизвестная операция: ${operation}`);
  }
});

commandRegistry.register('demo:async_task', async (params: { delay?: number }) => {
  const delay = params?.delay || 1000;
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Асинхронная задача выполнена через ${delay}мс`);
    }, delay);
  });
});

/**
 * Демонстрация базового использования
 */
async function basicDemo() {
  console.log('=== Базовая демонстрация ===');
  
  // Простая команда
  const result1 = await commandRegistry.execute('demo:hello', { name: 'Разработчик' });
  console.log('Результат 1:', result1);
  
  // Команда с вычислениями
  const result2 = await commandRegistry.execute('demo:calculate', {
    a: 10,
    b: 5,
    operation: 'multiply'
  });
  console.log('Результат 2:', result2);
  
  // Асинхронная команда
  const result3 = await commandRegistry.execute('demo:async_task', { delay: 500 });
  console.log('Результат 3:', result3);
  
  // Команда с ошибкой
  const result4 = await commandRegistry.execute('demo:calculate', {
    a: 10,
    b: 0,
    operation: 'divide'
  });
  console.log('Результат 4 (ошибка):', result4);
}

/**
 * Демонстрация расширенных возможностей исполнителя
 */
async function advancedDemo() {
  console.log('\n=== Расширенная демонстрация ===');
  
  try {
    // Выполнение с таймаутом
    const result1 = await commandExecutor.execute(
      'demo:async_task',
      { delay: 2000 },
      { timeout: 1500 }
    );
    console.log('Результат с таймаутом:', result1);
  } catch (error) {
    console.log('Ошибка таймаута:', error.message);
  }
  
  try {
    // Выполнение с повторными попытками
    const result2 = await commandExecutor.execute(
      'demo:calculate',
      { a: 10, b: 0, operation: 'divide' },
      { retries: 2 }
    );
    console.log('Результат с повторами:', result2);
  } catch (error) {
    console.log('Ошибка после повторов:', error.message);
  }
  
  // Параллельное выполнение
  const parallelResults = await commandExecutor.executeParallel([
    { command: 'demo:hello', params: { name: 'Пользователь 1' } },
    { command: 'demo:hello', params: { name: 'Пользователь 2' } },
    { command: 'demo:calculate', params: { a: 5, b: 3, operation: 'add' } }
  ]);
  console.log('Параллельные результаты:', parallelResults);
  
  // Последовательное выполнение
  const sequentialResults = await commandExecutor.executeSequential([
    { command: 'demo:hello', params: { name: 'Шаг 1' } },
    { command: 'demo:async_task', params: { delay: 100 } },
    { command: 'demo:hello', params: { name: 'Шаг 3' } }
  ]);
  console.log('Последовательные результаты:', sequentialResults);
}

/**
 * Демонстрация работы с пользовательскими командами
 */
async function userCommandsDemo() {
  console.log('\n=== Демонстрация пользовательских команд ===');
  
  try {
    // Создание пользователя
    const user = await commandExecutor.execute('user:create', {
      name: 'Иван Петров',
      email: 'ivan@example.com'
    });
    console.log('Создан пользователь:', user);
    
    // Получение пользователя
    const fetchedUser = await commandExecutor.execute('user:get', {
      id: user.id
    });
    console.log('Получен пользователь:', fetchedUser);
    
    // Обновление пользователя
    const updatedUser = await commandExecutor.execute('user:update', {
      id: user.id,
      name: 'Иван Иванович Петров'
    });
    console.log('Обновлен пользователь:', updatedUser);
    
    // Список пользователей
    const users = await commandExecutor.execute('user:list');
    console.log('Список пользователей:', users);
    
  } catch (error) {
    console.log('Ошибка в пользовательских командах:', error.message);
  }
}

/**
 * Демонстрация статистики и логирования
 */
function statsDemo() {
  console.log('\n=== Статистика выполнения ===');
  
  // Статистика исполнителя
  const stats = commandExecutor.getStats();
  console.log('Статистика исполнителя:', stats);
  
  // Последние логи
  const logs = commandExecutor.getLogs(5);
  console.log('Последние 5 логов:');
  logs.forEach((log, index) => {
    console.log(`${index + 1}. ${log.command} - ${log.success ? 'Успех' : 'Ошибка'} (${log.endTime! - log.startTime}мс)`);
  });
  
  // Список команд
  console.log('\nЗарегистрированные команды:');
  const commands = commandRegistry.list();
  commands.forEach(cmd => console.log(`- ${cmd}`));
  
  // Команды по модулям
  console.log('\nКоманды по модулям:');
  const modules = ['demo', 'user'];
  modules.forEach(module => {
    const moduleCommands = commandRegistry.listByModule(module);
    console.log(`${module}: ${moduleCommands.join(', ')}`);
  });
}

/**
 * Главная функция демонстрации
 */
async function main() {
  console.log('🚀 Демонстрация архитектуры словарей команд\n');
  
  try {
    await basicDemo();
    await advancedDemo();
    await userCommandsDemo();
    statsDemo();
    
    console.log('\n✅ Демонстрация завершена успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка в демонстрации:', error);
  }
}

// Запуск демонстрации
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { main as runDemo };