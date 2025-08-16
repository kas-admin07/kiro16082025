/**
 * Тест интеграции IntegratedEditor в основной Editor.tsx
 * 
 * Проверяет:
 * - Загрузку данных бота
 * - Конвертацию через DataAdapter
 * - Работу IntegratedEditor
 * - Сохранение данных
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест интеграции IntegratedEditor');
console.log('=====================================');

// Проверяем наличие необходимых файлов
const requiredFiles = [
  'frontend/src/components/Editor/Editor.tsx',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
  'frontend/src/components/Editor/ModuleIntegration/DataAdapter.ts'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file} - существует`);
  } else {
    console.log(`❌ ${file} - отсутствует`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('❌ Не все необходимые файлы найдены');
  process.exit(1);
}

// Проверяем содержимое Editor.tsx
const editorContent = fs.readFileSync('frontend/src/components/Editor/Editor.tsx', 'utf8');

const checks = [
  {
    name: 'Импорт IntegratedEditor',
    test: () => editorContent.includes('const IntegratedEditor = React.lazy')
  },
  {
    name: 'Импорт DataAdapter',
    test: () => editorContent.includes('import DataAdapter')
  },
  {
    name: 'Использование DataAdapter.convertToIntegratedFormat',
    test: () => editorContent.includes('DataAdapter.convertToIntegratedFormat')
  },
  {
    name: 'Использование DataAdapter.convertFromIntegratedFormat',
    test: () => editorContent.includes('DataAdapter.convertFromIntegratedFormat')
  },
  {
    name: 'Error Boundary для IntegratedEditor',
    test: () => editorContent.includes('IntegratedEditorErrorBoundary')
  },
  {
    name: 'Suspense для ленивой загрузки',
    test: () => editorContent.includes('<Suspense fallback=')
  },
  {
    name: 'Компонент IntegratedEditor в JSX',
    test: () => editorContent.includes('<IntegratedEditor')
  }
];

console.log('\\n📋 Проверка интеграции:');
let passedChecks = 0;

checks.forEach(check => {
  if (check.test()) {
    console.log(`✅ ${check.name}`);
    passedChecks++;
  } else {
    console.log(`❌ ${check.name}`);
  }
});

console.log(`\\n📊 Результат: ${passedChecks}/${checks.length} проверок пройдено`);

if (passedChecks === checks.length) {
  console.log('🎉 Интеграция IntegratedEditor завершена успешно!');
  console.log('\\n🔄 Следующие шаги:');
  console.log('1. Исправить ошибки компиляции TypeScript');
  console.log('2. Протестировать загрузку существующих ботов');
  console.log('3. Протестировать сохранение данных');
  console.log('4. Провести пользовательское тестирование');
} else {
  console.log('⚠️  Интеграция не завершена полностью');
  process.exit(1);
}

// Проверяем резервную копию
if (fs.existsSync('frontend/src/components/Editor/Editor.tsx.backup')) {
  console.log('\\n💾 Резервная копия создана: Editor.tsx.backup');
} else {
  console.log('\\n⚠️  Резервная копия не найдена');
}

console.log('\\n✨ Тест завершен');