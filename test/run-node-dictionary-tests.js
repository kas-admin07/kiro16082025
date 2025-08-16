/**
 * Общий тест-раннер для всех тестов интеграции словаря узлов
 * Запускает все тесты связанные с NodeDictionaryService и его интеграцией
 */

const path = require('path');

// Импортируем тестовые модули
const { runTests: runServiceTests } = require('./node-dictionary-service-test');
const { runIntegrationTests } = require('./node-dictionary-integration-test');
const { runApiTests } = require('./node-dictionary-api-test');

// Цвета для консоли
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

// Функция для запуска одного набора тестов
async function runTestSuite(name, testFunction, description) {
  console.log(colorize(`\n📋 ${name}`, 'cyan'));
  console.log(colorize(`   ${description}`, 'bright'));
  console.log('─'.repeat(60));
  
  const startTime = Date.now();
  
  try {
    const success = await testFunction();
    const duration = Date.now() - startTime;
    
    if (success) {
      console.log(colorize(`✅ ${name} - УСПЕШНО (${duration}ms)`, 'green'));
      return true;
    } else {
      console.log(colorize(`❌ ${name} - НЕУДАЧА (${duration}ms)`, 'red'));
      return false;
    }
  } catch (error) {
    const duration = Date.now() - startTime;
    console.log(colorize(`💥 ${name} - ОШИБКА (${duration}ms)`, 'red'));
    console.log(colorize(`   ${error.message}`, 'red'));
    return false;
  }
}

// Основная функция запуска всех тестов
async function runAllNodeDictionaryTests() {
  console.log(colorize('🧪 ЗАПУСК ТЕСТОВ ИНТЕГРАЦИИ СЛОВАРЯ УЗЛОВ', 'magenta'));
  console.log(colorize('═'.repeat(60), 'magenta'));
  
  const startTime = Date.now();
  const results = [];
  
  // 1. Тесты NodeDictionaryService
  const serviceResult = await runTestSuite(
    'NodeDictionaryService Tests',
    runServiceTests,
    'Тестирование основной логики сервиса словаря узлов'
  );
  results.push({ name: 'Service Tests', success: serviceResult });
  
  // 2. Тесты интеграции с UnifiedNodePanel
  const integrationResult = await runTestSuite(
    'Integration Tests',
    runIntegrationTests,
    'Тестирование интеграции с визуальным редактором'
  );
  results.push({ name: 'Integration Tests', success: integrationResult });
  
  // 3. Тесты API endpoint
  const apiResult = await runTestSuite(
    'API Tests',
    runApiTests,
    'Тестирование REST API для словаря узлов'
  );
  results.push({ name: 'API Tests', success: apiResult });
  
  // Подведение итогов
  const totalDuration = Date.now() - startTime;
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(colorize('\n📊 ИТОГИ ТЕСТИРОВАНИЯ', 'magenta'));
  console.log(colorize('═'.repeat(60), 'magenta'));
  
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const color = result.success ? 'green' : 'red';
    console.log(colorize(`${status} ${result.name}`, color));
  });
  
  console.log(colorize(`\n⏱️  Общее время: ${totalDuration}ms`, 'bright'));
  console.log(colorize(`📈 Успешно: ${successCount}/${totalCount}`, 'bright'));
  
  if (successCount === totalCount) {
    console.log(colorize('\n🎉 ВСЕ ТЕСТЫ ПРОШЛИ УСПЕШНО!', 'green'));
    console.log(colorize('   Интеграция словаря узлов работает корректно', 'green'));
    return true;
  } else {
    console.log(colorize('\n⚠️  НЕКОТОРЫЕ ТЕСТЫ НЕ ПРОШЛИ', 'yellow'));
    console.log(colorize(`   Исправьте ошибки в ${totalCount - successCount} наборах тестов`, 'yellow'));
    return false;
  }
}

