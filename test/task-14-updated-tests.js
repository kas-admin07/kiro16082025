/**
 * Основной тест-раннер для задачи 14: Обновление тестов
 * Запускает все обновленные тесты для упрощенного интерфейса редактора
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Запуск всех тестов для задачи 14: Обновление тестов');
console.log('=' .repeat(70));

// Список всех тестов для задачи 14
const tests = [
  {
    name: 'SimplifiedEditor компонент',
    file: 'simplified-editor-updated-test.js',
    description: 'Тестирование упрощенного редактора без панели модулей'
  },
  {
    name: 'UnifiedNodePanel (упрощенная)',
    file: 'unified-node-panel-updated-test.js',
    description: 'Тестирование панели узлов без поиска и сворачивания'
  },
  {
    name: 'Контекстные меню',
    file: 'context-menus-updated-test.js',
    description: 'Тестирование NodeContextMenu и EdgeContextMenu'
  },
  {
    name: 'PropertyModal (расширенный)',
    file: 'property-modal-updated-test.js',
    description: 'Тестирование модального окна с новыми секциями'
  }
];

let totalTests = 0;
let passedTests = 0;
let failedTests = [];
let testResults = [];

console.log(`📋 Планируется запустить ${tests.length} тестов:\n`);

tests.forEach((test, index) => {
  console.log(`${index + 1}. ${test.name}`);
  console.log(`   📄 ${test.file}`);
  console.log(`   📝 ${test.description}\n`);
});

console.log('🏃 Начинаем выполнение тестов...\n');

// Функция для запуска отдельного теста
function runTest(test) {
  const testPath = path.join(__dirname, test.file);
  
  if (!fs.existsSync(testPath)) {
    console.log(`❌ Тест ${test.name}: файл ${test.file} не найден`);
    return false;
  }

  try {
    console.log(`🧪 Запуск теста: ${test.name}`);
    console.log(`📄 Файл: ${test.file}`);
    console.log('-'.repeat(50));
    
    // Запускаем тест
    execSync(`node "${testPath}"`, { 
      stdio: 'inherit',
      cwd: __dirname 
    });
    
    console.log(`✅ Тест ${test.name} ПРОЙДЕН`);
    console.log('='.repeat(50));
    return true;
    
  } catch (error) {
    console.log(`❌ Тест ${test.name} ПРОВАЛЕН`);
    console.log(`❌ Ошибка: ${error.message}`);
    console.log('='.repeat(50));
    return false;
  }
}

// Запуск всех тестов
tests.forEach((test, index) => {
  totalTests++;
  
  console.log(`\n[${index + 1}/${tests.length}] Выполнение теста: ${test.name}`);
  
  const result = runTest(test);
  
  if (result) {
    passedTests++;
    testResults.push({
      name: test.name,
      file: test.file,
      status: 'PASSED',
      description: test.description
    });
  } else {
    failedTests.push(test.name);
    testResults.push({
      name: test.name,
      file: test.file,
      status: 'FAILED',
      description: test.description
    });
  }
});

// Итоговые результаты
console.log('\n' + '='.repeat(70));
console.log('📊 ИТОГОВЫЕ РЕЗУЛЬТАТЫ ЗАДАЧИ 14');
console.log('='.repeat(70));

console.log(`\n📈 Статистика:`);
console.log(`• Всего тестов: ${totalTests}`);
console.log(`• Пройдено: ${passedTests}`);
console.log(`• Провалено: ${totalTests - passedTests}`);
console.log(`• Успешность: ${Math.round((passedTests / totalTests) * 100)}%`);

console.log(`\n📋 Детальные результаты:`);
testResults.forEach((result, index) => {
  const status = result.status === 'PASSED' ? '✅' : '❌';
  console.log(`${index + 1}. ${status} ${result.name}`);
  console.log(`   📄 ${result.file}`);
  console.log(`   📝 ${result.description}`);
  console.log(`   🏷️ Статус: ${result.status}`);
  console.log('');
});

// Проверка соответствия требованиям задачи 14
console.log('🎯 ПРОВЕРКА СООТВЕТСТВИЯ ТРЕБОВАНИЯМ ЗАДАЧИ 14:');
console.log('-'.repeat(50));

const requirements = [
  {
    id: '4.1',
    name: 'Созданы тесты для SimplifiedEditor компонента',
    test: () => testResults.find(r => r.name === 'SimplifiedEditor компонент' && r.status === 'PASSED')
  },
  {
    id: '4.2',
    name: 'Обновлены тесты для UnifiedNodePanel (без поиска и сворачивания)',
    test: () => testResults.find(r => r.name === 'UnifiedNodePanel (упрощенная)' && r.status === 'PASSED')
  },
  {
    id: '4.3',
    name: 'Созданы тесты для новых контекстных меню',
    test: () => testResults.find(r => r.name === 'Контекстные меню' && r.status === 'PASSED')
  },
  {
    id: '4.3',
    name: 'Созданы тесты для расширенного PropertyModal',
    test: () => testResults.find(r => r.name === 'PropertyModal (расширенный)' && r.status === 'PASSED')
  }
];

let requirementsPassed = 0;

requirements.forEach(req => {
  if (req.test()) {
    console.log(`✅ Требование ${req.id}: ${req.name}`);
    requirementsPassed++;
  } else {
    console.log(`❌ Требование ${req.id}: ${req.name}`);
  }
});

console.log(`\n📊 Выполнено требований: ${requirementsPassed}/${requirements.length}`);

// Дополнительные проверки
console.log('\n🔍 ДОПОЛНИТЕЛЬНЫЕ ПРОВЕРКИ:');
console.log('-'.repeat(30));

const additionalChecks = [
  {
    name: 'Все тестовые файлы созданы',
    test: () => tests.every(test => fs.existsSync(path.join(__dirname, test.file)))
  },
  {
    name: 'Тесты покрывают все компоненты упрощенного редактора',
    test: () => passedTests >= 3 // Минимум 3 из 4 тестов должны пройти
  },
  {
    name: 'Нет критических ошибок в тестах',
    test: () => failedTests.length === 0
  },
  {
    name: 'Тесты соответствуют требованиям задачи 14',
    test: () => requirementsPassed === requirements.length
  }
];

let additionalChecksPassed = 0;

additionalChecks.forEach(check => {
  if (check.test()) {
    console.log(`✅ ${check.name}`);
    additionalChecksPassed++;
  } else {
    console.log(`❌ ${check.name}`);
  }
});

// Финальный результат
console.log('\n' + '='.repeat(70));

const overallSuccess = passedTests === totalTests && 
                      requirementsPassed === requirements.length && 
                      additionalChecksPassed === additionalChecks.length;

if (overallSuccess) {
  console.log('🎉 ЗАДАЧА 14 УСПЕШНО ЗАВЕРШЕНА!');
  console.log('✅ Все тесты пройдены');
  console.log('✅ Все требования выполнены');
  console.log('✅ Дополнительные проверки пройдены');
  console.log('✅ Обновленные тесты готовы к использованию');
} else {
  console.log('❌ ЗАДАЧА 14 ТРЕБУЕТ ДОРАБОТКИ');
  
  if (failedTests.length > 0) {
    console.log(`❌ Провалены тесты: ${failedTests.join(', ')}`);
  }
  
  if (requirementsPassed < requirements.length) {
    console.log(`❌ Не выполнены требования: ${requirements.length - requirementsPassed}`);
  }
  
  if (additionalChecksPassed < additionalChecks.length) {
    console.log(`❌ Не пройдены дополнительные проверки: ${additionalChecks.length - additionalChecksPassed}`);
  }
}

console.log('\n📝 СОЗДАННЫЕ ТЕСТОВЫЕ ФАЙЛЫ:');
console.log('-'.repeat(30));
tests.forEach((test, index) => {
  const status = testResults[index].status === 'PASSED' ? '✅' : '❌';
  console.log(`${status} ${test.file}`);
});

console.log('\n🎯 ЧТО ТЕСТИРУЕТСЯ:');
console.log('-'.repeat(20));
console.log('1. 🏗️ SimplifiedEditor - упрощенный редактор без панели модулей');
console.log('2. 📦 UnifiedNodePanel - панель узлов без поиска и сворачивания');
console.log('3. 🖱️ ContextMenus - контекстные меню для узлов и стрелок');
console.log('4. ⚙️ PropertyModal - модальное окно с новыми секциями');

console.log('\n🔧 КЛЮЧЕВЫЕ ПРОВЕРКИ:');
console.log('-'.repeat(20));
console.log('• Отсутствие ModuleStatusPanel в SimplifiedEditor');
console.log('• Удаление поиска и сворачивания в UnifiedNodePanel');
console.log('• Функциональность контекстных меню');
console.log('• Секции цветовых зон и мульти-узлов в PropertyModal');
console.log('• Детальные формы для каждого типа узла');
console.log('• Интеграция всех компонентов');

console.log('\n📋 СЛЕДУЮЩИЕ ШАГИ:');
console.log('-'.repeat(15));
if (overallSuccess) {
  console.log('✅ Задача 14 завершена - можно переходить к задаче 15');
  console.log('✅ Все тесты готовы для CI/CD');
  console.log('✅ Можно проводить интеграционное тестирование');
} else {
  console.log('❌ Исправить провалившиеся тесты');
  console.log('❌ Убедиться в соответствии требованиям');
  console.log('❌ Повторить запуск тестов');
}

console.log('\n' + '='.repeat(70));
console.log('🏁 ТЕСТИРОВАНИЕ ЗАДАЧИ 14 ЗАВЕРШЕНО');
console.log('='.repeat(70));

// Выход с соответствующим кодом
process.exit(overallSuccess ? 0 : 1);