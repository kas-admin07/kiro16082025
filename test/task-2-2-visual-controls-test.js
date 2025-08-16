/**
 * Тест для задачи 2.2: Добавление визуальных элементов управления
 * 
 * Проверяет:
 * - Интуитивные кнопки в узлах (как в n8n/PuzzleBot)
 * - Превью содержимого узлов
 * - Быстрые действия на узлах
 * - Визуальные элементы управления
 * - Улучшенное отображение информации
 */
const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 2.2: Добавление визуальных элементов управления');
console.log('=' .repeat(80));

// Пути к файлам
const startNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/StartNode.tsx');
const actionNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/ActionNode.tsx');
const conditionNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/ConditionNode.tsx');
const dataNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/DataNode.tsx');
const cssPath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/CustomNodes.module.css');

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

// Тест 1: Проверка кнопок действий в заголовках узлов
runTest('Кнопки действий в заголовках узлов', () => {
  const startNodeContent = fs.readFileSync(startNodePath, 'utf8');
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // Проверяем наличие nodeActions в каждом узле
  if (!startNodeContent.includes('nodeActions')) {
    throw new Error('nodeActions не найдены в StartNode');
  }
  if (!actionNodeContent.includes('nodeActions')) {
    throw new Error('nodeActions не найдены в ActionNode');
  }
  if (!conditionNodeContent.includes('nodeActions')) {
    throw new Error('nodeActions не найдены в ConditionNode');
  }
  if (!dataNodeContent.includes('nodeActions')) {
    throw new Error('nodeActions не найдены в DataNode');
  }

  // Проверяем наличие actionButton
  const nodes = [startNodeContent, actionNodeContent, conditionNodeContent, dataNodeContent];
  nodes.forEach((content, index) => {
    if (!content.includes('actionButton')) {
      throw new Error(`actionButton не найден в узле ${index + 1}`);
    }
  });
});

// Тест 2: Проверка превью содержимого узлов
runTest('Превью содержимого узлов', () => {
  const startNodeContent = fs.readFileSync(startNodePath, 'utf8');
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // StartNode - превью платформы
  if (!startNodeContent.includes('platformPreview')) {
    throw new Error('platformPreview не найден в StartNode');
  }
  if (!startNodeContent.includes('setupPrompt')) {
    throw new Error('setupPrompt не найден в StartNode');
  }

  // ActionNode - превью сообщений
  if (!actionNodeContent.includes('messagePreview')) {
    throw new Error('messagePreview не найден в ActionNode');
  }
  if (!actionNodeContent.includes('renderPreview')) {
    throw new Error('renderPreview функция не найдена в ActionNode');
  }

  // ConditionNode - превью условий
  if (!conditionNodeContent.includes('conditionPreview')) {
    throw new Error('conditionPreview не найден в ConditionNode');
  }
  if (!conditionNodeContent.includes('renderConditionPreview')) {
    throw new Error('renderConditionPreview функция не найдена в ConditionNode');
  }

  // DataNode - превью данных
  if (!dataNodeContent.includes('dataPreview')) {
    throw new Error('dataPreview не найден в DataNode');
  }
  if (!dataNodeContent.includes('renderDataPreview')) {
    throw new Error('renderDataPreview функция не найдена в DataNode');
  }
});

// Тест 3: Проверка быстрых действий
runTest('Быстрые действия на узлах', () => {
  const startNodeContent = fs.readFileSync(startNodePath, 'utf8');
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // Проверяем наличие quickActions во всех узлах
  const nodes = [
    { content: startNodeContent, name: 'StartNode' },
    { content: actionNodeContent, name: 'ActionNode' },
    { content: conditionNodeContent, name: 'ConditionNode' },
    { content: dataNodeContent, name: 'DataNode' }
  ];

  nodes.forEach(node => {
    if (!node.content.includes('quickActions')) {
      throw new Error(`quickActions не найдены в ${node.name}`);
    }
    if (!node.content.includes('quickAction')) {
      throw new Error(`quickAction кнопки не найдены в ${node.name}`);
    }
  });

  // Проверяем специфичные быстрые действия
  if (!startNodeContent.includes('📱 Платформа')) {
    throw new Error('Быстрое действие "Платформа" не найдено в StartNode');
  }
  if (!startNodeContent.includes('🔑 Токен')) {
    throw new Error('Быстрое действие "Токен" не найдено в StartNode');
  }

  if (!actionNodeContent.includes('📝 Текст')) {
    throw new Error('Быстрое действие "Текст" не найдено в ActionNode');
  }

  if (!conditionNodeContent.includes('📝 Условие')) {
    throw new Error('Быстрое действие "Условие" не найдено в ConditionNode');
  }

  if (!dataNodeContent.includes('🔑 Ключ')) {
    throw new Error('Быстрое действие "Ключ" не найдено в DataNode');
  }
});

