// Отладка импорта CodeGenerator
console.log('Тестирование импорта CodeGenerator...');

// Очищаем кэш require
delete require.cache[require.resolve('../utils/CodeGenerator')];

try {
  const CodeGenerator = require('../utils/CodeGenerator');
  console.log('✓ CodeGenerator импортирован:', typeof CodeGenerator);
  console.log('✓ Это конструктор:', typeof CodeGenerator === 'function');
  
  if (typeof CodeGenerator === 'function') {
    const generator = new CodeGenerator();
    console.log('✓ Экземпляр создан:', generator.constructor.name);
    console.log('✓ Методы:', Object.getOwnPropertyNames(Object.getPrototypeOf(generator)));
  } else {
    console.log('❌ CodeGenerator не является функцией');
    console.log('❌ Содержимое:', CodeGenerator);
  }
} catch (error) {
  console.error('❌ Ошибка импорта:', error.message);
  console.error(error.stack);
}