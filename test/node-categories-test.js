// Тест обновленных категорий узлов
const fs = require('fs');
const path = require('path');

console.log('🧪 Тестирование обновленных категорий узлов...\n');

// Читаем файл категорий (имитируем импорт)
const categoriesPath = path.join(__dirname, '..', 'frontend', 'src', 'components', 'Editor', 'UnifiedNodePanel', 'nodeCategories.ts');

try {
  const content = fs.readFileSync(categoriesPath, 'utf8');
  
  // Проверяем наличие новых категорий
  const expectedCategories = [
    'СТАРТ И ТРИГГЕРЫ',
    'СООБЩЕНИЯ И ИНТЕРФЕЙС', 
    'ЛОГИКА И УСЛОВИЯ',
    'ДАННЫЕ И ИНТЕГРАЦИИ'
  ];
  
  console.log('✅ Проверка категорий:');
  expectedCategories.forEach(category => {
    if (content.includes(category)) {
      console.log(`  ✓ ${category} - найдена`);
    } else {
      console.log(`  ✗ ${category} - НЕ найдена`);
    }
  });
  
  // Проверяем наличие ключевых узлов
  const expectedNodes = [
    'Точка запуска',
    'Команда бота',
    'Получение сообщения',
    'Отправить текст',
    'Инлайн клавиатура',
    'Обычные кнопки',
    'Проверка текста',
    'Проверка пользователя',
    'Сохранить данные',
    'Загрузить данные',
    'HTTP запрос'
  ];
  
  console.log('\n✅ Проверка узлов:');
  expectedNodes.forEach(node => {
    if (content.includes(node)) {
      console.log(`  ✓ ${node} - найден`);
    } else {
      console.log(`  ✗ ${node} - НЕ найден`);
    }
  });
  
  // Проверяем что старые категории удалены
  const oldCategories = ['Триггеры', 'Действия', 'Интеграции', 'Специальные'];
  console.log('\n✅ Проверка удаления старых категорий:');
  oldCategories.forEach(category => {
    if (!content.includes(`name: '${category}'`)) {
      console.log(`  ✓ ${category} - удалена`);
    } else {
      console.log(`  ✗ ${category} - ВСЕ ЕЩЕ ЕСТЬ`);
    }
  });
  
  console.log('\n🎉 Тест категорий узлов завершен!');
  
} catch (error) {
  console.error('❌ Ошибка чтения файла:', error.message);
}