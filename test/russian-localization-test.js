/**
 * Тест русификации левой панели узлов
 * Проверяет что все названия узлов и категорий отображаются на русском языке
 */

const fs = require('fs');
const path = require('path');

console.log('🇷🇺 Тестирование русификации левой панели...\n');

// Проверяем статические определения узлов
console.log('📋 Проверка статических определений узлов:');

// Проверяем категории
const nodeCategories = 'frontend/src/components/Editor/UnifiedNodePanel/nodeCategories.ts';
if (fs.existsSync(nodeCategories)) {
  const content = fs.readFileSync(nodeCategories, 'utf8');
  
  // Проверяем русские названия категорий
  const russianCategories = [
    'СТАРТ И ТРИГГЕРЫ',
    'СООБЩЕНИЯ И ИНТЕРФЕЙС', 
    'ДЕЙСТВИЯ',
    'ЛОГИКА И УСЛОВИЯ',
    'ДАННЫЕ И ИНТЕГРАЦИИ',
    'ИНТЕГРАЦИИ',
    'СПЕЦИАЛЬНЫЕ'
  ];
  
  let categoriesOk = true;
  russianCategories.forEach(categoryName => {
    if (content.includes(categoryName)) {
      console.log(`✅ Категория "${categoryName}" на русском`);
    } else {
      console.log(`❌ Категория "${categoryName}" не найдена`);
      categoriesOk = false;
    }
  });
} else {
  console.log('❌ Файл nodeCategories.ts не найден');
}

// Проверяем узлы в UnifiedNodePanel
const unifiedPanelFile = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx';
if (fs.existsSync(unifiedPanelFile)) {
  const content = fs.readFileSync(unifiedPanelFile, 'utf8');
  
  // Проверяем русские названия узлов
  const russianNodes = [
    'Точка запуска',
    'Команда бота',
    'Отправить текст',
    'Отправить фото',
    'Проверка текста',
    'Сохранить данные',
    'HTTP запрос'
  ];
  
  let nodesOk = true;
  russianNodes.forEach(nodeName => {
    if (content.includes(nodeName)) {
      console.log(`✅ Узел "${nodeName}" на русском`);
    } else {
      console.log(`❌ Узел "${nodeName}" не найден`);
      nodesOk = false;
    }
  });
  
  if (nodesOk) {
    console.log('✅ Все fallback узлы на русском языке');
  } else {
    console.log('❌ Найдены проблемы в fallback узлах');
  }
} else {
  console.log('❌ Файл UnifiedNodePanel.tsx не найден');
}

console.log('\n📚 Проверка словаря узлов:');

// Проверяем словарь узлов
const dictionaryFiles = [
  'data/node-dictionary/triggers.js',
  'data/node-dictionary/messages.js', 
  'data/node-dictionary/conditions.js',
  'data/node-dictionary/data.js'
];

dictionaryFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    
    // Проверяем наличие русских названий
    if (content.includes("name: '") && content.includes('description: \'')) {
      // Ищем примеры русских названий
      const russianExamples = [
        'Точка запуска',
        'Отправить текст',
        'Проверка текста',
        'Сохранить данные'
      ];
      
      const foundRussian = russianExamples.some(example => content.includes(example));
      if (foundRussian) {
        console.log(`✅ ${file} - содержит русские названия`);
      } else {
        console.log(`⚠️ ${file} - русские названия не найдены`);
      }
    } else {
      console.log(`❌ ${file} - неправильная структура`);
    }
  } else {
    console.log(`❌ ${file} - файл не найден`);
  }
});

console.log('\n🔧 Проверка логики загрузки:');

// Проверяем UnifiedNodePanel
const unifiedPanel = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx';
if (fs.existsSync(unifiedPanel)) {
  const content = fs.readFileSync(unifiedPanel, 'utf8');
  
  // Проверяем fallback логику
  if (content.includes('isReady && !isLoading && dictionaryNodes.length > 0')) {
    console.log('✅ UnifiedNodePanel: Приоритет словаря над статическими данными');
  } else {
    console.log('❌ UnifiedNodePanel: Неправильная логика приоритета');
  }
  
  // Проверяем fallback на статические данные
  if (content.includes('NODE_DEFINITIONS') && content.includes('fallback')) {
    console.log('✅ UnifiedNodePanel: Есть fallback на статические данные');
  } else {
    console.log('⚠️ UnifiedNodePanel: Fallback может работать неправильно');
  }
  
  // Проверяем логирование
  if (content.includes('DICTIONARY_STATUS') && content.includes('fallbackUsed')) {
    console.log('✅ UnifiedNodePanel: Добавлено отладочное логирование');
  } else {
    console.log('❌ UnifiedNodePanel: Отсутствует отладочное логирование');
  }
} else {
  console.log('❌ UnifiedNodePanel.tsx не найден');
}

console.log('\n📋 Инструкции для проверки:');
console.log('1. Запустите приложение: npm run dev');
console.log('2. Откройте визуальный редактор');
console.log('3. Проверьте левую панель узлов:');
console.log('   - Категории должны быть на русском');
console.log('   - Названия узлов должны быть на русском');
console.log('   - Описания при наведении должны быть на русском');
console.log('4. Проверьте консоль браузера на логи DICTIONARY_STATUS');
console.log('5. Если словарь не загружается, fallback должен показать русские названия');

console.log('\n✅ Тест русификации завершен.');