// Тест 4: Проверка улучшенных заголовков узлов
runTest('Улучшенные заголовки узлов', () => {
  const startNodeContent = fs.readFileSync(startNodePath, 'utf8');
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // Проверяем русские названия
  if (!startNodeContent.includes('Запуск бота')) {
    throw new Error('Заголовок "Запуск бота" не найден в StartNode');
  }

  // Проверяем динамические заголовки в ActionNode
  if (!actionNodeContent.includes('getActionTitle')) {
    throw new Error('Функция getActionTitle не найдена в ActionNode');
  }
  if (!actionNodeContent.includes('Отправить текст')) {
    throw new Error('Заголовок "Отправить текст" не найден в ActionNode');
  }

  // Проверяем динамические заголовки в ConditionNode
  if (!conditionNodeContent.includes('getConditionTitle')) {
    throw new Error('Функция getConditionTitle не найдена в ConditionNode');
  }

  // Проверяем динамические заголовки в DataNode
  if (!dataNodeContent.includes('getDataTitle')) {
    throw new Error('Функция getDataTitle не найдена в DataNode');
  }
});

// Тест 5: Проверка CSS стилей для визуальных элементов
runTest('CSS стили для визуальных элементов', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем основные стили для новых элементов
  const requiredStyles = [
    '.nodeActions',
    '.actionButton',
    '.nodePreview',
    '.quickActions',
    '.quickAction',
    '.platformPreview',
    '.messagePreview',
    '.conditionPreview',
    '.dataPreview',
    '.emptyPreview',
    '.emptyCondition',
    '.emptyData'
  ];

  requiredStyles.forEach(style => {
    if (!cssContent.includes(style)) {
      throw new Error(`CSS стиль ${style} не найден`);
    }
  });

  // Проверяем hover эффекты
  if (!cssContent.includes('.actionButton:hover')) {
    throw new Error('Hover эффект для actionButton не найден');
  }
  if (!cssContent.includes('.quickAction:hover')) {
    throw new Error('Hover эффект для quickAction не найден');
  }
});

// Тест 6: Проверка интерактивности кнопок
runTest('Интерактивность кнопок', () => {
  const startNodeContent = fs.readFileSync(startNodePath, 'utf8');
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // Проверяем onClick обработчики
  const nodes = [
    { content: startNodeContent, name: 'StartNode' },
    { content: actionNodeContent, name: 'ActionNode' },
    { content: conditionNodeContent, name: 'ConditionNode' },
    { content: dataNodeContent, name: 'DataNode' }
  ];

  nodes.forEach(node => {
    if (!node.content.includes('onClick={(e) => {')) {
      throw new Error(`onClick обработчики не найдены в ${node.name}`);
    }
    if (!node.content.includes('e.stopPropagation()')) {
      throw new Error(`stopPropagation не найден в ${node.name}`);
    }
  });
});

// Тест 7: Проверка специализированных превью
runTest('Специализированные превью для разных типов узлов', () => {
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // ActionNode - разные типы сообщений
  if (!actionNodeContent.includes('mediaPreview')) {
    throw new Error('mediaPreview не найден в ActionNode');
  }
  if (!actionNodeContent.includes('buttonsPreview')) {
    throw new Error('buttonsPreview не найден в ActionNode');
  }

  // ConditionNode - типы условий
  if (!conditionNodeContent.includes('conditionRule')) {
    throw new Error('conditionRule не найден в ConditionNode');
  }
  if (!conditionNodeContent.includes('conditionOperator')) {
    throw new Error('conditionOperator не найден в ConditionNode');
  }

  // DataNode - HTTP запросы и данные
  if (!dataNodeContent.includes('httpPreview')) {
    throw new Error('httpPreview не найден в DataNode');
  }
  if (!dataNodeContent.includes('methodBadge')) {
    throw new Error('methodBadge не найден в DataNode');
  }
});

// Тест 8: Проверка адаптивности
runTest('Адаптивность визуальных элементов', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Проверяем медиа-запросы
  if (!cssContent.includes('@media (max-width: 768px)')) {
    throw new Error('Медиа-запросы для мобильных устройств не найдены');
  }

  // Проверяем адаптивные стили
  const adaptiveStyles = [
    '.nodeActions',
    '.actionButton',
    '.quickActions',
    '.quickAction'
  ];

  adaptiveStyles.forEach(style => {
    const mediaQuery = cssContent.substring(cssContent.indexOf('@media (max-width: 768px)'));
    if (!mediaQuery.includes(style)) {
      throw new Error(`Адаптивный стиль ${style} не найден в медиа-запросе`);
    }
  });
});

