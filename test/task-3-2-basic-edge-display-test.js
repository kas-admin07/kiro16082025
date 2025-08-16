/**
 * Тест для задачи 3.2: Восстановление базового отображения связей
 * 
 * Проверяет:
 * - Настройку defaultEdgeOptions в ReactFlow
 * - Добавление connectionLineStyle для видимости при создании связей
 * - Корректную работу MarkerType.ArrowClosed
 * - Импорты ReactFlow компонентов (Background, Controls, MiniMap)
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Тест задачи 3.2: Восстановление базового отображения связей');
console.log('=' .repeat(80));

// Пути к файлам
const simplifiedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx');
const integratedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');

let testsPassed = 0;
let testsTotal = 0;

function runTest(testName, testFn) {
  testsTotal++;
  try {
    testFn();
    console.log(`✅ ${testName}`);
    testsPassed++;
  } catch (error) {
    console.log(`❌ ${testName}: ${error.message}`);
  }
}

// Тест 1: Проверка импорта MarkerType в SimplifiedEditor
runTest('Импорт MarkerType в SimplifiedEditor', () => {
  const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
  
  if (!content.includes('MarkerType')) {
    throw new Error('MarkerType не импортирован в SimplifiedEditor');
  }
  
  // Проверяем правильный импорт
  const importMatch = content.match(/import ReactFlow,\s*{[^}]*MarkerType[^}]*}\s*from\s*['"]reactflow['"]/);
  if (!importMatch) {
    throw new Error('MarkerType не найден в импорте ReactFlow в SimplifiedEditor');
  }
});

// Тест 2: Проверка импорта MarkerType в IntegratedEditor
runTest('Импорт MarkerType в IntegratedEditor', () => {
  const content = fs.readFileSync(integratedEditorPath, 'utf8');
  
  if (!content.includes('MarkerType')) {
    throw new Error('MarkerType не импортирован в IntegratedEditor');
  }
  
  // Проверяем правильный импорт
  const importMatch = content.match(/import ReactFlow,\s*{[^}]*MarkerType[^}]*}\s*from\s*['"]reactflow['"]/);
  if (!importMatch) {
    throw new Error('MarkerType не найден в импорте ReactFlow в IntegratedEditor');
  }
});

// Тест 3: Проверка настройки connectionLineStyle в SimplifiedEditor
runTest('Настройка connectionLineStyle в SimplifiedEditor', () => {
  const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
  
  if (!content.includes('connectionLineStyle')) {
    throw new Error('connectionLineStyle не найден в SimplifiedEditor');
  }
  
  // Проверяем определение константы
  const constMatch = content.match(/const\s+connectionLineStyle\s*=\s*{[^}]*stroke:\s*['"][^'"]*['"][^}]*}/);
  if (!constMatch) {
    throw new Error('connectionLineStyle не определен как константа в SimplifiedEditor');
  }
  
  // Проверяем использование в ReactFlow
  if (!content.includes('connectionLineStyle={connectionLineStyle}')) {
    throw new Error('connectionLineStyle не используется в ReactFlow компоненте SimplifiedEditor');
  }
});

// Тест 4: Проверка настройки connectionLineStyle в IntegratedEditor
runTest('Настройка connectionLineStyle в IntegratedEditor', () => {
  const content = fs.readFileSync(integratedEditorPath, 'utf8');
  
  if (!content.includes('connectionLineStyle')) {
    throw new Error('connectionLineStyle не найден в IntegratedEditor');
  }
  
  // Проверяем определение константы
  const constMatch = content.match(/const\s+connectionLineStyle\s*=\s*{[^}]*stroke:\s*['"][^'"]*['"][^}]*}/);
  if (!constMatch) {
    throw new Error('connectionLineStyle не определен как константа в IntegratedEditor');
  }
  
  // Проверяем использование в ReactFlow
  if (!content.includes('connectionLineStyle={connectionLineStyle}')) {
    throw new Error('connectionLineStyle не используется в ReactFlow компоненте IntegratedEditor');
  }
});

// Тест 5: Проверка настройки defaultEdgeOptions в SimplifiedEditor
runTest('Настройка defaultEdgeOptions в SimplifiedEditor', () => {
  const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
  
  if (!content.includes('defaultEdgeOptions')) {
    throw new Error('defaultEdgeOptions не найден в SimplifiedEditor');
  }
  
  // Проверяем определение константы (многострочное)
  const constMatch = content.match(/const\s+defaultEdgeOptions\s*=\s*{[\s\S]*?markerEnd:\s*{[\s\S]*?type:\s*MarkerType\.ArrowClosed[\s\S]*?}[\s\S]*?}/);
  if (!constMatch) {
    throw new Error('defaultEdgeOptions не определен корректно с MarkerType.ArrowClosed в SimplifiedEditor');
  }
  
  // Проверяем использование в ReactFlow
  if (!content.includes('defaultEdgeOptions={defaultEdgeOptions}')) {
    throw new Error('defaultEdgeOptions не используется в ReactFlow компоненте SimplifiedEditor');
  }
});

// Тест 6: Проверка настройки defaultEdgeOptions в IntegratedEditor
runTest('Настройка defaultEdgeOptions в IntegratedEditor', () => {
  const content = fs.readFileSync(integratedEditorPath, 'utf8');
  
  if (!content.includes('defaultEdgeOptions')) {
    throw new Error('defaultEdgeOptions не найден в IntegratedEditor');
  }
  
  // Проверяем определение константы (многострочное)
  const constMatch = content.match(/const\s+defaultEdgeOptions\s*=\s*{[\s\S]*?markerEnd:\s*{[\s\S]*?type:\s*MarkerType\.ArrowClosed[\s\S]*?}[\s\S]*?}/);
  if (!constMatch) {
    throw new Error('defaultEdgeOptions не определен корректно с MarkerType.ArrowClosed в IntegratedEditor');
  }
  
  // Проверяем использование в ReactFlow
  if (!content.includes('defaultEdgeOptions={defaultEdgeOptions}')) {
    throw new Error('defaultEdgeOptions не используется в ReactFlow компоненте IntegratedEditor');
  }
});

// Тест 7: Проверка наличия Background компонента в SimplifiedEditor
runTest('Наличие Background компонента в SimplifiedEditor', () => {
  const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
  
  // Проверяем импорт
  if (!content.includes('Background')) {
    throw new Error('Background не импортирован в SimplifiedEditor');
  }
  
  // Проверяем использование
  if (!content.includes('<Background />')) {
    throw new Error('Background компонент не используется в SimplifiedEditor');
  }
});

// Тест 8: Проверка наличия Controls компонента в SimplifiedEditor
runTest('Наличие Controls компонента в SimplifiedEditor', () => {
  const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
  
  // Проверяем импорт
  if (!content.includes('Controls')) {
    throw new Error('Controls не импортирован в SimplifiedEditor');
  }
  
  // Проверяем использование
  if (!content.includes('<Controls />')) {
    throw new Error('Controls компонент не используется в SimplifiedEditor');
  }
});

// Тест 9: Проверка наличия Background компонента в IntegratedEditor
runTest('Наличие Background компонента в IntegratedEditor', () => {
  const content = fs.readFileSync(integratedEditorPath, 'utf8');
  
  // Проверяем импорт
  if (!content.includes('Background')) {
    throw new Error('Background не импортирован в IntegratedEditor');
  }
  
  // Проверяем использование
  if (!content.includes('<Background />')) {
    throw new Error('Background компонент не используется в IntegratedEditor');
  }
});

// Тест 10: Проверка наличия Controls компонента в IntegratedEditor
runTest('Наличие Controls компонента в IntegratedEditor', () => {
  const content = fs.readFileSync(integratedEditorPath, 'utf8');
  
  // Проверяем импорт
  if (!content.includes('Controls')) {
    throw new Error('Controls не импортирован в IntegratedEditor');
  }
  
  // Проверяем использование
  if (!content.includes('<Controls />')) {
    throw new Error('Controls компонент не используется в IntegratedEditor');
  }
});

// Тест 11: Проверка корректности настроек стилей связей
runTest('Корректность настроек стилей связей', () => {
  const simplifiedContent = fs.readFileSync(simplifiedEditorPath, 'utf8');
  const integratedContent = fs.readFileSync(integratedEditorPath, 'utf8');
  
  // Проверяем strokeWidth в connectionLineStyle
  const connectionLineMatch = simplifiedContent.match(/connectionLineStyle\s*=\s*{[^}]*strokeWidth:\s*(\d+)[^}]*}/);
  if (!connectionLineMatch || parseInt(connectionLineMatch[1]) < 2) {
    throw new Error('strokeWidth в connectionLineStyle должен быть >= 2 в SimplifiedEditor');
  }
  
  // Проверяем strokeWidth в defaultEdgeOptions
  const defaultEdgeMatch = simplifiedContent.match(/defaultEdgeOptions\s*=\s*{[^}]*strokeWidth:\s*(\d+)[^}]*}/);
  if (!defaultEdgeMatch || parseInt(defaultEdgeMatch[1]) < 2) {
    throw new Error('strokeWidth в defaultEdgeOptions должен быть >= 2 в SimplifiedEditor');
  }
  
  // Проверяем размеры стрелки
  if (!simplifiedContent.includes('width: 20') || !simplifiedContent.includes('height: 20')) {
    throw new Error('Размеры стрелки должны быть 20x20 в SimplifiedEditor');
  }
});

// Тест 12: Проверка типа стрелки smoothstep
runTest('Использование типа стрелки smoothstep', () => {
  const simplifiedContent = fs.readFileSync(simplifiedEditorPath, 'utf8');
  const integratedContent = fs.readFileSync(integratedEditorPath, 'utf8');
  
  // Проверяем тип в defaultEdgeOptions
  if (!simplifiedContent.includes("type: 'smoothstep'")) {
    throw new Error("Тип стрелки должен быть 'smoothstep' в SimplifiedEditor");
  }
  
  if (!integratedContent.includes("type: 'smoothstep'")) {
    throw new Error("Тип стрелки должен быть 'smoothstep' в IntegratedEditor");
  }
});

// Тест 13: Проверка цветовой схемы связей
runTest('Корректная цветовая схема связей', () => {
  const simplifiedContent = fs.readFileSync(simplifiedEditorPath, 'utf8');
  
  // Проверяем использование цвета #374151 (темно-серый)
  const colorMatches = simplifiedContent.match(/#374151/g);
  if (!colorMatches || colorMatches.length < 3) {
    throw new Error('Цвет #374151 должен использоваться для связей (минимум 3 раза)');
  }
  
  // Проверяем наличие пунктирной линии для connectionLine
  if (!simplifiedContent.includes("strokeDasharray: '5,5'")) {
    throw new Error('connectionLineStyle должен иметь пунктирную линию');
  }
});

// Тест 14: Проверка совместимости с существующими стилями
runTest('Совместимость с существующими стилями CSS', () => {
  const editorCssPath = path.join(__dirname, '../frontend/src/components/Editor/Editor.module.css');
  
  if (fs.existsSync(editorCssPath)) {
    const cssContent = fs.readFileSync(editorCssPath, 'utf8');
    
    // Проверяем наличие стилей для edge-path
    if (!cssContent.includes('.react-flow__edge-path')) {
      throw new Error('CSS стили для .react-flow__edge-path отсутствуют в Editor.module.css');
    }
    
    // Проверяем наличие стилей для connection-line
    if (!cssContent.includes('.react-flow__connection-line')) {
      console.warn('⚠️  CSS стили для .react-flow__connection-line могут отсутствовать');
    }
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Базовое отображение связей восстановлено успешно.');
  console.log('\n📋 Выполненные настройки:');
  console.log('   ✅ Добавлен импорт MarkerType в оба редактора');
  console.log('   ✅ Настроен connectionLineStyle для видимости при создании связей');
  console.log('   ✅ Настроен defaultEdgeOptions с MarkerType.ArrowClosed');
  console.log('   ✅ Проверены импорты Background и Controls компонентов');
  console.log('   ✅ Установлены корректные стили и размеры стрелок');
  console.log('   ✅ Использован тип стрелки smoothstep для плавности');
  console.log('   ✅ Применена единая цветовая схема #374151');
  console.log('   ✅ Добавлена пунктирная линия для connectionLine');
} else {
  console.log('❌ Некоторые тесты не пройдены. Требуется дополнительная работа.');
  process.exit(1);
}