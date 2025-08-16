/**
 * Тест для задачи 1.3: Удаление подсказок и инструкций
 * 
 * Проверяет:
 * - Удаление подсказки "💡 Перетащите узел на канвас"
 * - Удаление стилей .hint из CSS
 * - Упрощение пустого состояния
 * - Удаление неиспользуемых стилей кнопок
 * - Общее упрощение интерфейса
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 1.3: Удаление подсказок и инструкций');
console.log('=' .repeat(80));

// Пути к файлам
const unifiedNodePanelPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx');
const unifiedNodePanelCssPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css');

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

// Тест 1: Проверка удаления подсказки из JSX
runTest('Удаление подсказки "💡 Перетащите узел на канвас" из JSX', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (content.includes('💡 Перетащите узел на канвас')) {
    throw new Error('Подсказка "💡 Перетащите узел на канвас" все еще присутствует');
  }
  
  if (content.includes('<div className={styles.hint}>')) {
    throw new Error('Элемент с классом hint все еще присутствует в JSX');
  }
  
  if (content.includes('Упрощенная подсказка')) {
    throw new Error('Комментарий "Упрощенная подсказка" все еще присутствует');
  }
});

// Тест 2: Проверка удаления стилей подсказки из CSS
runTest('Удаление стилей .hint из CSS', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  if (content.includes('.hint {')) {
    throw new Error('Стиль .hint все еще присутствует в CSS');
  }
  
  if (content.includes('.hint p {')) {
    throw new Error('Стиль .hint p все еще присутствует в CSS');
  }
  
  if (content.includes('padding: 12px 16px;') && content.includes('background: #f8fafc;')) {
    throw new Error('Стили подсказки все еще присутствуют в CSS');
  }
});

// Тест 3: Проверка удаления неиспользуемых стилей кнопок
runTest('Удаление неиспользуемых стилей .clearSearchButton', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  if (content.includes('.clearSearchButton {')) {
    throw new Error('Стиль .clearSearchButton все еще присутствует в CSS');
  }
  
  if (content.includes('.clearSearchButton:hover')) {
    throw new Error('Стиль .clearSearchButton:hover все еще присутствует в CSS');
  }
});

// Тест 4: Проверка упрощения пустого состояния
runTest('Упрощение пустого состояния в JSX', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (content.includes('Узлы не загружены')) {
    throw new Error('Описание "Узлы не загружены" все еще присутствует');
  }
  
  if (content.includes('emptyDescription')) {
    throw new Error('Элемент emptyDescription все еще используется в JSX');
  }
  
  // Проверяем что остался только заголовок
  if (!content.includes('<p className={styles.emptyTitle}>Нет узлов</p>')) {
    throw new Error('Упрощенный заголовок пустого состояния не найден');
  }
});

// Тест 5: Проверка упрощения стилей пустого состояния
runTest('Упрощение стилей пустого состояния в CSS', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  if (content.includes('.emptyDescription')) {
    throw new Error('Стиль .emptyDescription все еще присутствует в CSS');
  }
  
  // Проверяем что размеры уменьшены
  if (content.includes('padding: 32px 16px')) {
    throw new Error('Старые отступы пустого состояния все еще присутствуют');
  }
  
  if (content.includes('font-size: 48px')) {
    throw new Error('Старый размер иконки все еще присутствует');
  }
  
  // Проверяем новые упрощенные стили
  if (!content.includes('padding: 24px 16px')) {
    throw new Error('Новые упрощенные отступы не найдены');
  }
  
  if (!content.includes('font-size: 32px')) {
    throw new Error('Новый размер иконки не найден');
  }
});

// Тест 6: Проверка обновления комментариев
runTest('Обновление комментариев о упрощении', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (!content.includes('Удалены обработчики поиска, сворачивания и подсказки для упрощения')) {
    throw new Error('Комментарий о удалении подсказки не найден');
  }
});

// Тест 7: Проверка удаления ссылок на hint в темной теме
runTest('Удаление ссылок на .hint в темной теме CSS', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  // Проверяем что в темной теме нет ссылок на hint
  const darkThemeSection = content.match(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\}/);
  if (darkThemeSection && darkThemeSection[0].includes('.hint')) {
    throw new Error('Ссылка на .hint все еще присутствует в темной теме');
  }
});

// Тест 8: Проверка общего упрощения интерфейса
runTest('Общее упрощение интерфейса - отсутствие инструкций', () => {
  const tsxContent = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  const cssContent = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  // Список фраз-инструкций, которых не должно быть
  const instructionPhrases = [
    'Перетащите',
    'Нажмите',
    'Выберите',
    'Используйте',
    'Для начала',
    'Инструкция',
    'Справка',
    'Помощь по использованию'
  ];
  
  instructionPhrases.forEach(phrase => {
    if (tsxContent.includes(phrase) || cssContent.includes(phrase)) {
      throw new Error(`Инструкция "${phrase}" все еще присутствует в файлах`);
    }
  });
});

// Тест 9: Проверка сохранения функциональности
runTest('Сохранение основной функциональности', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  // Проверяем что основные элементы остались
  if (!content.includes('unifiedNodesSection')) {
    throw new Error('Основная секция узлов была удалена');
  }
  
  if (!content.includes('NodeItem')) {
    throw new Error('Компонент NodeItem был удален');
  }
  
  if (!content.includes('handleNodeDragStart')) {
    throw new Error('Обработчик перетаскивания был удален');
  }
  
  if (!content.includes('handleNodeAdd')) {
    throw new Error('Обработчик добавления узла был удален');
  }
});

// Тест 10: Проверка чистоты кода
runTest('Проверка чистоты кода - отсутствие мертвого кода', () => {
  const cssContent = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  // Проверяем что добавлены комментарии о удалении
  if (!cssContent.includes('Подсказки удалены для упрощения интерфейса')) {
    throw new Error('Комментарий о удалении подсказок не найден');
  }
  
  if (!cssContent.includes('Неиспользуемые стили кнопок удалены')) {
    throw new Error('Комментарий о удалении неиспользуемых стилей не найден');
  }
  
  if (!cssContent.includes('Упрощенное пустое состояние')) {
    throw new Error('Комментарий о упрощении пустого состояния не найден');
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 1.3 выполнена корректно.');
  console.log('\n📋 Что было сделано:');
  console.log('   ✅ Удалена подсказка "💡 Перетащите узел на канвас"');
  console.log('   ✅ Удалены стили .hint из CSS файла');
  console.log('   ✅ Удалены неиспользуемые стили .clearSearchButton');
  console.log('   ✅ Упрощено пустое состояние (убрано описание)');
  console.log('   ✅ Уменьшены размеры элементов пустого состояния');
  console.log('   ✅ Обновлены комментарии в коде');
  console.log('   ✅ Очищена темная тема от ссылок на удаленные элементы');
  console.log('   ✅ Сохранена основная функциональность');
  
  console.log('\n🎨 Изменения в интерфейсе:');
  console.log('   📦 Пустое состояние: только иконка и заголовок');
  console.log('   🚫 Подсказки: полностью удалены');
  console.log('   📏 Размеры: уменьшены для компактности');
  console.log('   🧹 Код: очищен от неиспользуемых стилей');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Проверьте левую панель - не должно быть подсказок');
console.log('   4. Убедитесь что интерфейс стал более чистым');
console.log('   5. Проверьте пустое состояние (если нет узлов)');