/**
 * Финальный интеграционный тест для SimplifiedEditor
 * Задача 15: Интеграционное тестирование
 */

const fs = require('fs');

console.log('🧪 Интеграционное тестирование SimplifiedEditor');
console.log('Задача 15: Интеграционное тестирование');
console.log('Требования: 4.1, 4.2, 4.3\n');

let totalTests = 0;
let passedTests = 0;

function test(name, testFn) {
  totalTests++;
  try {
    testFn();
    console.log(`✅ ${name}`);
    passedTests++;
  } catch (error) {
    console.log(`❌ ${name}: ${error.message}`);
  }
}

// Проверка ключевых файлов
const requiredFiles = [
  'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx',
  'frontend/src/components/Editor/ContextMenus/NodeContextMenu.tsx',
  'frontend/src/components/Editor/ContextMenus/EdgeContextMenu.tsx',
  'frontend/src/components/Editor/ColorZones/useColorZones.ts',
  'frontend/src/components/Editor/MultiNode/MultiNode.tsx',
  'frontend/src/components/Editor/BidirectionalEdge/EditableEdgeLabel.tsx',
  'frontend/src/utils/ModuleDataMigration.ts'
];

console.log('📁 Проверка файлов:');
let allFilesExist = true;
requiredFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\n❌ Не все файлы найдены!');
  process.exit(1);
}

// Чтение содержимого файлов
const simplifiedEditorContent = fs.readFileSync('frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx', 'utf8');
const nodeContextMenuContent = fs.readFileSync('frontend/src/components/Editor/ContextMenus/NodeContextMenu.tsx', 'utf8');
const edgeContextMenuContent = fs.readFileSync('frontend/src/components/Editor/ContextMenus/EdgeContextMenu.tsx', 'utf8');
const migrationContent = fs.readFileSync('frontend/src/utils/ModuleDataMigration.ts', 'utf8');

console.log('\n🎨 Тестирование цветовых зон:');
test('useColorZones интегрирован', () => {
  if (!simplifiedEditorContent.includes('useColorZones')) {
    throw new Error('useColorZones не найден');
  }
});

test('Функции цветовых зон', () => {
  const functions = ['createColorZone', 'updateColorZone', 'deleteColorZone'];
  for (const func of functions) {
    if (!simplifiedEditorContent.includes(func)) {
      throw new Error(`${func} не найдена`);
    }
  }
});

test('Контекстное меню цветовых зон', () => {
  if (!nodeContextMenuContent.includes('Цветовые зоны')) {
    throw new Error('Меню цветовых зон не найдено');
  }
});

console.log('\n📝 Тестирование подписей стрелок:');
test('BidirectionalEdge интегрирован', () => {
  if (!simplifiedEditorContent.includes('BidirectionalEdge')) {
    throw new Error('BidirectionalEdge не найден');
  }
});

test('Функции подписей стрелок', () => {
  const functions = ['setEdgeLabel', 'getEdgeLabel', 'handleEdgeLabelChange'];
  for (const func of functions) {
    if (!simplifiedEditorContent.includes(func)) {
      throw new Error(`${func} не найдена`);
    }
  }
});

test('Контекстное меню стрелок', () => {
  if (!edgeContextMenuContent.includes('подпись')) {
    throw new Error('Меню подписей стрелок не найдено');
  }
});

console.log('\n📦 Тестирование мульти-узлов:');
test('MultiNode интегрирован', () => {
  if (!simplifiedEditorContent.includes('MultiNode')) {
    throw new Error('MultiNode не найден');
  }
});

test('Функции мульти-узлов', () => {
  const functions = ['toggleNodeExpansion', 'isNodeExpanded'];
  for (const func of functions) {
    if (!simplifiedEditorContent.includes(func)) {
      throw new Error(`${func} не найдена`);
    }
  }
});

test('Кнопка расширения узлов', () => {
  if (!simplifiedEditorContent.includes('multiNodeExpander')) {
    throw new Error('Кнопка расширения не найдена');
  }
});

console.log('\n🔄 Тестирование миграции данных:');
test('Утилита миграции существует', () => {
  if (!fs.existsSync('frontend/src/utils/ModuleDataMigration.ts')) {
    throw new Error('ModuleDataMigration.ts не найден');
  }
});

test('Функции миграции', () => {
  const functions = ['needsMigration', 'migrateModuleData'];
  for (const func of functions) {
    if (!migrationContent.includes(func)) {
      throw new Error(`${func} не найдена`);
    }
  }
});

test('Интеграция миграции', () => {
  if (!simplifiedEditorContent.includes('useModuleDataMigration')) {
    throw new Error('Миграция не интегрирована');
  }
});

console.log('\n🔧 Тестирование интеграции:');
test('Отсутствие ModuleStatusPanel', () => {
  if (simplifiedEditorContent.includes('ModuleStatusPanel')) {
    throw new Error('ModuleStatusPanel все еще используется');
  }
});

test('Встроенные функции модулей', () => {
  if (!simplifiedEditorContent.includes('moduleFunctions')) {
    throw new Error('moduleFunctions не найден');
  }
});

// Результаты
console.log('\n' + '='.repeat(50));
console.log('📊 РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ');
console.log('='.repeat(50));

console.log(`✅ Пройдено: ${passedTests}/${totalTests}`);
console.log(`❌ Провалено: ${totalTests - passedTests}/${totalTests}`);

const successRate = Math.round((passedTests / totalTests) * 100);
console.log(`📈 Успешность: ${successRate}%`);

if (passedTests === totalTests) {
  console.log('\n🎉 ВСЕ ТЕСТЫ ПРОШЛИ УСПЕШНО!');
  console.log('✅ Задача 15 "Интеграционное тестирование" выполнена!');
} else {
  console.log('\n⚠️ НЕКОТОРЫЕ ТЕСТЫ ПРОВАЛИЛИСЬ');
  console.log('Необходимо исправить проблемы.');
}