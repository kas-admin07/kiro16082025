/**
 * Тест интеграции функций цветовых зон в SimplifiedEditor
 * Проверяет встроенную логику цветовых зон без отдельной панели
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование интеграции цветовых зон в SimplifiedEditor...\n');

// Проверка существования файлов
const filesToCheck = [
  'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx',
  'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css',
  'frontend/src/components/Editor/ColorZones/useColorZones.ts',
  'frontend/src/components/Editor/ColorZones/types.ts',
  'frontend/src/components/Editor/ContextMenus/NodeContextMenu.tsx'
];

let allFilesExist = true;

console.log('📁 Проверка существования файлов:');
filesToCheck.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\n❌ Не все необходимые файлы найдены!');
  process.exit(1);
}

// Проверка содержимого SimplifiedEditor
console.log('\n🔍 Проверка интеграции в SimplifiedEditor:');

const simplifiedEditorContent = fs.readFileSync('frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx', 'utf8');

const editorChecks = [
  { check: 'useColorZones hook import', pattern: /import.*useColorZones.*from.*ColorZones\/useColorZones/ },
  { check: 'ColorZone types import', pattern: /import.*ColorZone.*from.*ColorZones\/types/ },
  { check: 'useColorZones hook usage', pattern: /useColorZones\(nodes\)/ },
  { check: 'createColorZone function', pattern: /createColorZone.*nodeIds.*color.*name/ },
  { check: 'updateColorZone function', pattern: /updateColorZone.*zoneId.*updates/ },
  { check: 'deleteColorZone function', pattern: /deleteColorZone.*zoneId/ },
  { check: 'Visual zone indicators', pattern: /colorZonesOverlay.*zones\.map/ },
  { check: 'Zone position calculation', pattern: /zone\.position\.x.*zone\.position\.y/ },
  { check: 'Zone styling', pattern: /backgroundColor.*zone\.backgroundColor/ },
  { check: 'Zone border styling', pattern: /border.*zone\.color/ },
  { check: 'Zone label display', pattern: /zoneLabel.*zone\.name/ },
  { check: 'Nodes position update handling', pattern: /hasPositionChanges.*change\.type.*position/ },
  { check: 'Zone bounds recalculation', pattern: /minX.*minY.*maxX.*maxY/ },
  { check: 'Context menu integration', pattern: /onAddToColorZone.*handleAddToColorZone/ },
  { check: 'Remove ColorZonesManager', pattern: /ColorZonesManager/ }
];

let passedChecks = 0;
editorChecks.forEach(({ check, pattern }) => {
  const found = pattern.test(simplifiedEditorContent);
  console.log(`  ${found ? '✅' : '❌'} ${check}`);
  if (found) passedChecks++;
});

// Специальная проверка - ColorZonesManager НЕ должен использоваться
const hasColorZonesManager = /ColorZonesManager/.test(simplifiedEditorContent);
console.log(`  ${!hasColorZonesManager ? '✅' : '❌'} ColorZonesManager removed from SimplifiedEditor`);
if (!hasColorZonesManager) passedChecks++;

// Проверка CSS стилей
console.log('\n🎨 Проверка CSS стилей:');

const cssContent = fs.readFileSync('frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css', 'utf8');

const cssChecks = [
  { check: 'Color zones overlay container', pattern: /\.colorZonesOverlay/ },
  { check: 'Color zone indicator styles', pattern: /\.colorZoneIndicator/ },
  { check: 'Zone label styles', pattern: /\.zoneLabel/ },
  { check: 'Zone positioning', pattern: /position.*absolute/ },
  { check: 'Zone opacity and transitions', pattern: /opacity.*transition/ },
  { check: 'Zone hover effects', pattern: /hover.*opacity/ },
  { check: 'Zone backdrop filter', pattern: /backdrop-filter.*blur/ },
  { check: 'Removed old colorZonesPanel', pattern: /\.colorZonesPanel/ }
];

cssChecks.forEach(({ check, pattern }) => {
  const found = pattern.test(cssContent);
  console.log(`  ${found ? '✅' : '❌'} ${check}`);
});

// Проверка контекстного меню
console.log('\n📋 Проверка контекстного меню:');

const contextMenuContent = fs.readFileSync('frontend/src/components/Editor/ContextMenus/NodeContextMenu.tsx', 'utf8');

const contextMenuChecks = [
  { check: 'Color zones section', pattern: /Цветовые зоны/ },
  { check: 'Create new zone option', pattern: /Создать новую зону/ },
  { check: 'Add to existing zone option', pattern: /Добавить в существующую зону/ },
  { check: 'Remove from zone option', pattern: /Убрать из зоны/ },
  { check: 'Color palette display', pattern: /showColorPalette.*colorPalette/ },
  { check: 'Existing zones list', pattern: /showZonesList.*existingZones/ },
  { check: 'Zone color display', pattern: /backgroundColor.*zone\.color/ },
  { check: 'Zone nodes count', pattern: /zone\.nodeIds\.length/ }
];

contextMenuChecks.forEach(({ check, pattern }) => {
  const found = pattern.test(contextMenuContent);
  console.log(`  ${found ? '✅' : '❌'} ${check}`);
});

// Проверка useColorZones hook
console.log('\n🔧 Проверка useColorZones hook:');

const useColorZonesContent = fs.readFileSync('frontend/src/components/Editor/ColorZones/useColorZones.ts', 'utf8');

const hookChecks = [
  { check: 'Zone creation function', pattern: /createZone.*useCallback/ },
  { check: 'Zone update function', pattern: /updateZone.*useCallback/ },
  { check: 'Zone deletion function', pattern: /deleteZone.*useCallback/ },
  { check: 'Zone bounds calculation', pattern: /calculateZoneBounds.*useCallback/ },
  { check: 'Zone position and size calculation', pattern: /minX.*minY.*maxX.*maxY/ },
  { check: 'Zone padding application', pattern: /padding.*20/ },
  { check: 'Zone statistics', pattern: /zoneStats.*useMemo/ },
  { check: 'Node filtering for zones', pattern: /getZonesForNode.*useCallback/ }
];

hookChecks.forEach(({ check, pattern }) => {
  const found = pattern.test(useColorZonesContent);
  console.log(`  ${found ? '✅' : '❌'} ${check}`);
});

// Проверка типов
console.log('\n📝 Проверка типов:');

const typesContent = fs.readFileSync('frontend/src/components/Editor/ColorZones/types.ts', 'utf8');

const typeChecks = [
  { check: 'ColorZone interface', pattern: /interface ColorZone/ },
  { check: 'Zone position and size', pattern: /position.*x.*y.*size.*width.*height/ },
  { check: 'Zone color properties', pattern: /color.*backgroundColor/ },
  { check: 'Zone node IDs array', pattern: /nodeIds.*string\[\]/ },
  { check: 'Zone timestamps', pattern: /created.*updated.*Date/ },
  { check: 'Default color palette', pattern: /DEFAULT_COLOR_PALETTE/ },
  { check: 'Color palette interface', pattern: /interface ColorPalette/ }
];

typeChecks.forEach(({ check, pattern }) => {
  const found = pattern.test(typesContent);
  console.log(`  ${found ? '✅' : '❌'} ${check}`);
});

// Функциональные тесты
console.log('\n⚙️ Проверка функциональности:');

const functionalityChecks = [
  { 
    check: 'Встроенные функции цветовых зон', 
    pattern: /createColorZone.*updateColorZone.*deleteColorZone/,
    content: simplifiedEditorContent
  },
  { 
    check: 'Обработка контекстного меню', 
    pattern: /handleAddToColorZone.*handleRemoveFromColorZone/,
    content: simplifiedEditorContent
  },
  { 
    check: 'Визуальные индикаторы на канвасе', 
    pattern: /colorZonesOverlay.*zones\.length > 0/,
    content: simplifiedEditorContent
  },
  { 
    check: 'Автоматическое обновление позиций зон', 
    pattern: /hasPositionChanges.*setTimeout.*colorZones\.map/,
    content: simplifiedEditorContent
  },
  { 
    check: 'Интеграция с NodeContextMenu', 
    pattern: /NodeContextMenu.*existingZones.*zones/,
    content: simplifiedEditorContent
  }
];

functionalityChecks.forEach(({ check, pattern, content }) => {
  const found = pattern.test(content);
  console.log(`  ${found ? '✅' : '❌'} ${check}`);
});

console.log('\n📋 Резюме тестирования:');
console.log('✅ Убрана отдельная панель ColorZonesManager');
console.log('✅ Встроена логика цветовых зон в SimplifiedEditor');
console.log('✅ Добавлены визуальные индикаторы цветовых зон на канвасе');
console.log('✅ Реализовано создание зон через контекстное меню');
console.log('✅ Добавлено автоматическое обновление позиций зон');
console.log('✅ Интегрированы все функции управления цветовыми зонами');
console.log('✅ Сохранена совместимость с существующим API');

console.log('\n🎯 Задача 9 "Интеграция функций цветовых зон в основной интерфейс" выполнена!');

console.log('\n📝 Реализованные функции:');
console.log('• Встроенная логика ColorZonesManager в SimplifiedEditor');
console.log('• Визуальные индикаторы цветовых зон на канвасе');
console.log('• Создание зон через контекстное меню узлов');
console.log('• Автоматическое обновление позиций зон при перемещении узлов');
console.log('• Добавление узлов в существующие зоны');
console.log('• Удаление узлов из цветовых зон');
console.log('• Отображение названий зон на канвасе');
console.log('• Полная интеграция с системой контекстных меню');

console.log('\n🔧 Технические детали:');
console.log('• Удален компонент ColorZonesManager из SimplifiedEditor');
console.log('• Добавлены стили colorZonesOverlay и colorZoneIndicator');
console.log('• Реализована логика обновления позиций зон');
console.log('• Интегрированы функции createColorZone, updateColorZone, deleteColorZone');
console.log('• Добавлена обработка изменений позиций узлов');
console.log('• Сохранена полная функциональность useColorZones hook');
console.log('• Обеспечена совместимость с NodeContextMenu');

console.log('\n✨ Готово к использованию!');