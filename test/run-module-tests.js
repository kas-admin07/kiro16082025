/**
 * Скрипт для запуска всех тестов модулей редактора
 * Выполняет последовательно все unit- выводит общий отчет
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Запуск всех тестов модулей редактора...');
console.log('='.repeat(60));

// Список всех тестов для запуска
const tests = [
  {
    name: 'CanvasLogger',
    file: 'test/canvas-logger-test.js',
    description: 'Система логирования действий канваса'
  },
  {
    name: 'MultiNode',
    file: 'test/multi-node-test.js',
    description: 'Система мульти-узлов с расширением'
  },
  {
    name: 'NodeRegistry',
    file: 'test/node-registry-test.js',
    description: 'Реестр типов узлов и единый рендерер'
  },
  {
    name: 'ButtonLayout',
    file: 'test/button-layout-test.js',
    description: 'Система расположения кнопок в узлах'
  },
  {
    name: 'BidirectionalEdge',
    file: 'test/bidirectional-edge-test.js',
    description: 'Двунаправленные стрелки навигации'
  },
  {
    name: 'ColorZones',
    file: 'test/color-zones-test.js',
    description: 'Цветные зоны для группировки узлов'
  },
  {
    name: 'EdgeTypes',
    file: 'test/edge-types-test.js',
    description: 'Различные типы стрелок для связей'
  },
  {
    name: 'EdgeLabels',
    file: 'test/edge-labels-test.js',
    description: 'Подписи на стрелках связей'
  },
  {
    name: 'ModuleIntegration',
    file: 'test/module-integration-test.js',
    description: 'Интеграция всех модулей в редактор'
  },
  {
    name: 'DragDrop',
    file: 'test/drag-drop-test.js',
    description: 'Функциональность перетаскивания'
  },
  {
    name: 'ComprehensiveModules',
    file: 'test/comprehensive-modules-test.js',
    description: 'Комплексный тест всех модулей'
  }
];

// Результаты тестов
const results = [];
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

console.log(`\\n📋 Найдено ${tests.length} тестов для запуска:\\n`);

// Запуск каждого теста
tests.forEach((test, index) => {
  console.log(`${index + 1}. ${test.name} - ${test.description}`);
});

console.log('\\n' + '='.repeat(60));

tests.forEach((test, index) => {
  console.log(`\\n🔍 [${index + 1}/${tests.length}] Запуск теста: ${test.name}`);
  console.log(`📄 Файл: ${test.file}`);
  console.log(`📝 Описание: ${test.description}`);
  console.log('-'.repeat(40));

  totalTests++;

  try {
    // Проверяем существование файла теста
    if (!fs.existsSync(test.file)) {
      throw new Error(`Файл теста не найден: ${test.file}`);
    }

    // Запускаем тест
    const startTime = Date.now();
    execSync(`node ${test.file}`, {
      stdio: 'inherit',
      timeout: 30000 // 30 секунд таймаут
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    // Тест прошел успешно
    results.push({
      name: test.name,
      status: 'PASSED',
      duration: duration,
      error: null
    });

    passedTests++;
    console.log(`\\n✅ Тест ${test.name} ПРОЙДЕН (${duration}ms)`);

  } catch (error) {
    // Тест провалился
    results.push({
      name: test.name,
      status: 'FAILED',
      duration: 0,
      error: error.message
    });

    failedTests++;
    console.log(`\\n❌ Тест ${test.name} ПРОВАЛЕН`);
    console.log(`🚨 Ошибка: ${error.message}`);
  }

  console.log('='.repeat(60));
});

// Генерация отчета
console.log('\\n📊 ИТОГОВЫЙ ОТЧЕТ ТЕСТИРОВАНИЯ');
console.log('='.repeat(60));

console.log(`\\n📈 Статистика:`);
console.log(`  • Всего тестов: ${totalTests}`);
console.log(`  • Пройдено: ${passedTests} ✅`);
console.log(`  • Провалено: ${failedTests} ❌`);
console.log(`  • Процент успеха: ${Math.round((passedTests / totalTests) * 100)}%`);

console.log(`\\n📋 Детальные результаты:`);
results.forEach((result, index) => {
  const statusIcon = result.status === 'PASSED' ? '✅' : '❌';
  const duration = result.duration > 0 ? ` (${result.duration}ms)` : '';
  console.log(`  ${index + 1}. ${statusIcon} ${result.name}${duration}`);

  if (result.error) {
    console.log(`     🚨 ${result.error}`);
  }
});

// Анализ результатов по категориям
console.log(`\\n🏷️ Анализ по категориям:`);

const categories = {
  'Основные модули': ['CanvasLogger', 'MultiNode', 'NodeRegistry'],
  'UI модули': ['ButtonLayout', 'ColorZones'],
  'Система стрелок': ['BidirectionalEdge', 'EdgeTypes', 'EdgeLabels'],
  'Интеграция': ['ModuleIntegration', 'DragDrop', 'ComprehensiveModules']
};

Object.entries(categories).forEach(([category, testNames]) => {
  const categoryResults = results.filter(r => testNames.includes(r.name));
  const categoryPassed = categoryResults.filter(r => r.status === 'PASSED').length;
  const categoryTotal = categoryResults.length;
  const categoryPercent = Math.round((categoryPassed / categoryTotal) * 100);

  console.log(`  📂 ${category}: ${categoryPassed}/${categoryTotal} (${categoryPercent}%)`);
});

// Рекомендации
console.log(`\\n💡 Рекомендации:`);

if (failedTests === 0) {
  console.log('  🎉 Все тесты пройдены успешно!');
  console.log('  ✅ Модули готовы к продакшену');
  console.log('  🚀 Можно переходить к оптимизации производительности');
} else {
  console.log(`  🔧 Необходимо исправить ${failedTests} провалившихся тестов`);
  console.log('  📝 Проверьте отсутствующие файлы и функции');
  console.log('  🔍 Запустите тесты индивидуально для детальной диагностики');
}

// Следующие шаги
console.log(`\\n🎯 Следующие шаги:`);
if (passedTests === totalTests) {
  console.log('  1. ✅ Задача 15 (Создать тесты для новых модулей) - ЗАВЕРШЕНА');
  console.log('  2. 🔄 Переход к Задаче 16 (Оптимизация производительности)');
  console.log('  3. 📚 Обновление документации с результатами тестов');
} else {
  console.log('  1. 🔧 Исправить провалившиеся тесты');
  console.log('  2. 🔄 Повторно запустить тестирование');
  console.log('  3. ✅ Завершить Задачу 15');
}

// Сохранение отчета в файл
const reportData = {
  timestamp: new Date().toISOString(),
  totalTests,
  passedTests,
  failedTests,
  successRate: Math.round((passedTests / totalTests) * 100),
  results,
  categories: Object.entries(categories).map(([name, tests]) => ({
    name,
    tests,
    passed: results.filter(r => tests.includes(r.name) && r.status === 'PASSED').length,
    total: results.filter(r => tests.includes(r.name)).length
  }))
};

try {
  fs.writeFileSync('test/module-tests-report.json', JSON.stringify(reportData, null, 2));
  console.log('\\n💾 Отчет сохранен в test/module-tests-report.json');
} catch (error) {
  console.log('\\n⚠️ Не удалось сохранить отчет:', error.message);
}

console.log('\\n' + '='.repeat(60));
console.log('🏁 Тестирование модулей завершено!');

// Выход с соответствующим кодом
process.exit(failedTests > 0 ? 1 : 0);