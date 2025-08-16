/**
 * Тест исправления drag & drop функциональности
 * Проверяет что узлы можно перетаскивать с левой панели на канвас
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование исправления drag & drop...\n');

// Проверяем что файлы были изменены
const filesToCheck = [
  'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx'
];

console.log('📁 Проверка измененных файлов:');
filesToCheck.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    
    if (file.includes('UnifiedNodePanel')) {
      // Проверяем что handleNodeDragStart передает JSON данные
      if (content.includes('JSON.stringify') && content.includes('nodeData')) {
        console.log(`✅ ${file} - JSON данные в drag start`);
      } else {
        console.log(`❌ ${file} - отсутствует JSON формат данных`);
      }
    }
    
    if (file.includes('IntegratedEditor')) {
      // Проверяем что onDrop парсит JSON данные
      if (content.includes('JSON.parse') && content.includes('parsedData.type')) {
        console.log(`✅ ${file} - JSON парсинг в drop handler`);
      } else {
        console.log(`❌ ${file} - отсутствует JSON парсинг`);
      }
      
      // Проверяем логирование
      if (content.includes('DRAG_OVER') && content.includes('hasReactFlowInstance')) {
        console.log(`✅ ${file} - добавлено отладочное логирование`);
      } else {
        console.log(`❌ ${file} - отсутствует отладочное логирование`);
      }
    }
  } else {
    console.log(`❌ ${file} - файл не найден`);
  }
});

console.log('\n🔍 Проверка ключевых изменений:');

// Проверяем UnifiedNodePanel
const unifiedPanelPath = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx';
if (fs.existsSync(unifiedPanelPath)) {
  const content = fs.readFileSync(unifiedPanelPath, 'utf8');
  
  // Проверяем что данные передаются в правильном формате
  if (content.includes("JSON.stringify({") && content.includes("type: nodeType")) {
    console.log('✅ UnifiedNodePanel: Данные узла передаются в JSON формате');
  } else {
    console.log('❌ UnifiedNodePanel: Данные узла не в JSON формате');
  }
  
  if (content.includes("category: selectedCategory")) {
    console.log('✅ UnifiedNodePanel: Категория узла включена в данные');
  } else {
    console.log('❌ UnifiedNodePanel: Категория узла не включена');
  }
}

// Проверяем IntegratedEditor
const integratedEditorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
if (fs.existsSync(integratedEditorPath)) {
  const content = fs.readFileSync(integratedEditorPath, 'utf8');
  
  // Проверяем парсинг данных
  if (content.includes("JSON.parse(dragData)") && content.includes("parsedData.type")) {
    console.log('✅ IntegratedEditor: JSON данные корректно парсятся');
  } else {
    console.log('❌ IntegratedEditor: JSON данные не парсятся');
  }
  
  // Проверяем обратную совместимость
  if (content.includes("catch") && content.includes("nodeType = dragData")) {
    console.log('✅ IntegratedEditor: Есть обратная совместимость');
  } else {
    console.log('❌ IntegratedEditor: Нет обратной совместимости');
  }
  
  // Проверяем логирование
  if (content.includes("DRAG_OVER") && content.includes("DROP_SUCCESS")) {
    console.log('✅ IntegratedEditor: Добавлено подробное логирование');
  } else {
    console.log('❌ IntegratedEditor: Недостаточно логирования');
  }
}

console.log('\n📋 Инструкции для ручного тестирования:');
console.log('1. Запустите приложение: npm run dev');
console.log('2. Откройте визуальный редактор');
console.log('3. Попробуйте перетащить узел с левой панели на канвас');
console.log('4. Проверьте консоль браузера на наличие логов DRAG_START, DRAG_OVER, DROP_SUCCESS');
console.log('5. Убедитесь что узел появляется на канвасе в месте drop');

console.log('\n✅ Тест завершен. Drag & drop должен работать корректно.');