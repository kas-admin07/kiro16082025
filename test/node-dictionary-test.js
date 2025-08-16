// Тест модульного словаря узлов
const NodeDictionary = require('../data/node-dictionary');

console.log('🧪 Тестирование модульного словаря узлов...\n');

try {
  // Создаем экземпляр словаря
  const dictionary = new NodeDictionary();
  
  // Получаем статистику
  const stats = dictionary.getStats();
  console.log('📊 Статистика словаря:');
  console.log(`  Всего узлов: ${stats.totalNodes}`);
  
  Object.entries(stats.categories).forEach(([category, count]) => {
    const categoryInfo = dictionary.categories[category];
    console.log(`  ${categoryInfo.icon} ${categoryInfo.name}: ${count} узлов`);
  });
  
  console.log('\n✅ Проверка ключевых узлов:');
  
  // Проверяем наличие основных узлов
  const keyNodes = [
    'START',
    'COMMAND_TRIGGER', 
    'MESSAGE_TRIGGER',
    'SEND_MESSAGE',
    'INLINE_KEYBOARD',
    'TEXT_CONDITION',
    'USER_CONDITION',
    'SAVE_DATA',
    'HTTP_REQUEST'
  ];
  
  keyNodes.forEach(key => {
    const node = dictionary.getNode(key);
    if (node) {
      console.log(`  ✓ ${key} - ${node.name} (${node.category})`);
    } else {
      console.log(`  ✗ ${key} - НЕ НАЙДЕН`);
    }
  });
  
  console.log('\n🔍 Проверка структуры узлов:');
  
  // Проверяем структуру одного узла
  const testNode = dictionary.getNode('SEND_MESSAGE');
  if (testNode) {
    console.log('  ✓ Узел имеет название:', !!testNode.name);
    console.log('  ✓ Узел имеет описание:', !!testNode.description);
    console.log('  ✓ Узел имеет код:', !!testNode.code);
    console.log('  ✓ Узел имеет параметры:', Array.isArray(testNode.parameters));
    console.log('  ✓ Узел имеет выходы:', Array.isArray(testNode.outputs));
    console.log(`  ✓ Параметров: ${testNode.parameters.length}`);
  }
  
  console.log('\n📂 Проверка категорий:');
  
  // Проверяем узлы по категориям
  Object.keys(dictionary.categories).forEach(categoryId => {
    const categoryNodes = dictionary.getNodesByCategory(categoryId);
    const categoryInfo = dictionary.categories[categoryId];
    console.log(`  ${categoryInfo.icon} ${categoryInfo.name}: ${Object.keys(categoryNodes).length} узлов`);
    
    // Показываем первые 3 узла в категории
    const nodeKeys = Object.keys(categoryNodes).slice(0, 3);
    nodeKeys.forEach(key => {
      console.log(`    - ${key}: ${categoryNodes[key].name}`);
    });
  });
  
  console.log('\n💾 Проверка экспорта JSON:');
  const jsonData = dictionary.toJSON();
  console.log('  ✓ Версия:', jsonData.version);
  console.log('  ✓ Дата обновления:', jsonData.lastUpdated);
  console.log('  ✓ Количество узлов в JSON:', Object.keys(jsonData.nodes).length);
  console.log('  ✓ Количество категорий в JSON:', Object.keys(jsonData.categories).length);
  
  console.log('\n🎉 Тест модульного словаря узлов завершен успешно!');
  
} catch (error) {
  console.error('❌ Ошибка тестирования словаря:', error.message);
  console.error(error.stack);
}