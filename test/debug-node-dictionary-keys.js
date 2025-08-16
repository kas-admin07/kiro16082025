/**
 * Отладочный скрипт для проверки ключей узлов в NodeDictionary
 */

const NodeDictionary = require('../data/node-dictionary');

console.log('🔍 Отладка ключей NodeDictionary');
console.log('================================');

try {
  const dictionary = new NodeDictionary();
  const allNodes = dictionary.getAllNodes();
  
  console.log(`\n📊 Всего узлов: ${Object.keys(allNodes).length}`);
  console.log('\n📝 Список всех ключей узлов:');
  
  Object.keys(allNodes).forEach((key, index) => {
    const node = allNodes[key];
    console.log(`${index + 1}. "${key}" - ${node.name || 'Без названия'} (${node.category || 'Без категории'})`);
  });
  
  console.log('\n🔍 Поиск узлов по типам из теста:');
  const testTypes = ['entry-point', 'message', 'text-condition', 'start', 'trigger-command'];
  
  testTypes.forEach(type => {
    if (dictionary.hasNode(type)) {
      console.log(`✅ "${type}" найден`);
    } else {
      console.log(`❌ "${type}" НЕ найден`);
      
      // Ищем похожие ключи
      const similarKeys = Object.keys(allNodes).filter(key => 
        key.includes(type) || 
        type.includes(key) ||
        key.toLowerCase().includes(type.toLowerCase()) ||
        type.toLowerCase().includes(key.toLowerCase())
      );
      
      if (similarKeys.length > 0) {
        console.log(`   💡 Похожие ключи: ${similarKeys.join(', ')}`);
      }
    }
  });
  
  console.log('\n📋 Узлы по категориям:');
  const stats = dictionary.getStats();
  Object.entries(stats.categories).forEach(([category, count]) => {
    console.log(`\n${category.toUpperCase()}: ${count} узлов`);
    const categoryNodes = dictionary.getNodesByCategory(category);
    Object.keys(categoryNodes).forEach(key => {
      console.log(`  - "${key}": ${categoryNodes[key].name || 'Без названия'}`);
    });
  });
  
} catch (error) {
  console.log('❌ Ошибка:', error.message);
  console.log(error.stack);
}

console.log('\n================================');
console.log('🏁 Отладка завершена');