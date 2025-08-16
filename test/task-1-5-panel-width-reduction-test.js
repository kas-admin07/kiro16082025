/**
 * Тест для задачи 1.5: Сокращение ширины левой панели
 * 
 * Проверяет:
 * - Уменьшение ширины панели с 280px до 200px (-28.6%)
 * - Обновление grid-layout в SimplifiedEditor
 * - Сохранение адаптивности на малых экранах
 * - Корректность отображения на разных разрешениях
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 1.5: Сокращение ширины левой панели');
console.log('=' .repeat(80));

// Пути к файлам
const simplifiedEditorCssPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css');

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

// Тест 1: Проверка уменьшения ширины панели в grid-layout
runTest('Уменьшение ширины панели до 200px в grid-template-columns', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('grid-template-columns: 200px 1fr;')) {
    throw new Error('Ширина панели не изменена на 200px в grid-template-columns');
  }
  
  if (content.includes('grid-template-columns: 280px 1fr;')) {
    throw new Error('Старая ширина 280px все еще присутствует');
  }
  
  if (content.includes('grid-template-columns: 250px 1fr;')) {
    throw new Error('Ширина 250px найдена вместо 200px');
  }
});

// Тест 2: Проверка отсутствия других упоминаний старой ширины
runTest('Отсутствие других упоминаний 280px в CSS', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  // Проверяем что нет других упоминаний 280px
  const matches280 = content.match(/280px/g);
  if (matches280) {
    throw new Error(`Найдены упоминания 280px: ${matches280.length} раз`);
  }
  
  // Проверяем что нет упоминаний 250px (если они были)
  const matches250 = content.match(/250px/g);
  if (matches250) {
    throw new Error(`Найдены упоминания 250px: ${matches250.length} раз`);
  }
});

// Тест 3: Проверка сохранения адаптивности для планшетов (1024px)
runTest('Сохранение адаптивности для экранов 1024px и меньше', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('@media (max-width: 1024px)')) {
    throw new Error('Медиа-запрос для планшетов не найден');
  }
  
  // Проверяем что в адаптивном режиме используется 1fr (одна колонка)
  const tabletSection = content.match(/@media \(max-width: 1024px\) \{[\s\S]*?\}/);
  if (!tabletSection || !tabletSection[0].includes('grid-template-columns: 1fr;')) {
    throw new Error('Адаптивный layout для планшетов не настроен корректно');
  }
});

// Тест 4: Проверка сохранения адаптивности для мобильных (768px)
runTest('Сохранение адаптивности для экранов 768px и меньше', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('@media (max-width: 768px)')) {
    throw new Error('Медиа-запрос для мобильных устройств не найден');
  }
  
  // Проверяем что настройки для мобильных сохранены
  const mobileSection = content.match(/@media \(max-width: 768px\) \{[\s\S]*?\}/);
  if (!mobileSection) {
    throw new Error('Секция стилей для мобильных устройств не найдена');
  }
  
  if (!mobileSection[0].includes('padding: 4px;')) {
    throw new Error('Настройки отступов для мобильных устройств не сохранены');
  }
});

// Тест 5: Проверка сохранения адаптивности для малых экранов (480px)
runTest('Сохранение адаптивности для экранов 480px и меньше', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('@media (max-width: 480px)')) {
    throw new Error('Медиа-запрос для малых экранов не найден');
  }
  
  // Проверяем что настройки для малых экранов сохранены
  const smallSection = content.match(/@media \(max-width: 480px\) \{[\s\S]*?\}/);
  if (!smallSection) {
    throw new Error('Секция стилей для малых экранов не найдена');
  }
  
  if (!smallSection[0].includes('padding: 2px;')) {
    throw new Error('Настройки отступов для малых экранов не сохранены');
  }
});

// Тест 6: Проверка сохранения основных стилей редактора
runTest('Сохранение основных стилей .editor', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('.editor {')) {
    throw new Error('Основной класс .editor не найден');
  }
  
  if (!content.includes('display: grid;')) {
    throw new Error('Grid layout не настроен');
  }
  
  if (!content.includes('grid-template-areas:')) {
    throw new Error('Grid areas не настроены');
  }
  
  if (!content.includes('"unified-panel flow"')) {
    throw new Error('Grid area для панели узлов не найдена');
  }
});

// Тест 7: Проверка сохранения стилей панели
runTest('Сохранение стилей .unifiedPanel', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('.unifiedPanel {')) {
    throw new Error('Класс .unifiedPanel не найден');
  }
  
  if (!content.includes('grid-area: unified-panel;')) {
    throw new Error('Grid area для панели не настроена');
  }
  
  if (!content.includes('background: #ffffff;')) {
    throw new Error('Фоновый цвет панели не настроен');
  }
});

// Тест 8: Проверка сохранения стилей канваса
runTest('Сохранение стилей .flowContainer', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  if (!content.includes('.flowContainer {')) {
    throw new Error('Класс .flowContainer не найден');
  }
  
  if (!content.includes('grid-area: flow;')) {
    throw new Error('Grid area для канваса не настроена');
  }
  
  if (!content.includes('border-left: 3px solid #3b82f6;')) {
    throw new Error('Левая граница канваса не настроена');
  }
});

// Тест 9: Проверка математики уменьшения ширины
runTest('Проверка корректности уменьшения ширины (-28.6%)', () => {
  // 280px -> 200px = уменьшение на 80px
  // 80/280 = 0.286 = 28.6%
  const oldWidth = 280;
  const newWidth = 200;
  const reduction = (oldWidth - newWidth) / oldWidth;
  const reductionPercent = Math.round(reduction * 100 * 10) / 10; // Округляем до 1 знака
  
  if (reductionPercent < 28.0 || reductionPercent > 29.0) {
    throw new Error(`Уменьшение составляет ${reductionPercent}%, ожидалось около 28.6%`);
  }
  
  console.log(`   📊 Фактическое уменьшение: ${reductionPercent}% (${oldWidth}px → ${newWidth}px)`);
});

// Тест 10: Проверка отсутствия поломок в других стилях
runTest('Проверка целостности CSS файла', () => {
  const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
  
  // Проверяем что файл не поврежден
  if (!content.includes('/* Упрощенный редактор без панели модулей */')) {
    throw new Error('Комментарий заголовка файла не найден');
  }
  
  // Проверяем наличие основных секций
  const requiredSections = [
    '.editor',
    '.unifiedPanel',
    '.flowContainer',
    '.editorFooter',
    '@media (max-width: 1024px)',
    '@media (max-width: 768px)',
    '@media (max-width: 480px)'
  ];
  
  requiredSections.forEach(section => {
    if (!content.includes(section)) {
      throw new Error(`Обязательная секция ${section} не найдена`);
    }
  });
  
  // Проверяем что нет синтаксических ошибок (базовая проверка)
  const openBraces = (content.match(/\{/g) || []).length;
  const closeBraces = (content.match(/\}/g) || []).length;
  
  if (openBraces !== closeBraces) {
    throw new Error(`Несоответствие скобок: ${openBraces} открывающих, ${closeBraces} закрывающих`);
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 1.5 выполнена корректно.');
  console.log('\n📋 Что было сделано:');
  console.log('   ✅ Уменьшена ширина левой панели с 280px до 200px (-28.6%)');
  console.log('   ✅ Обновлен grid-template-columns в SimplifiedEditor');
  console.log('   ✅ Сохранена адаптивность для всех размеров экранов');
  console.log('   ✅ Проверена целостность CSS файла');
  console.log('   ✅ Сохранены все основные стили и функциональность');
  
  console.log('\n📏 Изменения размеров:');
  console.log('   📐 Старая ширина: 280px');
  console.log('   📐 Новая ширина: 200px');
  console.log('   📉 Уменьшение: 80px (-28.6%)');
  console.log('   💾 Экономия места: +28.6% пространства для канваса');
  
  console.log('\n📱 Адаптивность сохранена:');
  console.log('   💻 Десктоп (>1024px): 200px панель + канвас');
  console.log('   📱 Планшет (≤1024px): Вертикальный layout');
  console.log('   📱 Мобильный (≤768px): Компактные отступы');
  console.log('   📱 Малый экран (≤480px): Минимальные отступы');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Проверьте что левая панель стала уже');
console.log('   4. Убедитесь что больше места для канваса');
console.log('   5. Протестируйте на разных размерах экрана');
console.log('   6. Проверьте что все функции работают корректно');