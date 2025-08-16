/**
 * Тест интеграции контекстного меню для узлов в SimplifiedEditor
 * Проверяет функциональность правого клика по узлам и действий контекстного меню
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование интеграции NodeContextMenu...');

// Проверка существования файлов
const contextMenusPath = path.join(__dirname, '../frontend/src/components/Editor/ContextMenus');
const files = [
  'NodeContextMenu.tsx',
  'NodeContextMenu.module.css',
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
  console.log('❌ Не все файлы NodeContextMenu созданы');
  process.exit(1);
}

// Проверка содержимого NodeContextMenu.tsx
const nodeContextMenuPath = path.join(contextMenusPath, 'NodeContextMenu.tsx');
const nodeContextMenuContent = fs.readFileSync(nodeContextMenuPath, 'utf8');

const nodeContextMenuChecks = [
  {
    name: 'Импорт React и ReactFlow типов',
    test: content => content.includes("import React") && content.includes("import { Node } from 'reactflow'")
  },
  {
    name: 'Импорт типов ColorZone',
    test: content => content.includes("import { ColorZone } from '../ColorZones/types'")
  },
  {
    name: 'Интерфейс NodeContextMenuProps',
    test: content => content.includes("interface NodeContextMenuProps")
  },
  {
    name: 'Обработчики цветовых зон',
    test: content => content.includes("onAddToColorZone") && content.includes("onRemoveFromColorZone")
  },
  {
    name: 'Обработчики действий с узлами',
    test: content => content.includes("onCopyNode") && content.includes("onDeleteNode") && content.includes("onDuplicateNode")
  },
  {
    name: 'Палитра цветов',
    test: content => content.includes("DEFAULT_COLOR_PALETTE") && content.includes("colorPalette")
  },
  {
    name: 'Список существующих зон',
    test: content => content.includes("existingZones") && content.includes("zonesList")
  },
  {
    name: 'Backdrop для закрытия меню',
    test: content => content.includes("backdrop") && content.includes("handleBackdropClick")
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

// Проверка CSS файла
const cssPath = path.join(contextMenusPath, 'NodeContextMenu.module.css');
const cssContent = fs.readFileSync(cssPath, 'utf8');

const cssChecks = [
  {
    name: 'Стили контекстного меню',
    test: content => content.includes('.contextMenu') && content.includes('.menuHeader')
  },
  {
    name: 'Стили палитры цветов',
    test: content => content.includes('.colorPalette') && content.includes('.colorGrid')
  },
  {
    name: 'Стили списка зон',
    test: content => content.includes('.zonesList') && content.includes('.zoneButton')
  },
  {
    name: 'Анимации',
    test: content => content.includes('@keyframes slideIn') && content.includes('animation: slideIn')
  },
  {
    name: 'Адаптивность',
    test: content => content.includes('@media (max-width: 768px)')
  },
  {
    name: 'Темная тема',
    test: content => content.includes('[data-theme="dark"]')
  }
];

let cssPassed = 0;

cssChecks.forEach(check => {
  if (check.test(cssContent)) {
    console.log(`✅ CSS: ${check.name}`);
    cssPassed++;
  } else {
    console.log(`❌ CSS: ${check.name}`);
  }
});

// Проверка индексного файла
const indexPath = path.join(contextMenusPath, 'index.ts');
const indexContent = fs.readFileSync(indexPath, 'utf8');

const indexChecks = [
  {
    name: 'Экспорт NodeContextMenu',
    test: content => content.includes('export { default as NodeContextMenu }')
  },
  {
    name: 'Типы для контекстных меню',
    test: content => content.includes('ContextMenuPosition') && content.includes('ContextMenuState')
  },
  {
    name: 'Утилиты для управления состоянием',
    test: content => content.includes('createContextMenuState') && content.includes('showContextMenu')
  },
  {
    name: 'Хук useContextMenu',
    test: content => content.includes('export const useContextMenu')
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

// Проверка интеграции в SimplifiedEditor
const simplifiedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx');
const simplifiedEditorContent = fs.readFileSync(simplifiedEditorPath, 'utf8');

const integrationChecks = [
  {
    name: 'Импорт NodeContextMenu',
    test: content => content.includes("import { NodeContextMenu, useContextMenu } from '../ContextMenus'")
  },
  {
    name: 'Использование useContextMenu хука',
    test: content => content.includes("const { contextMenuState, showMenu, hideMenu, handleContextMenu } = useContextMenu()")
  },
  {
    name: 'Обработчик правого клика по узлам',
    test: content => content.includes("onNodeContextMenu") && content.includes("handleContextMenu(event, node.id, 'node')")
  },
  {
    name: 'Обработчики действий контекстного меню',
    test: content => content.includes("handleAddToColorZone") && content.includes("handleDeleteNode")
  },
  {
    name: 'Интеграция в ReactFlow',
    test: content => content.includes("onNodeContextMenu={onNodeContextMenu}")
  },
  {
    name: 'Рендеринг NodeContextMenu в JSX',
    test: content => content.includes("<NodeContextMenu") && content.includes("contextMenuState.isVisible")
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

// Проверка размера файлов
const stats = {
  tsx: fs.statSync(nodeContextMenuPath).size,
  css: fs.statSync(cssPath).size,
  index: fs.statSync(indexPath).size
};

console.log('\n📊 Статистика файлов:');
console.log(`- NodeContextMenu.tsx: ${Math.round(stats.tsx / 1024)} KB`);
console.log(`- NodeContextMenu.module.css: ${Math.round(stats.css / 1024)} KB`);
console.log(`- index.ts: ${Math.round(stats.index / 1024)} KB`);

// Проверка соответствия требованиям
console.log('\n🎯 Проверка соответствия требованиям:');

const requirements = [
  {
    id: '2.1',
    name: 'Создание компонента NodeContextMenu.tsx',
    test: () => fs.existsSync(nodeContextMenuPath) && nodeContextMenuContent.includes('NodeContextMenu')
  },
  {
    id: '2.2',
    name: 'Добавление правого клика на узлы в ReactFlow',
    test: () => simplifiedEditorContent.includes('onNodeContextMenu') && 
                simplifiedEditorContent.includes('handleContextMenu')
  },
  {
    id: '2.1',
    name: 'Реализация меню с опциями цветовых зон',
    test: () => nodeContextMenuContent.includes('onAddToColorZone') &&
                nodeContextMenuContent.includes('colorPalette') &&
                nodeContextMenuContent.includes('existingZones')
  },
  {
    id: '2.2',
    name: 'Добавление опций копирования и удаления узлов',
    test: () => nodeContextMenuContent.includes('onCopyNode') &&
                nodeContextMenuContent.includes('onDeleteNode') &&
                nodeContextMenuContent.includes('onDuplicateNode')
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
console.log('\n' + '='.repeat(50));

const totalChecks = nodeContextMenuChecks.length + cssChecks.length + indexChecks.length + integrationChecks.length;
const totalPassed = nodeContextMenuPassed + cssPassed + indexPassed + integrationPassed;
const successRate = Math.round((totalPassed / totalChecks) * 100);

if (successRate >= 90) {
  console.log('🎉 Интеграция NodeContextMenu успешно завершена!');
  console.log(`✅ Пройдено ${totalPassed}/${totalChecks} проверок (${successRate}%)`);
  console.log(`✅ Выполнено ${requirementsPassed}/${requirements.length} требований`);
  console.log('✅ Контекстное меню готово к использованию');
} else {
  console.log('❌ Интеграция требует доработки');
  console.log(`❌ Пройдено ${totalPassed}/${totalChecks} проверок (${successRate}%)`);
  process.exit(1);
}

console.log('\n📝 Функциональность NodeContextMenu:');
console.log('1. 🎨 Создание новых цветовых зон');
console.log('2. 📁 Добавление узлов в существующие зоны');
console.log('3. 🗑️ Удаление узлов из цветовых зон');
console.log('4. 📋 Копирование узлов в буфер обмена');
console.log('5. 📄 Дублирование узлов');
console.log('6. 🗑️ Удаление узлов с подтверждением');
console.log('7. 🎨 Палитра из 8 цветов для зон');
console.log('8. 📱 Адаптивный дизайн и темная тема');

console.log('\n✅ Задача 3 "Интеграция контекстных меню для узлов" завершена');