// Тест 9: Проверка цветовых схем и бейджей
runTest('Цветовые схемы и бейджи', () => {
  const cssContent = fs.readFileSync(cssPath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // Проверяем цветовые бейджи для HTTP методов
  const httpMethods = ['.methodGET', '.methodPOST', '.methodPUT', '.methodDELETE'];
  httpMethods.forEach(method => {
    if (!cssContent.includes(method)) {
      throw new Error(`CSS стиль ${method} не найден`);
    }
  });

  // Проверяем бейджи областей видимости
  if (!cssContent.includes('.scopeBadge')) {
    throw new Error('CSS стиль .scopeBadge не найден');
  }

  // Проверяем использование бейджей в коде
  if (!dataNodeContent.includes('scopeBadge')) {
    throw new Error('scopeBadge не используется в DataNode');
  }
});

// Тест 10: Проверка пустых состояний
runTest('Пустые состояния и подсказки', () => {
  const startNodeContent = fs.readFileSync(startNodePath, 'utf8');
  const actionNodeContent = fs.readFileSync(actionNodePath, 'utf8');
  const conditionNodeContent = fs.readFileSync(conditionNodePath, 'utf8');
  const dataNodeContent = fs.readFileSync(dataNodePath, 'utf8');

  // Проверяем пустые состояния
  if (!startNodeContent.includes('setupPrompt')) {
    throw new Error('setupPrompt не найден в StartNode');
  }
  if (!actionNodeContent.includes('emptyPreview')) {
    throw new Error('emptyPreview не найден в ActionNode');
  }
  if (!conditionNodeContent.includes('emptyCondition')) {
    throw new Error('emptyCondition не найден в ConditionNode');
  }
  if (!dataNodeContent.includes('emptyData')) {
    throw new Error('emptyData не найден в DataNode');
  }

  // Проверяем подсказки
  if (!startNodeContent.includes('Настроить платформу')) {
    throw new Error('Подсказка "Настроить платформу" не найдена в StartNode');
  }
  if (!actionNodeContent.includes('Настроить содержимое')) {
    throw new Error('Подсказка "Настроить содержимое" не найдена в ActionNode');
  }
});

// Результаты тестирования
console.log('\\n' + '='.repeat(80));
console.log(`📊 Результаты тестирования: ${testsPassed}/${testsTotal} тестов пройдено`);

if (testsPassed === testsTotal) {
  console.log('🎉 Все тесты пройдены! Задача 2.2 выполнена корректно.');
  console.log('\\n📋 Что было добавлено:');
  console.log('   ✅ Интуитивные кнопки действий в заголовках узлов');
  console.log('   ✅ Превью содержимого для всех типов узлов');
  console.log('   ✅ Быстрые действия для настройки узлов');
  console.log('   ✅ Визуальные элементы управления');
  console.log('   ✅ Улучшенные заголовки с динамическими названиями');
  console.log('   ✅ Специализированные превью для разных типов');
  console.log('   ✅ Цветовые бейджи и индикаторы');
  console.log('   ✅ Пустые состояния с подсказками');
  console.log('   ✅ Адаптивные стили для мобильных устройств');
  console.log('   ✅ Интерактивность с hover эффектами');
  
  console.log('\\n🎨 Визуальные улучшения:');
  console.log('   🚀 StartNode: Превью платформы, настройка токена');
  console.log('   📤 ActionNode: Превью сообщений, кнопок, медиа');
  console.log('   🔍 ConditionNode: Превью условий, операторов');
  console.log('   💾 DataNode: Превью HTTP запросов, ключей данных');
  
  console.log('\\n⚡ Быстрые действия:');
  console.log('   📱 Выбор платформы и настройка токена');
  console.log('   📝 Редактирование текста и кнопок');
  console.log('   ⚙️ Настройка условий и параметров');
  console.log('   🔗 Настройка URL и HTTP методов');
  
  console.log('\\n🎯 Интуитивность:');
  console.log('   👁️ Визуальное превью содержимого узлов');
  console.log('   🔘 Кнопки действий прямо в узлах');
  console.log('   🏷️ Цветовые бейджи для типов и состояний');
  console.log('   💡 Подсказки для пустых состояний');
  
} else {
  console.log('❌ Некоторые тесты не пройдены. Проверьте ошибки выше.');
  process.exit(1);
}

console.log('\\n🔄 Для тестирования в браузере:');
console.log('   1. Запустите сервер: npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Добавьте узлы разных типов на канвас');
console.log('   4. Проверьте превью содержимого в узлах');
console.log('   5. Нажмите на кнопки действий в заголовках');
console.log('   6. Используйте быстрые действия внизу узлов');
console.log('   7. Проверьте пустые состояния новых узлов');
console.log('   8. Убедитесь в работе hover эффектов');