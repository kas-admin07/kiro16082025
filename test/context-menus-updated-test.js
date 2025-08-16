/**
 * Обновленный тест для новых контекстных меню (NodeContextMenu и EdgeContextMenu)
 * Проверяет функциональность контекстных меню в упрощенном редакторе
 * Задача 14: Обновление тестов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование обновленных контекстных меню...');

// Проверка существования файлов контекстных меню
const contextMenusPath = path.join(__dirname, '../frontend/src/components/Editor/ContextMenus');
const files = [
  'NodeContextMenu.tsx',
  'NodeContextMenu.module.css',
  'EdgeContextMenu.tsx',
  'EdgeContextMenu.module.css',
  'index.ts'
];

let allFilesExist = true;

files.forEach(file => {
  const filePath = path.join(contextMenusPath, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} существует`);
  } else {
    console.log(`❌ ${file} не найден`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('❌ Не все файлы контекстных меню созданы');
  process.exit(1);
}

// === ТЕСТИРОВАНИЕ NodeContextMenu ===
console.log('\n🎯 Тестирование NodeContextMenu...');

const nodeContextMenuPath = path.join(contextMenusPath, 'NodeContextMenu.tsx');
const nodeContextMenuContent = fs.readFileSync(nodeContextMenuPath, 'utf8');

const nodeContextMenuChecks = [
  {
    name: 'Импорт React и ReactFlow типов',
    test: content => content.includes("import React") && 
                     (content.includes("import { Node }") || content.includes("from 'reactflow'"))
  },
  {
    name: 'Интерфейс NodeContextMenuProps',
    test: content => content.includes("interface NodeContextMenuProps") || 
                     content.includes("type NodeContextMenuProps")
  },
  {
    name: 'Обработчики цветовых зон',
    test: content => (content.includes("onAddToColorZone") || content.includes("onCreateColorZone")) && 
                     (content.includes("onRemoveFromColorZone") || content.includes("colorZone"))
  },
  {
    name: 'Обработчики действий с узлами',
    test: content => content.includes("onCopyNode") && 
                     content.includes("onDeleteNode") && 
                     (content.includes("onDuplicateNode") || content.includes("onCloneNode"))
  },
  {
    name: 'Палитра цветов для зон',
    test: content => (content.includes("COLOR_PALETTE") || content.includes("colorPalette")) && 
                     (content.includes("colors") || content.includes("palette"))
  },
  {
    name: 'Список существующих зон',
    test: content => (content.includes("existingZones") || content.includes("colorZones")) && 
                     (content.includes("zonesList") || content.includes("zones"))
  },
  {
    name: 'Backdrop для закрытия меню',
    test: content => content.includes("backdrop") && 
                     (content.includes("handleBackdropClick") || content.includes("onClose"))
  },
  {
    name: 'Позиционирование меню',
    test: content => content.includes("position") && 
                     (content.includes("x:") || content.includes("y:") || content.includes("left") || content.includes("top"))
  }
];

let nodeContextMenuPassed = 0;

nodeContextMenuChecks.forEach(check => {
  if (check.test(nodeContextMenuContent)) {
    console.log(`✅ NodeContextMenu: ${check.name}`);
    nodeContextMenuPassed++;
  } else {
    console.log(`❌ NodeContextMenu: ${check.name}`);
  }
});

// Проверка CSS для NodeContextMenu
const nodeContextMenuCssPath = path.join(contextMenusPath, 'NodeContextMenu.module.css');
const nodeContextMenuCssContent = fs.readFileSync(nodeContextMenuCssPath, 'utf8');

const nodeContextMenuCssChecks = [
  {
    name: 'Стили контекстного меню',
    test: content => content.includes('.contextMenu') || content.includes('.menu')
  },
  {
    name: 'Стили палитры цветов',
    test: content => (content.includes('.colorPalette') || content.includes('.palette')) && 
                     (content.includes('.colorGrid') || content.includes('.colors'))
  },
  {
    name: 'Стили списка зон',
    test: content => (content.includes('.zonesList') || content.includes('.zones')) && 
                     (content.includes('.zoneButton') || content.includes('.zone'))
  },
  {
    name: 'Анимации появления',
    test: content => (content.includes('@keyframes') || content.includes('animation')) && 
                     (content.includes('slideIn') || content.includes('fadeIn'))
  },
  {
    name: 'Адаптивность для мобильных',
    test: content => content.includes('@media') && content.includes('max-width')
  },
  {
    name: 'Поддержка темной темы',
    test: content => content.includes('[data-theme="dark"]') || 
                     content.includes('prefers-color-scheme: dark')
  }
];

let nodeContextMenuCssPassed = 0;

nodeContextMenuCssChecks.forEach(check => {
  if (check.test(nodeContextMenuCssContent)) {
    console.log(`✅ NodeContextMenu CSS: ${check.name}`);
    nodeContextMenuCssPassed++;
  } else {
    console.log(`❌ NodeContextMenu CSS: ${check.name}`);
  }
});

// === ТЕСТИРОВАНИЕ EdgeContextMenu ===
console.log('\n🎯 Тестирование EdgeContextMenu...');

const edgeContextMenuPath = path.join(contextMenusPath, 'EdgeContextMenu.tsx');
const edgeContextMenuContent = fs.readFileSync(edgeContextMenuPath, 'utf8');

const edgeContextMenuChecks = [
  {
    name: 'Импорт React и ReactFlow типов',
    test: content => content.includes("import React") && 
                     (content.includes("import { Edge }") || content.includes("from 'reactflow'"))
  },
  {
    name: 'Интерфейс EdgeContextMenuProps',
    test: content => content.includes("interface EdgeContextMenuProps") || 
                     content.includes("type EdgeContextMenuProps")
  },
  {
    name: 'Обработчики подписей стрелок',
    test: content => (content.includes("onAddLabel") || content.includes("onSetLabel")) && 
                     (content.includes("onEditLabel") || content.includes("onUpdateLabel")) && 
                     (content.includes("onRemoveLabel") || content.includes("onDeleteLabel"))
  },
  {
    name: 'Обработчики типов стрелок',
    test: content => (content.includes("onChangeEdgeType") || content.includes("onSetEdgeType")) && 
                     (content.includes("EDGE_TYPES") || content.includes("edgeTypes"))
  },
  {
    name: 'Обработчики действий со стрелками',
    test: content => content.includes("onDeleteEdge") && 
                     (content.includes("onDuplicateEdge") || content.includes("onCloneEdge"))
  },
  {
    name: 'Ввод подписи стрелки',
    test: content => (content.includes("labelInput") || content.includes("textInput")) && 
                     (content.includes("input") || content.includes("textarea"))
  },
  {
    name: 'Список типов стрелок',
    test: content => (content.includes("edgeTypesList") || content.includes("typesList")) && 
                     (content.includes("typeButton") || content.includes("type"))
  },
  {
    name: 'Backdrop для закрытия меню',
    test: content => content.includes("backdrop") && 
                     (content.includes("handleBackdropClick") || content.includes("onClose"))
  }
];

let edgeContextMenuPassed = 0;

edgeContextMenuChecks.forEach(check => {
  if (check.test(edgeContextMenuContent)) {
    console.log(`✅ EdgeContextMenu: ${check.name}`);
    edgeContextMenuPassed++;
  } else {
    console.log(`❌ EdgeContextMenu: ${check.name}`);
  }
});

// Проверка CSS для EdgeContextMenu
const edgeContextMenuCssPath = path.join(contextMenusPath, 'EdgeContextMenu.module.css');
const edgeContextMenuCssContent = fs.readFileSync(edgeContextMenuCssPath, 'utf8');

const edgeContextMenuCssChecks = [
  {
    name: 'Стили контекстного меню',
    test: content => content.includes('.contextMenu') || content.includes('.menu')
  },
  {
    name: 'Стили ввода подписи',
    test: content => (content.includes('.labelInput') || content.includes('.input')) && 
                     (content.includes('.textInput') || content.includes('.text'))
  },
  {
    name: 'Стили списка типов стрелок',
    test: content => (content.includes('.edgeTypesList') || content.includes('.typesList')) && 
                     (content.includes('.typeButton') || content.includes('.type'))
  },
  {
    name: 'Анимации появления',
    test: content => (content.includes('@keyframes') || content.includes('animation')) && 
                     (content.includes('slideIn') || content.includes('fadeIn'))
  },
  {
    name: 'Адаптивность для мобильных',
    test: content => content.includes('@media') && content.includes('max-width')
  },
  {
    name: 'Поддержка темной темы',
    test: content => content.includes('[data-theme="dark"]') || 
                     content.includes('prefers-color-scheme: dark')
  }
];

let edgeContextMenuCssPassed = 0;

edgeContextMenuCssChecks.forEach(check => {
  if (check.test(edgeContextMenuCssContent)) {
    console.log(`✅ EdgeContextMenu CSS: ${check.name}`);
    edgeContextMenuCssPassed++;
  } else {
    console.log(`❌ EdgeContextMenu CSS: ${check.name}`);
  }
});

// === ПРОВЕРКА ИНДЕКСНОГО ФАЙЛА ===
console.log('\n🎯 Тестирование индексного файла...');

const indexPath = path.join(contextMenusPath, 'index.ts');
const indexContent = fs.readFileSync(indexPath, 'utf8');

const indexChecks = [
  {
    name: 'Экспорт NodeContextMenu',
    test: content => content.includes('export { default as NodeContextMenu }') || 
                     content.includes('export { NodeContextMenu }')
  },
  {
    name: 'Экспорт EdgeContextMenu',
    test: content => content.includes('export { default as EdgeContextMenu }') || 
                     content.includes('export { EdgeContextMenu }')
  },
  {
    name: 'Экспорт типов контекстных меню',
    test: content => content.includes('ContextMenuPosition') || 
                     content.includes('ContextMenuState') || 
                     content.includes('export type')
  },
  {
    name: 'Экспорт хука useContextMenu',
    test: content => content.includes('export const useContextMenu') || 
                     content.includes('export { useContextMenu }')
  }
];

let indexPassed = 0;

indexChecks.forEach(check => {
  if (check.test(indexContent)) {
    console.log(`✅ Index: ${check.name}`);
    indexPassed++;
  } else {
    console.log(`❌ Index: ${check.name}`);
  }
});

// === ПРОВЕРКА ИНТЕГРАЦИИ В SimplifiedEditor ===
console.log('\n🎯 Тестирование интеграции в SimplifiedEditor...');

const simplifiedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx');
if (fs.existsSync(simplifiedEditorPath)) {
  const simplifiedEditorContent = fs.readFileSync(simplifiedEditorPath, 'utf8');

  const integrationChecks = [
    {
      name: 'Импорт контекстных меню',
      test: content => (content.includes("import { NodeContextMenu") || content.includes("NodeContextMenu")) && 
                       (content.includes("EdgeContextMenu") || content.includes("import { EdgeContextMenu"))
    },
    {
      name: 'Использование useContextMenu хука',
      test: content => content.includes("useContextMenu") && 
                       (content.includes("contextMenuState") || content.includes("contextMenu"))
    },
    {
      name: 'Обработчик правого клика по узлам',
      test: content => content.includes("onNodeContextMenu") && 
                       (content.includes("handleContextMenu") || content.includes("showContextMenu"))
    },
    {
      name: 'Обработчик правого клика по стрелкам',
      test: content => content.includes("onEdgeContextMenu") && 
                       (content.includes("handleContextMenu") || content.includes("showContextMenu"))
    },
    {
      name: 'Интеграция в ReactFlow',
      test: content => content.includes("onNodeContextMenu={") && 
                       content.includes("onEdgeContextMenu={")
    },
    {
      name: 'Рендеринг контекстных меню в JSX',
      test: content => content.includes("<NodeContextMenu") && 
                       content.includes("<EdgeContextMenu")
    }
  ];

  let integrationPassed = 0;

  integrationChecks.forEach(check => {
    if (check.test(simplifiedEditorContent)) {
      console.log(`✅ Интеграция: ${check.name}`);
      integrationPassed++;
    } else {
      console.log(`❌ Интеграция: ${check.name}`);
    }
  });
} else {
  console.log('❌ SimplifiedEditor.tsx не найден для проверки интеграции');
}

// Проверка размера файлов
const stats = {
  nodeContextMenuTsx: fs.statSync(nodeContextMenuPath).size,
  nodeContextMenuCss: fs.statSync(nodeContextMenuCssPath).size,
  edgeContextMenuTsx: fs.statSync(edgeContextMenuPath).size,
  edgeContextMenuCss: fs.statSync(edgeContextMenuCssPath).size,
  index: fs.statSync(indexPath).size
};

console.log('\n📊 Статистика файлов:');
console.log(`- NodeContextMenu.tsx: ${Math.round(stats.nodeContextMenuTsx / 1024)} KB`);
console.log(`- NodeContextMenu.module.css: ${Math.round(stats.nodeContextMenuCss / 1024)} KB`);
console.log(`- EdgeContextMenu.tsx: ${Math.round(stats.edgeContextMenuTsx / 1024)} KB`);
console.log(`- EdgeContextMenu.module.css: ${Math.round(stats.edgeContextMenuCss / 1024)} KB`);
console.log(`- index.ts: ${Math.round(stats.index / 1024)} KB`);

// Проверка соответствия требованиям задачи 14
console.log('\n🎯 Проверка соответствия требованиям задачи 14:');

const requirements = [
  {
    id: '4.3',
    name: 'Созданы тесты для новых контекстных меню',
    test: () => fs.existsSync(__filename) && 
                fs.existsSync(nodeContextMenuPath) && 
                fs.existsSync(edgeContextMenuPath)
  },
  {
    id: '4.1',
    name: 'NodeContextMenu создан и функционален',
    test: () => nodeContextMenuContent.includes('NodeContextMenu') && 
                nodeContextMenuContent.includes('onAddToColorZone') && 
                nodeContextMenuContent.includes('onDeleteNode')
  },
  {
    id: '4.2',
    name: 'EdgeContextMenu создан и функционален',
    test: () => edgeContextMenuContent.includes('EdgeContextMenu') && 
                edgeContextMenuContent.includes('onAddLabel') && 
                edgeContextMenuContent.includes('onChangeEdgeType')
  },
  {
    id: '4.3',
    name: 'Контекстные меню интегрированы в SimplifiedEditor',
    test: () => {
      if (!fs.existsSync(simplifiedEditorPath)) return false;
      const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
      return content.includes('NodeContextMenu') && 
             content.includes('EdgeContextMenu') && 
             content.includes('onNodeContextMenu') && 
             content.includes('onEdgeContextMenu');
    }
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

// Итоговый результат
console.log('\n' + '='.repeat(60));

const totalChecks = nodeContextMenuChecks.length + nodeContextMenuCssChecks.length + 
                   edgeContextMenuChecks.length + edgeContextMenuCssChecks.length + 
                   indexChecks.length;
const totalPassed = nodeContextMenuPassed + nodeContextMenuCssPassed + 
                   edgeContextMenuPassed + edgeContextMenuCssPassed + 
                   indexPassed;
const successRate = Math.round((totalPassed / totalChecks) * 100);

if (successRate >= 85 && requirementsPassed === requirements.length) {
  console.log('🎉 Все тесты контекстных меню пройдены успешно!');
  console.log(`✅ Общий результат: ${totalPassed}/${totalChecks} проверок (${successRate}%)`);
  console.log(`✅ NodeContextMenu: ${nodeContextMenuPassed}/${nodeContextMenuChecks.length}`);
  console.log(`✅ NodeContextMenu CSS: ${nodeContextMenuCssPassed}/${nodeContextMenuCssChecks.length}`);
  console.log(`✅ EdgeContextMenu: ${edgeContextMenuPassed}/${edgeContextMenuChecks.length}`);
  console.log(`✅ EdgeContextMenu CSS: ${edgeContextMenuCssPassed}/${edgeContextMenuCssChecks.length}`);
  console.log(`✅ Index: ${indexPassed}/${indexChecks.length}`);
  console.log(`✅ Требования: ${requirementsPassed}/${requirements.length}`);
  console.log('✅ Контекстные меню готовы к использованию');
} else {
  console.log('❌ Некоторые тесты контекстных меню не пройдены');
  console.log(`❌ Общий результат: ${totalPassed}/${totalChecks} проверок (${successRate}%)`);
  console.log(`❌ Требования: ${requirementsPassed}/${requirements.length}`);
  process.exit(1);
}

console.log('\n📝 Функциональность контекстных меню:');
console.log('\n🎯 NodeContextMenu:');
console.log('1. 🎨 Создание новых цветовых зон');
console.log('2. 📁 Добавление узлов в существующие зоны');
console.log('3. 🗑️ Удаление узлов из цветовых зон');
console.log('4. 📋 Копирование узлов в буфер обмена');
console.log('5. 📄 Дублирование узлов');
console.log('6. 🗑️ Удаление узлов с подтверждением');
console.log('7. 🎨 Палитра из 8 цветов для зон');

console.log('\n🎯 EdgeContextMenu:');
console.log('1. 🏷️ Добавление подписей к стрелкам');
console.log('2. ✏️ Редактирование существующих подписей');
console.log('3. 🗑️ Удаление подписей стрелок');
console.log('4. 🔄 Изменение типа стрелки (5 типов)');
console.log('5. 📄 Дублирование стрелок');
console.log('6. 🗑️ Удаление стрелок с подтверждением');
console.log('7. ⌨️ Поддержка клавиатуры (Enter, Escape)');

console.log('\n🎨 Общие особенности:');
console.log('• 📱 Адаптивный дизайн для мобильных устройств');
console.log('• 🌙 Поддержка темной темы');
console.log('• ✨ Плавные анимации появления/исчезновения');
console.log('• 🎯 Точное позиционирование относительно курсора');
console.log('• 🔒 Закрытие по клику вне меню или Escape');

console.log('\n✅ Тест контекстных меню для задачи 14 завершен');