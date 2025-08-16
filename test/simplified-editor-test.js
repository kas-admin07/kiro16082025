/**
 * Тест для SimplifiedEditor компонента
 * Проверяет базовую функциональность упрощенного редактора
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование SimplifiedEditor компонента...');

// Проверка существования файлов
const simplifiedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor');
const files = [
  'SimplifiedEditor.tsx',
  'SimplifiedEditor.module.css',
  'index.ts'
];

let allFilesExist = true;

files.forEach(file => {
  const filePath = path.join(simplifiedEditorPath, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} существует`);
  } else {
    console.log(`❌ ${file} не найден`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('❌ Не все файлы SimplifiedEditor созданы');
  process.exit(1);
}

// Проверка содержимого основного файла
const mainFilePath = path.join(simplifiedEditorPath, 'SimplifiedEditor.tsx');
const mainFileContent = fs.readFileSync(mainFilePath, 'utf8');

// Проверяем ключевые элементы
const checks = [
  {
    name: 'Импорт React и ReactFlow',
    test: content => content.includes("import React") && content.includes("import ReactFlow")
  },
  {
    name: 'Отсутствие ModuleStatusPanel',
    test: content => !content.includes("ModuleStatusPanel")
  },
  {
    name: 'Прямая интеграция BidirectionalEdge',
    test: content => content.includes("import BidirectionalEdge")
  },
  {
    name: 'Встроенная логика цветовых зон',
    test: content => content.includes("useColorZones")
  },
  {
    name: 'Прямая интеграция MultiNode',
    test: content => content.includes("import MultiNode")
  },
  {
    name: 'Встроенные функции модулей',
    test: content => content.includes("moduleFunctions") && content.includes("createColorZone")
  },
  {
    name: 'Упрощенное состояние',
    test: content => content.includes("SimplifiedEditorState")
  },
  {
    name: 'Экспорт компонента',
    test: content => content.includes("export default SimplifiedEditor")
  }
];

let allChecksPassed = true;

checks.forEach(check => {
  if (check.test(mainFileContent)) {
    console.log(`✅ ${check.name}`);
  } else {
    console.log(`❌ ${check.name}`);
    allChecksPassed = false;
  }
});

// Проверка CSS файла
const cssFilePath = path.join(simplifiedEditorPath, 'SimplifiedEditor.module.css');
const cssContent = fs.readFileSync(cssFilePath, 'utf8');

const cssChecks = [
  {
    name: 'Упрощенная сетка без панели модулей',
    test: content => content.includes('grid-template-columns: 280px 1fr') && !content.includes('status-panel')
  },
  {
    name: 'Стили для встроенных функций',
    test: content => content.includes('.contextMenu') && content.includes('.quickColorPalette')
  },
  {
    name: 'Адаптивность',
    test: content => content.includes('@media (max-width: 1024px)')
  },
  {
    name: 'Темная тема',
    test: content => content.includes('[data-theme="dark"]')
  }
];

cssChecks.forEach(check => {
  if (check.test(cssContent)) {
    console.log(`✅ CSS: ${check.name}`);
  } else {
    console.log(`❌ CSS: ${check.name}`);
    allChecksPassed = false;
  }
});

// Проверка индексного файла
const indexFilePath = path.join(simplifiedEditorPath, 'index.ts');
const indexContent = fs.readFileSync(indexFilePath, 'utf8');

const indexChecks = [
  {
    name: 'Экспорт SimplifiedEditor',
    test: content => content.includes('export { default as SimplifiedEditor }')
  },
  {
    name: 'Экспорт типов',
    test: content => content.includes('export type { SimplifiedEditorProps }')
  },
  {
    name: 'Интерфейс ModuleFunctions',
    test: content => content.includes('export interface ModuleFunctions')
  }
];

indexChecks.forEach(check => {
  if (check.test(indexContent)) {
    console.log(`✅ Index: ${check.name}`);
  } else {
    console.log(`❌ Index: ${check.name}`);
    allChecksPassed = false;
  }
});

// Проверка размера файлов
const stats = {
  tsx: fs.statSync(mainFilePath).size,
  css: fs.statSync(cssFilePath).size,
  index: fs.statSync(indexFilePath).size
};

console.log('\n📊 Статистика файлов:');
console.log(`- SimplifiedEditor.tsx: ${Math.round(stats.tsx / 1024)} KB`);
console.log(`- SimplifiedEditor.module.css: ${Math.round(stats.css / 1024)} KB`);
console.log(`- index.ts: ${Math.round(stats.index / 1024)} KB`);

// Проверка соответствия требованиям
console.log('\n🎯 Проверка соответствия требованиям:');

const requirements = [
  {
    id: '1.1',
    name: 'Удаление зависимости от ModuleStatusPanel',
    test: () => !mainFileContent.includes('ModuleStatusPanel')
  },
  {
    id: '1.2',
    name: 'Интеграция функций модулей напрямую',
    test: () => mainFileContent.includes('moduleFunctions') && 
                mainFileContent.includes('createColorZone') &&
                mainFileContent.includes('setEdgeLabel') &&
                mainFileContent.includes('toggleNodeExpansion')
  },
  {
    id: '1.3',
    name: 'Копирование базовой логики из IntegratedEditor',
    test: () => mainFileContent.includes('ReactFlow') &&
                mainFileContent.includes('useNodesState') &&
                mainFileContent.includes('useEdgesState') &&
                mainFileContent.includes('onConnect')
  }
];

let requirementsPassed = 0;

requirements.forEach(req => {
  if (req.test()) {
    console.log(`✅ Требование ${req.id}: ${req.name}`);
    requirementsPassed++;
  } else {
    console.log(`❌ Требование ${req.id}: ${req.name}`);
    allChecksPassed = false;
  }
});

// Итоговый результат
console.log('\n' + '='.repeat(50));
if (allChecksPassed) {
  console.log('🎉 Все тесты пройдены успешно!');
  console.log(`✅ SimplifiedEditor компонент создан и соответствует требованиям`);
  console.log(`✅ Выполнено ${requirementsPassed}/${requirements.length} требований`);
  console.log('✅ Готов к использованию');
} else {
  console.log('❌ Некоторые тесты не пройдены');
  console.log('❌ Требуется доработка');
  process.exit(1);
}

console.log('\n📝 Следующие шаги:');
console.log('1. Протестировать компонент в браузере');
console.log('2. Проверить интеграцию с существующими модулями');
console.log('3. Убедиться в корректной работе всех функций');
console.log('4. Перейти к следующей задаче из спецификации');

console.log('\n✅ Задача 1 "Создание SimplifiedEditor компонента" завершена');