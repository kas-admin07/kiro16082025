/**
 * Тест для задачи 3.1: Диагностика проблем с отображением связей между узлами
 * 
 * Проверяет:
 * - Корректность размеров handles после обновления
 * - Соответствие стилей handles между Editor.module.css и CustomNodes.module.css
 * - Правильное позиционирование handles в ConditionNode и SwitchNode
 * - Качество стилей соединительных линий
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Тест задачи 3.1: Диагностика проблем с отображением связей между узлов');
console.log('=' .repeat(80));

// Пути к файлам
const editorCssPath = path.join(__dirname, '../frontend/src/components/Editor/Editor.module.css');
const customNodesCssPath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/CustomNodes.module.css');
const conditionNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/ConditionNode.tsx');
const switchNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/SwitchNode.tsx');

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

// Тест 1: Проверка синхронизации размеров handles
runTest('Синхронизация размеров handles между файлами стилей', () => {
  const editorCss = fs.readFileSync(editorCssPath, 'utf8');
  const customNodesCss = fs.readFileSync(customNodesCssPath, 'utf8');

  // Проверяем размеры handles в Editor.module.css
  const editorHandleMatch = editorCss.match(/\.react-flow__handle\s*{[^}]*width:\s*(\d+)px[^}]*height:\s*(\d+)px/);
  if (!editorHandleMatch) {
    throw new Error('Не найдены размеры handles в Editor.module.css');
  }

  const editorWidth = parseInt(editorHandleMatch[1]);
  const editorHeight = parseInt(editorHandleMatch[2]);

  // Проверяем размеры handles в CustomNodes.module.css
  const customHandleMatch = customNodesCss.match(/\.handle\s*{[^}]*width:\s*(\d+)px[^}]*height:\s*(\d+)px/);
  if (!customHandleMatch) {
    throw new Error('Не найдены размеры handles в CustomNodes.module.css');
  }

  const customWidth = parseInt(customHandleMatch[1]);
  const customHeight = parseInt(customHandleMatch[2]);

  if (editorWidth !== customWidth || editorHeight !== customHeight) {
    throw new Error(`Размеры не совпадают: Editor(${editorWidth}x${editorHeight}) vs Custom(${customWidth}x${customHeight})`);
  }

  if (editorWidth < 14 || editorHeight < 14) {
    throw new Error(`Размеры handles слишком малы: ${editorWidth}x${editorHeight}px`);
  }
});

// Тест 2: Проверка стилей border для handles
runTest('Соответствие стилей border для handles', () => {
  const editorCss = fs.readFileSync(editorCssPath, 'utf8');
  const customNodesCss = fs.readFileSync(customNodesCssPath, 'utf8');

  // Проверяем border в Editor.module.css
  const editorBorderMatch = editorCss.match(/\.react-flow__handle\s*{[^}]*border:\s*(\d+)px\s+solid/);
  if (!editorBorderMatch) {
    throw new Error('Не найден border для handles в Editor.module.css');
  }

  const editorBorderWidth = parseInt(editorBorderMatch[1]);

  // Проверяем border в CustomNodes.module.css
  const customBorderMatch = customNodesCss.match(/\.handle\s*{[^}]*border:\s*(\d+)px\s+solid/);
  if (!customBorderMatch) {
    throw new Error('Не найден border для handles в CustomNodes.module.css');
  }

  const customBorderWidth = parseInt(customBorderMatch[1]);

  if (editorBorderWidth !== customBorderWidth) {
    throw new Error(`Border width не совпадает: Editor(${editorBorderWidth}px) vs Custom(${customBorderWidth}px)`);
  }
});

// Тест 3: Проверка hover эффектов для handles
runTest('Наличие hover эффектов для handles', () => {
  const editorCss = fs.readFileSync(editorCssPath, 'utf8');
  const customNodesCss = fs.readFileSync(customNodesCssPath, 'utf8');

  // Проверяем hover в Editor.module.css
  if (!editorCss.includes('.react-flow__handle:hover')) {
    throw new Error('Не найдены hover эффекты для handles в Editor.module.css');
  }

  // Проверяем hover в CustomNodes.module.css
  if (!customNodesCss.includes('.handle:hover')) {
    throw new Error('Не найдены hover эффекты для handles в CustomNodes.module.css');
  }

  // Проверяем наличие transform: scale в hover
  if (!editorCss.includes('transform: scale(1.3)') && !editorCss.includes('transform: translateY(-50%) scale(1.3)')) {
    throw new Error('Не найден scale эффект в hover для handles в Editor.module.css');
  }
});

// Тест 4: Проверка позиционирования handles в ConditionNode
runTest('Корректное позиционирование handles в ConditionNode', () => {
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');

  // Проверяем позиции true и false handles
  const trueHandleMatch = conditionNodeContent.match(/id="true"[^>]*style=\{[^}]*top:\s*['"](\d+)%['"]/);
  const falseHandleMatch = conditionNodeContent.match(/id="false"[^>]*style=\{[^}]*top:\s*['"](\d+)%['"]/);

  if (!trueHandleMatch || !falseHandleMatch) {
    throw new Error('Не найдены позиции handles в ConditionNode');
  }

  const trueTop = parseInt(trueHandleMatch[1]);
  const falseTop = parseInt(falseHandleMatch[1]);

  if (trueTop >= falseTop) {
    throw new Error(`Неправильный порядок handles: true(${trueTop}%) должен быть выше false(${falseTop}%)`);
  }

  if (trueTop < 30 || trueTop > 40) {
    throw new Error(`True handle позиция некорректна: ${trueTop}% (ожидается 30-40%)`);
  }

  if (falseTop < 60 || falseTop > 70) {
    throw new Error(`False handle позиция некорректна: ${falseTop}% (ожидается 60-70%)`);
  }
});

// Тест 5: Проверка позиционирования лейблов в ConditionNode
runTest('Соответствие позиций лейблов и handles в ConditionNode', () => {
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');

  // Найдем позиции лейблов
  const labelMatches = conditionNodeContent.match(/style=\{[^}]*top:\s*['"](\d+)%['"]/g);
  if (!labelMatches || labelMatches.length < 2) {
    throw new Error('Не найдены позиции лейблов в ConditionNode');
  }

  const labelPositions = labelMatches.map(match => {
    const topMatch = match.match(/top:\s*['"](\d+)%['"]/);
    return topMatch ? parseInt(topMatch[1]) : 0;
  });

  // Проверяем, что лейблы соответствуют handles
  const trueHandleMatch = conditionNodeContent.match(/id="true"[^>]*style=\{[^}]*top:\s*['"](\d+)%['"]/);
  const falseHandleMatch = conditionNodeContent.match(/id="false"[^>]*style=\{[^}]*top:\s*['"](\d+)%['"]/);

  if (trueHandleMatch && falseHandleMatch) {
    const trueHandleTop = parseInt(trueHandleMatch[1]);
    const falseHandleTop = parseInt(falseHandleMatch[1]);

    const trueLabelTop = labelPositions[0];
    const falseLabelTop = labelPositions[1];

    if (Math.abs(trueHandleTop - trueLabelTop) > 5) {
      throw new Error(`True лейбл не соответствует handle: лейбл(${trueLabelTop}%) vs handle(${trueHandleTop}%)`);
    }

    if (Math.abs(falseHandleTop - falseLabelTop) > 5) {
      throw new Error(`False лейбл не соответствует handle: лейбл(${falseLabelTop}%) vs handle(${falseHandleTop}%)`);
    }
  }
});

// Тест 6: Проверка оптимизации позиционирования в SwitchNode
runTest('Оптимизированное позиционирование handles в SwitchNode', () => {
  const switchNodeContent = fs.readFileSync(switchNodePath, 'utf8');

  // Проверяем формулу позиционирования
  if (!switchNodeContent.includes('25 + (index * 20)')) {
    throw new Error('Не найдена оптимизированная формула позиционирования в SwitchNode');
  }

  // Проверяем, что используется более компактное расстояние
  if (switchNodeContent.includes('index * 25') && !switchNodeContent.includes('index * 20')) {
    throw new Error('SwitchNode все еще использует старое расстояние между handles');
  }
});

// Тест 7: Проверка стилей соединительных линий
runTest('Улучшенные стили соединительных линий', () => {
  const editorCss = fs.readFileSync(editorCssPath, 'utf8');

  // Проверяем базовые стили edge
  if (!editorCss.includes('.react-flow__edge-path')) {
    throw new Error('Не найдены стили для соединительных линий');
  }

  // Проверяем hover эффекты для edges
  if (!editorCss.includes('.react-flow__edge:hover .react-flow__edge-path')) {
    throw new Error('Не найдены hover эффекты для соединительных линий');
  }

  // Проверяем стили для выбранных edges
  if (!editorCss.includes('.react-flow__edge.selected .react-flow__edge-path')) {
    throw new Error('Не найдены стили для выбранных соединительных линий');
  }

  // Проверяем наличие transition
  if (!editorCss.includes('transition: all 0.2s ease')) {
    throw new Error('Не найдены плавные переходы для соединительных линий');
  }
});

// Тест 8: Проверка z-index для handles
runTest('Корректный z-index для handles', () => {
  const editorCss = fs.readFileSync(editorCssPath, 'utf8');
  const customNodesCss = fs.readFileSync(customNodesCssPath, 'utf8');

  // Проверяем z-index в Editor.module.css
  if (!editorCss.includes('z-index: 10')) {
    throw new Error('Не найден z-index для handles в Editor.module.css');
  }

  // Проверяем z-index в CustomNodes.module.css
  if (!customNodesCss.includes('z-index: 10')) {
    throw new Error('Не найден z-index для handles в CustomNodes.module.css');
  }
});

// Тест 9: Проверка box-shadow для handles
runTest('Наличие box-shadow для handles', () => {
  const editorCss = fs.readFileSync(editorCssPath, 'utf8');
  const customNodesCss = fs.readFileSync(customNodesCssPath, 'utf8');

  // Проверяем box-shadow в Editor.module.css
  if (!editorCss.includes('box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15)')) {
    throw new Error('Не найден box-shadow для handles в Editor.module.css');
  }

  // Проверяем box-shadow в CustomNodes.module.css
  if (!customNodesCss.includes('box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15)')) {
    throw new Error('Не найден box-shadow для handles в CustomNodes.module.css');
  }
});

// Тест 10: Проверка создания диагностического компонента
runTest('Создание компонента ConnectionDiagnostics', () => {
  const diagnosticsPath = path.join(__dirname, '../frontend/src/components/Editor/ConnectionDiagnostics/ConnectionDiagnostics.tsx');
  const diagnosticsCssPath = path.join(__dirname, '../frontend/src/components/Editor/ConnectionDiagnostics/ConnectionDiagnostics.module.css');

  if (!fs.existsSync(diagnosticsPath)) {
    throw new Error('Не найден файл ConnectionDiagnostics.tsx');
  }

  if (!fs.existsSync(diagnosticsCssPath)) {
    throw new Error('Не найден файл ConnectionDiagnostics.module.css');
  }

  const diagnosticsContent = fs.readFileSync(diagnosticsPath, 'utf8');

  // Проверяем основные функции
  if (!diagnosticsContent.includes('diagnoseConnections')) {
    throw new Error('Не найдена функция diagnoseConnections');
  }

  if (!diagnosticsContent.includes('useReactFlow')) {
    throw new Error('Не используется useReactFlow hook');
  }

  if (!diagnosticsContent.includes('HandleInfo')) {
    throw new Error('Не найден интерфейс HandleInfo');
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Диагностика проблем с отображением связей завершена успешно.');
  console.log('\n📋 Выполненные исправления:');
  console.log('   ✅ Синхронизированы размеры handles между файлами стилей');
  console.log('   ✅ Добавлены hover эффекты для handles');
  console.log('   ✅ Оптимизированы позиции handles в ConditionNode');
  console.log('   ✅ Улучшено позиционирование в SwitchNode');
  console.log('   ✅ Обновлены стили соединительных линий');
  console.log('   ✅ Добавлены плавные переходы и эффекты');
  console.log('   ✅ Создан диагностический компонент');
  console.log('   ✅ Исправлены z-index и box-shadow');
} else {
  console.log('❌ Некоторые тесты не пройдены. Требуется дополнительная работа.');
  process.exit(1);
}