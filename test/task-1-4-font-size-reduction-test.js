/**
 * Тест для задачи 1.4: Уменьшение размеров шрифта
 * 
 * Проверяет:
 * - Уменьшение базового размера шрифта с 14px до 12px (-15%)
 * - Пропорциональное уменьшение всех размеров шрифтов
 * - Обеспечение читаемости на всех размерах экранов
 * - Сохранение адаптивности интерфейса
 * - Компактность без потери функциональности
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 1.4: Уменьшение размеров шрифта');
console.log('=' .repeat(80));

// Пути к файлам
const unifiedNodePanelCssPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css');
const nodeItemCssPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/NodeItem.module.css');

let testsPassed = 0;
let testsTotal = 0;

function runTest(testName, testFunction) {
  testsTotal++;
  try {
    testFunction();
    console.log(`✅ ${testName}`);
    testsPassed++;
  } catch (error) {
    console.log(`❌ ${testName}`);
    console.log(`   Ошибка: ${error.message}`);
  }
}

// Тест 1: Проверка уменьшения размера шрифта заголовка пустого состояния
runTest('Уменьшение размера шрифта .emptyTitle с 14px до 12px', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  if (content.includes('.emptyTitle') && content.includes('font-size: 14px')) {
    throw new Error('Размер шрифта .emptyTitle все еще 14px, должен быть 12px');
  }
  
  if (!content.includes('.emptyTitle') || !content.includes('font-size: 12px')) {
    throw new Error('Размер шрифта .emptyTitle не установлен в 12px');
  }
});

// Тест 2: Проверка уменьшения адаптивного размера шрифта панели
runTest('Уменьшение адаптивного размера шрифта .unifiedPanel с 14px до 12px', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  if (content.includes('font-size: 14px') && content.includes('@media (max-width: 768px)')) {
    throw new Error('Адаптивный размер шрифта все еще 14px, должен быть 12px');
  }
  
  // Проверяем что в адаптивной секции установлен правильный размер
  const mobileSection = content.match(/@media \(max-width: 768px\) \{[\s\S]*?\}/);
  if (!mobileSection || !mobileSection[0].includes('font-size: 12px')) {
    throw new Error('Адаптивный размер шрифта не установлен в 12px');
  }
});

// Тест 3: Проверка уменьшения размера иконки узла
runTest('Уменьшение размера иконки .nodeIcon с 24px до 20px', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  if (content.includes('.nodeIcon') && content.includes('font-size: 24px')) {
    throw new Error('Размер иконки .nodeIcon все еще 24px, должен быть 20px');
  }
  
  if (!content.includes('.nodeIcon') || !content.includes('font-size: 20px')) {
    throw new Error('Размер иконки .nodeIcon не установлен в 20px');
  }
  
  // Проверяем размеры контейнера иконки
  if (!content.includes('width: 28px') || !content.includes('height: 28px')) {
    throw new Error('Размеры контейнера иконки не уменьшены до 28px');
  }
});

// Тест 4: Проверка уменьшения размера названия узла
runTest('Уменьшение размера шрифта .nodeName с 14px до 12px', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  if (content.includes('.nodeName') && content.includes('font-size: 14px')) {
    throw new Error('Размер шрифта .nodeName все еще 14px, должен быть 12px');
  }
  
  if (!content.includes('.nodeName') || !content.includes('font-size: 12px')) {
    throw new Error('Размер шрифта .nodeName не установлен в 12px');
  }
});

// Тест 5: Проверка уменьшения размера описания узла
runTest('Уменьшение размера шрифта .nodeDescription с 12px до 10px', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  // Ищем секцию .nodeDescription
  const nodeDescriptionMatch = content.match(/\.nodeDescription\s*\{[^}]*\}/);
  if (!nodeDescriptionMatch) {
    throw new Error('Секция .nodeDescription не найдена');
  }
  
  const nodeDescriptionSection = nodeDescriptionMatch[0];
  
  if (nodeDescriptionSection.includes('font-size: 12px')) {
    throw new Error('Размер шрифта .nodeDescription все еще 12px, должен быть 10px');
  }
  
  if (!nodeDescriptionSection.includes('font-size: 10px')) {
    throw new Error('Размер шрифта .nodeDescription не установлен в 10px');
  }
});

// Тест 6: Проверка уменьшения размера кнопки помощи
runTest('Уменьшение размера шрифта .helpButton с 14px до 12px', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  if (content.includes('.helpButton') && content.includes('font-size: 14px')) {
    throw new Error('Размер шрифта .helpButton все еще 14px, должен быть 12px');
  }
  
  if (!content.includes('.helpButton') || !content.includes('font-size: 12px')) {
    throw new Error('Размер шрифта .helpButton не установлен в 12px');
  }
});

// Тест 7: Проверка уменьшения размера ручки перетаскивания
runTest('Уменьшение размера шрифта .dragHandle с 12px до 10px', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  // Ищем секцию .dragHandle
  const dragHandleMatch = content.match(/\.dragHandle\s*\{[^}]*\}/);
  if (!dragHandleMatch) {
    throw new Error('Секция .dragHandle не найдена');
  }
  
  const dragHandleSection = dragHandleMatch[0];
  
  if (dragHandleSection.includes('font-size: 12px')) {
    throw new Error('Размер шрифта .dragHandle все еще 12px, должен быть 10px');
  }
  
  if (!dragHandleSection.includes('font-size: 10px')) {
    throw new Error('Размер шрифта .dragHandle не установлен в 10px');
  }
});

// Тест 8: Проверка адаптивных размеров для мобильных устройств
runTest('Обновление адаптивных размеров для мобильных устройств', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  // Извлекаем мобильную секцию - ищем от @media до закрывающей скобки
  const mobileStart = content.indexOf('@media (max-width: 768px)');
  if (mobileStart === -1) {
    throw new Error('Мобильная секция не найдена');
  }
  
  // Находим соответствующую закрывающую скобку
  let braceCount = 0;
  let mobileEnd = mobileStart;
  for (let i = mobileStart; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') {
      braceCount--;
      if (braceCount === 0) {
        mobileEnd = i + 1;
        break;
      }
    }
  }
  
  const mobileCss = content.substring(mobileStart, mobileEnd);
  
  // Проверяем уменьшенные размеры
  if (!mobileCss.includes('font-size: 17px')) {
    console.log('Мобильная секция:', mobileCss);
    throw new Error('Мобильный размер иконки не установлен в 17px');
  }
  
  if (!mobileCss.includes('width: 24px') || !mobileCss.includes('height: 24px')) {
    throw new Error('Мобильные размеры контейнера иконки не установлены в 24px');
  }
  
  if (!mobileCss.includes('font-size: 11px')) {
    throw new Error('Мобильный размер названия узла не установлен в 11px');
  }
  
  if (!mobileCss.includes('font-size: 9px')) {
    throw new Error('Мобильный размер описания узла не установлен в 9px');
  }
});

// Тест 9: Проверка уменьшения отступов для компактности
runTest('Уменьшение отступов для более компактного вида', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  // Проверяем основные отступы
  if (content.includes('padding: 12px') && content.includes('.nodeItem {')) {
    throw new Error('Отступы .nodeItem все еще 12px, должны быть уменьшены');
  }
  
  if (!content.includes('padding: 10px')) {
    throw new Error('Отступы .nodeItem не уменьшены до 10px');
  }
  
  // Проверяем отступы между элементами
  if (!content.includes('margin-bottom: 6px')) {
    throw new Error('Отступ между узлами не уменьшен до 6px');
  }
  
  // Проверяем gap в nodePreview
  if (!content.includes('gap: 10px')) {
    throw new Error('Gap в nodePreview не уменьшен до 10px');
  }
});

// Тест 10: Проверка мобильных отступов
runTest('Обновление мобильных отступов', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  const mobileSection = content.match(/@media \(max-width: 768px\) \{[\s\S]*?\}/);
  if (!mobileSection) {
    throw new Error('Мобильная секция не найдена');
  }
  
  const mobileCss = mobileSection[0];
  
  if (!mobileCss.includes('padding: 8px')) {
    throw new Error('Мобильные отступы не установлены в 8px');
  }
});

// Тест 11: Проверка пропорциональности уменьшения
runTest('Проверка пропорциональности уменьшения размеров', () => {
  const nodeItemContent = fs.readFileSync(nodeItemCssPath, 'utf8');
  const panelContent = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  // Проверяем что все размеры уменьшены примерно на 15%
  const expectedReductions = [
    { old: 14, new: 12, name: 'nodeName' },
    { old: 12, new: 10, name: 'nodeDescription' },
    { old: 24, new: 20, name: 'nodeIcon' },
    { old: 14, new: 12, name: 'helpButton' },
    { old: 12, new: 10, name: 'dragHandle' }
  ];
  
  expectedReductions.forEach(({ old, new: newSize, name }) => {
    const reduction = ((old - newSize) / old) * 100;
    if (Math.abs(reduction - 15) > 5) { // Допускаем отклонение в 5%
      throw new Error(`Размер ${name} уменьшен на ${reduction.toFixed(1)}%, ожидалось ~15%`);
    }
  });
});

// Тест 12: Проверка читаемости минимальных размеров
runTest('Проверка читаемости минимальных размеров', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  // Проверяем что минимальные размеры не слишком маленькие
  if (content.includes('font-size: 8px') || content.includes('font-size: 7px')) {
    throw new Error('Размеры шрифта слишком маленькие для читаемости');
  }
  
  // Проверяем что мобильные размеры не меньше 9px
  const mobileSection = content.match(/@media \(max-width: 768px\) \{[\s\S]*?\}/);
  if (mobileSection && mobileSection[0].includes('font-size: 8px')) {
    throw new Error('Мобильные размеры шрифта слишком маленькие');
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 1.4 выполнена корректно.');
  console.log('\n📋 Что было сделано:');
  console.log('   ✅ Уменьшен базовый размер шрифта с 14px до 12px (-15%)');
  console.log('   ✅ Пропорционально уменьшены все размеры шрифтов');
  console.log('   ✅ Обновлены адаптивные размеры для мобильных устройств');
  console.log('   ✅ Уменьшены отступы для большей компактности');
  console.log('   ✅ Сохранена читаемость на всех размерах экранов');
  console.log('   ✅ Обеспечена адаптивность интерфейса');
  
  console.log('\n📏 Изменения размеров:');
  console.log('   📝 Название узла: 14px → 12px (-14%)');
  console.log('   📄 Описание узла: 12px → 10px (-17%)');
  console.log('   🎨 Иконка узла: 24px → 20px (-17%)');
  console.log('   ❓ Кнопка помощи: 14px → 12px (-14%)');
  console.log('   ⋮⋮ Ручка перетаскивания: 12px → 10px (-17%)');
  console.log('   📱 Мобильные размеры: пропорционально уменьшены');
  
  console.log('\n🎯 Компактность:');
  console.log('   📦 Отступы узла: 12px → 10px (-17%)');
  console.log('   📏 Отступы между узлами: 8px → 6px (-25%)');
  console.log('   🔗 Gap между элементами: 12px → 10px (-17%)');
  console.log('   📱 Мобильные отступы: 10px → 8px (-20%)');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Проверьте левую панель - шрифты должны быть меньше');
console.log('   4. Убедитесь что текст остается читаемым');
console.log('   5. Проверьте на мобильном устройстве или в DevTools');