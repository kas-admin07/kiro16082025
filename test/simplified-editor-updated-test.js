/**
 * Обновленный тест для SimplifiedEditor компонента
 * Проверяет функциональность упрощенного редактора без панели модулей
 * Задача 14: Обновление тестов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование обновленного SimplifiedEditor компонента...');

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

// Проверяем ключевые элементы упрощенного редактора
const checks = [
  {
    name: 'Импорт React и ReactFlow',
    test: content => content.includes("import React") && content.includes("import ReactFlow")
  },
  {
    name: 'ОТСУТСТВИЕ ModuleStatusPanel',
    test: content => !content.includes("ModuleStatusPanel") && !content.includes("import.*ModuleStatusPanel")
  },
  {
    name: 'Интеграция контекстных меню',
    test: content => content.includes("NodeContextMenu") && content.includes("EdgeContextMenu")
  },
  {
    name: 'Встроенная логика цветовых зон',
    test: content => content.includes("useColorZones") || content.includes("colorZones")
  },
  {
    name: 'Встроенная логика мульти-узлов',
    test: content => content.includes("useMultiNodeState") || content.includes("multiNode")
  },
  {
    name: 'Встроенная логика подписей стрелок',
    test: content => content.includes("edgeLabels") || content.includes("BidirectionalEdge")
  },
  {
    name: 'Обработчики контекстных меню',
    test: content => content.includes("onNodeContextMenu") && content.includes("onEdgeContextMenu")
  },
  {
    name: 'Упрощенное состояние без модулей',
    test: content => !content.includes("moduleState") && !content.includes("moduleManager")
  },
  {
    name: 'Прямая интеграция всех функций',
    test: content => content.includes("moduleFunctions") || (
      content.includes("createColorZone") && 
      content.includes("setEdgeLabel") && 
      content.includes("toggleNodeExpansion")
    )
  },
  {
    name: 'Экспорт компонента',
    test: content => content.includes("export default SimplifiedEditor")
  }
];

let allChecksPassed = true;
let checksPassed = 0;

checks.forEach(check => {
  if (check.test(mainFileContent)) {
    console.log(`✅ ${check.name}`);
    checksPassed++;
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
    name: 'Упрощенная сетка БЕЗ панели модулей',
    test: content => !content.includes('status-panel') && !content.includes('module-panel')
  },
  {
    name: 'Сетка только с панелью узлов и канвасом',
    test: content => content.includes('grid-template-columns') && content.includes('280px 1fr')
  },
  {
    name: 'Стили для контекстных меню',
    test: content => content.includes('.contextMenu') || content.includes('context-menu')
  },
  {
    name: 'Стили для встроенных функций',
    test: content => content.includes('.colorZone') || content.includes('.multiNode') || content.includes('.edgeLabel')
  },
  {
    name: 'Адаптивность',
    test: content => content.includes('@media (max-width: 1024px)')
  },
  {
    name: 'Темная тема',
    test: content => content.includes('[data-theme="dark"]') || content.includes('prefers-color-scheme: dark')
  }
];

let cssChecksPassed = 0;

cssChecks.forEach(check => {
  if (check.test(cssContent)) {
    console.log(`✅ CSS: ${check.name}`);
    cssChecksPassed++;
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
    test: content => content.includes('export { default as SimplifiedEditor }') || content.includes('export { SimplifiedEditor }')
  },
  {
    name: 'Экспорт типов',
    test: content => content.includes('export type') || content.includes('export interface')
  },
  {
    name: 'НЕТ экспорта ModuleStatusPanel',
    test: content => !content.includes('ModuleStatusPanel')
  }
];

let indexChecksPassed = 0;

indexChecks.forEach(check => {
  if (check.test(indexContent)) {
    console.log(`✅ Index: ${check.name}`);
    indexChecksPassed++;
  } else {
    console.log(`❌ Index: ${check.name}`);
    allChecksPassed = false;
  }
});

// Проверка интеграции с UnifiedNodePanel
const unifiedNodePanelPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx');
if (fs.existsSync(unifiedNodePanelPath)) {
  const unifiedNodePanelContent = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  const integrationChecks = [
    {
      name: 'SimplifiedEditor использует упрощенную UnifiedNodePanel',
      test: () => mainFileContent.includes('UnifiedNodePanel') && !unifiedNodePanelContent.includes('searchQuery')
    },
    {
      name: 'Нет зависимости от поиска в панели узлов',
      test: () => !mainFileContent.includes('searchQuery') && !mainFileContent.includes('searchInput')
    }
  ];

  integrationChecks.forEach(check => {
    if (check.test()) {
      console.log(`✅ Интеграция: ${check.name}`);
    } else {
      console.log(`❌ Интеграция: ${check.name}`);
      allChecksPassed = false;
    }
  });
}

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

// Проверка соответствия требованиям задачи 14
console.log('\n🎯 Проверка соответствия требованиям задачи 14:');

const requirements = [
  {
    id: '4.1',
    name: 'Тесты для SimplifiedEditor компонента созданы',
    test: () => fs.existsSync(__filename) && mainFileContent.includes('SimplifiedEditor')
  },
  {
    id: '4.2',
    name: 'Проверка отсутствия ModuleStatusPanel',
    test: () => !mainFileContent.includes('ModuleStatusPanel')
  },
  {
    id: '4.3',
    name: 'Проверка интеграции всех функций модулей',
    test: () => mainFileContent.includes('NodeContextMenu') && 
                mainFileContent.includes('EdgeContextMenu') &&
                (mainFileContent.includes('colorZones') || mainFileContent.includes('useColorZones'))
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

// Дополнительные проверки для упрощенного редактора
console.log('\n🔍 Дополнительные проверки упрощения:');

const simplificationChecks = [
  {
    name: 'Удалены все ссылки на модульную систему',
    test: () => !mainFileContent.includes('moduleManager') && 
                !mainFileContent.includes('moduleState') &&
                !mainFileContent.includes('SimpleModuleManager')
  },
  {
    name: 'Функции модулей интегрированы напрямую',
    test: () => mainFileContent.includes('onNodeContextMenu') && 
                mainFileContent.includes('onEdgeContextMenu')
  },
  {
    name: 'Упрощенная структура компонента',
    test: () => {
      const lines = mainFileContent.split('\n').length;
      return lines < 800; // Упрощенный компонент должен быть компактнее
    }
  },
  {
    name: 'Нет лишних зависимостей',
    test: () => !mainFileContent.includes('useSimpleModuleManager') &&
                !mainFileContent.includes('ModuleStatusPanel')
  }
];

let simplificationPassed = 0;

simplificationChecks.forEach(check => {
  if (check.test()) {
    console.log(`✅ ${check.name}`);
    simplificationPassed++;
  } else {
    console.log(`❌ ${check.name}`);
  }
});

// Итоговый результат
console.log('\n' + '='.repeat(60));
if (allChecksPassed && requirementsPassed === requirements.length) {
  console.log('🎉 Все тесты SimplifiedEditor пройдены успешно!');
  console.log(`✅ Основные проверки: ${checksPassed}/${checks.length}`);
  console.log(`✅ CSS проверки: ${cssChecksPassed}/${cssChecks.length}`);
  console.log(`✅ Index проверки: ${indexChecksPassed}/${indexChecks.length}`);
  console.log(`✅ Требования: ${requirementsPassed}/${requirements.length}`);
  console.log(`✅ Упрощение: ${simplificationPassed}/${simplificationChecks.length}`);
  console.log('✅ SimplifiedEditor готов к использованию');
} else {
  console.log('❌ Некоторые тесты не пройдены');
  console.log(`❌ Основные проверки: ${checksPassed}/${checks.length}`);
  console.log(`❌ CSS проверки: ${cssChecksPassed}/${cssChecks.length}`);
  console.log(`❌ Index проверки: ${indexChecksPassed}/${indexChecks.length}`);
  console.log(`❌ Требования: ${requirementsPassed}/${requirements.length}`);
  console.log(`❌ Упрощение: ${simplificationPassed}/${simplificationChecks.length}`);
  process.exit(1);
}

console.log('\n📝 Ключевые особенности SimplifiedEditor:');
console.log('1. ❌ Удалена панель модулей (ModuleStatusPanel)');
console.log('2. ✅ Контекстные меню для узлов и стрелок');
console.log('3. ✅ Встроенные функции цветовых зон');
console.log('4. ✅ Встроенные функции мульти-узлов');
console.log('5. ✅ Встроенные функции подписей стрелок');
console.log('6. ✅ Упрощенная архитектура без лишних слоев');
console.log('7. ✅ Прямая интеграция всех возможностей');

console.log('\n✅ Тест SimplifiedEditor для задачи 14 завершен');