// Функция для запуска отдельного набора тестов
async function runSpecificTest(testName) {
  console.log(colorize(`🎯 Запуск конкретного теста: ${testName}`, 'cyan'));
  
  switch (testName.toLowerCase()) {
    case 'service':
      return await runTestSuite(
        'NodeDictionaryService Tests',
        runServiceTests,
        'Тестирование основной логики сервиса'
      );
      
    case 'integration':
      return await runTestSuite(
        'Integration Tests',
        runIntegrationTests,
        'Тестирование интеграции с редактором'
      );
      
    case 'api':
      return await runTestSuite(
        'API Tests',
        runApiTests,
        'Тестирование REST API'
      );
      
    default:
      console.log(colorize(`❌ Неизвестный тест: ${testName}`, 'red'));
      console.log(colorize('   Доступные тесты: service, integration, api', 'yellow'));
      return false;
  }
}

// Функция для проверки готовности системы к тестированию
async function checkSystemReadiness() {
  console.log(colorize('🔍 Проверка готовности системы...', 'cyan'));
  
  const checks = [];
  
  // Проверка существования файлов словаря
  const fs = require('fs');
  const dictionaryPath = path.join(__dirname, '../data/node-dictionary');
  
  if (fs.existsSync(dictionaryPath)) {
    checks.push({ name: 'Словарь узлов', status: true });
  } else {
    checks.push({ name: 'Словарь узлов', status: false, error: 'Папка не найдена' });
  }
  
  // Проверка NodeDictionaryService
  const servicePath = path.join(__dirname, '../frontend/src/services/NodeDictionaryService.ts');
  if (fs.existsSync(servicePath)) {
    checks.push({ name: 'NodeDictionaryService', status: true });
  } else {
    checks.push({ name: 'NodeDictionaryService', status: false, error: 'Файл не найден' });
  }
  
  // Проверка API маршрута
  const routePath = path.join(__dirname, '../routes/node-dictionary.js');
  if (fs.existsSync(routePath)) {
    checks.push({ name: 'API маршрут', status: true });
  } else {
    checks.push({ name: 'API маршрут', status: false, error: 'Файл не найден' });
  }
  
  // Вывод результатов проверки
  let allReady = true;
  checks.forEach(check => {
    if (check.status) {
      console.log(colorize(`✅ ${check.name}`, 'green'));
    } else {
      console.log(colorize(`❌ ${check.name}: ${check.error}`, 'red'));
      allReady = false;
    }
  });
  
  if (allReady) {
    console.log(colorize('✅ Система готова к тестированию\n', 'green'));
  } else {
    console.log(colorize('⚠️  Система не готова к тестированию\n', 'yellow'));
  }
  
  return allReady;
}

// Обработка аргументов командной строки
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(colorize('📖 Использование:', 'cyan'));
    console.log('  node run-node-dictionary-tests.js [опции] [тест]');
    console.log('');
    console.log(colorize('Опции:', 'yellow'));
    console.log('  --check, -c     Проверить готовность системы');
    console.log('  --help, -h      Показать эту справку');
    console.log('');
    console.log(colorize('Тесты:', 'yellow'));
    console.log('  service         Только тесты NodeDictionaryService');
    console.log('  integration     Только тесты интеграции');
    console.log('  api             Только тесты API');
    console.log('  (без аргумента) Все тесты');
    return;
  }
  
  if (args.includes('--check') || args.includes('-c')) {
    const ready = await checkSystemReadiness();
    process.exit(ready ? 0 : 1);
    return;
  }
  
  // Проверяем готовность системы перед запуском тестов
  const systemReady = await checkSystemReadiness();
  if (!systemReady) {
    console.log(colorize('❌ Система не готова к тестированию', 'red'));
    process.exit(1);
    return;
  }
  
  let success;
  
  if (args.length > 0) {
    // Запуск конкретного теста
    success = await runSpecificTest(args[0]);
  } else {
    // Запуск всех тестов
    success = await runAllNodeDictionaryTests();
  }
  
  process.exit(success ? 0 : 1);
}

// Экспорт функций для использования в других модулях
module.exports = {
  runAllNodeDictionaryTests,
  runSpecificTest,
  checkSystemReadiness
};

// Запуск если файл вызван напрямую
if (require.main === module) {
  main().catch(error => {
    console.error(colorize('💥 Критическая ошибка:', 'red'), error);
    process.exit(1);
  });
}