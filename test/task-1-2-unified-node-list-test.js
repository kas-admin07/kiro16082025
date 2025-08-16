/**
 * Тест для задачи 1.2: Удаление категорий узлов и создание единого списка
 * 
 * Проверяет:
 * - Удаление секции категорий из UnifiedNodePanel
 * - Создание единого скроллируемого списка всех узлов
 * - Наличие цветовых маркеров для разных типов узлов
 * - Корректное отображение всех узлов без фильтрации по категориям
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 1.2: Удаление категорий узлов и создание единого списка');
console.log('=' .repeat(80));

// Пути к файлам
const unifiedNodePanelPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx');
const unifiedNodePanelCssPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css');
const nodeItemPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/NodeItem.tsx');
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

// Тест 1: Проверка удаления категорий из TypeScript файла
runTest('Удаление SIMPLIFIED_CATEGORIES из UnifiedNodePanel.tsx', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (content.includes('SIMPLIFIED_CATEGORIES')) {
    throw new Error('SIMPLIFIED_CATEGORIES все еще присутствует в файле');
  }
  
  if (content.includes('selectedCategory')) {
    throw new Error('selectedCategory все еще используется в файле');
  }
  
  if (content.includes('setSelectedCategory')) {
    throw new Error('setSelectedCategory все еще используется в файле');
  }
});

// Тест 2: Проверка наличия цветовых маркеров
runTest('Наличие NODE_TYPE_COLORS в UnifiedNodePanel.tsx', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (!content.includes('NODE_TYPE_COLORS')) {
    throw new Error('NODE_TYPE_COLORS не найден в файле');
  }
  
  if (!content.includes('triggers: \'#10b981\'')) {
    throw new Error('Цвет для триггеров не найден');
  }
  
  if (!content.includes('actions: \'#3b82f6\'')) {
    throw new Error('Цвет для действий не найден');
  }
  
  if (!content.includes('conditions: \'#f59e0b\'')) {
    throw new Error('Цвет для условий не найден');
  }
  
  if (!content.includes('data: \'#8b5cf6\'')) {
    throw new Error('Цвет для данных не найден');
  }
});

// Тест 3: Проверка создания единого списка узлов
runTest('Создание allNodes вместо filteredNodes', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (!content.includes('const allNodes = useMemo')) {
    throw new Error('allNodes не найден в файле');
  }
  
  if (content.includes('filteredNodes')) {
    throw new Error('filteredNodes все еще используется в файле');
  }
  
  if (!content.includes('allCategories.forEach(category => {')) {
    throw new Error('Логика объединения всех категорий не найдена');
  }
});

// Тест 4: Проверка удаления секции категорий из JSX
runTest('Удаление categoriesSection из JSX', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (content.includes('categoriesSection')) {
    throw new Error('categoriesSection все еще присутствует в JSX');
  }
  
  if (content.includes('categoryButton')) {
    throw new Error('categoryButton все еще присутствует в JSX');
  }
  
  if (!content.includes('unifiedNodesSection')) {
    throw new Error('unifiedNodesSection не найден в JSX');
  }
});

// Тест 5: Проверка удаления стилей категорий из CSS
runTest('Удаление стилей категорий из CSS', () => {
  const content = fs.readFileSync(unifiedNodePanelCssPath, 'utf8');
  
  if (content.includes('.categoriesSection')) {
    throw new Error('.categoriesSection все еще присутствует в CSS');
  }
  
  if (content.includes('.categoryButton')) {
    throw new Error('.categoryButton все еще присутствует в CSS');
  }
  
  if (content.includes('.categories {')) {
    throw new Error('.categories все еще присутствует в CSS');
  }
  
  if (!content.includes('.unifiedNodesSection')) {
    throw new Error('.unifiedNodesSection не найден в CSS');
  }
});

// Тест 6: Проверка цветовых маркеров в NodeItem
runTest('Добавление цветовых маркеров в NodeItem.tsx', () => {
  const content = fs.readFileSync(nodeItemPath, 'utf8');
  
  if (!content.includes('data-category={node.category}')) {
    throw new Error('data-category не найден в NodeItem');
  }
  
  if (!content.includes('--node-color')) {
    throw new Error('CSS переменная --node-color не найдена');
  }
  
  if (!content.includes('colorMarker')) {
    throw new Error('colorMarker не найден в JSX');
  }
});

// Тест 7: Проверка стилей цветовых маркеров в NodeItem CSS
runTest('Стили цветовых маркеров в NodeItem.module.css', () => {
  const content = fs.readFileSync(nodeItemCssPath, 'utf8');
  
  if (!content.includes('.colorMarker')) {
    throw new Error('.colorMarker не найден в CSS');
  }
  
  if (!content.includes('border-left: 3px solid var(--node-color')) {
    throw new Error('Левая граница с цветовым маркером не найдена');
  }
  
  if (!content.includes('var(--node-color, #6366f1)')) {
    throw new Error('CSS переменная --node-color не используется');
  }
});

// Тест 8: Проверка fallback узлов
runTest('Наличие всех fallback узлов в едином списке', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  // Проверяем наличие узлов из всех категорий
  const expectedNodes = [
    'start',
    'trigger-command', 
    'webhook',
    'action-send-message',
    'send_photo',
    'interactive-menu',
    'http_request',
    'condition-text-contains',
    'user_condition',
    'switch_condition',
    'data-variable-set',
    'load_data',
    'inline_keyboard'
  ];
  
  expectedNodes.forEach(nodeType => {
    if (!content.includes(`type: '${nodeType}'`)) {
      throw new Error(`Узел ${nodeType} не найден в fallback списке`);
    }
  });
});

// Тест 9: Проверка использования цветов из NODE_TYPE_COLORS
runTest('Использование NODE_TYPE_COLORS в fallback узлах', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (!content.includes('NODE_TYPE_COLORS.triggers')) {
    throw new Error('NODE_TYPE_COLORS.triggers не используется');
  }
  
  if (!content.includes('NODE_TYPE_COLORS.actions')) {
    throw new Error('NODE_TYPE_COLORS.actions не используется');
  }
  
  if (!content.includes('NODE_TYPE_COLORS.conditions')) {
    throw new Error('NODE_TYPE_COLORS.conditions не используется');
  }
  
  if (!content.includes('NODE_TYPE_COLORS.data')) {
    throw new Error('NODE_TYPE_COLORS.data не используется');
  }
});

// Тест 10: Проверка обновления обработчиков событий
runTest('Обновление обработчиков событий для работы с allNodes', () => {
  const content = fs.readFileSync(unifiedNodePanelPath, 'utf8');
  
  if (!content.includes('allNodes.find(n => n.type === nodeType)')) {
    throw new Error('Поиск узла в allNodes не найден в обработчиках');
  }
  
  // Проверяем что selectedCategory больше не используется в обработчиках
  const dragStartMatch = content.match(/handleNodeDragStart[\s\S]*?\}, \[(.*?)\]/);
  if (dragStartMatch && dragStartMatch[1].includes('selectedCategory')) {
    throw new Error('selectedCategory все еще используется в handleNodeDragStart');
  }
});

// Результаты тестирования
console.log('\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 1.2 выполнена корректно.');
  console.log('\n📋 Что было сделано:');
  console.log('   ✅ Удалены все категории узлов из UnifiedNodePanel');
  console.log('   ✅ Создан единый скроллируемый список всех узлов');
  console.log('   ✅ Добавлены цветовые маркеры для разных типов узлов');
  console.log('   ✅ Обновлены стили CSS для поддержки единого списка');
  console.log('   ✅ Обновлены обработчики событий для работы без категорий');
  console.log('   ✅ Добавлены цветовые маркеры в NodeItem компонент');
  
  console.log('\n🎨 Цветовая схема:');
  console.log('   🟢 Триггеры: #10b981 (зеленый)');
  console.log('   🔵 Действия: #3b82f6 (синий)');
  console.log('   🟠 Условия: #f59e0b (оранжевый)');
  console.log('   🟣 Данные: #8b5cf6 (фиолетовый)');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Проверьте левую панель - должен быть единый список узлов');
console.log('   4. Убедитесь что узлы имеют цветовые маркеры слева');
console.log('   5. Проверьте что все узлы отображаются без категорий');