// Простой тест генератора кода
console.log('🧪 Простой тест генератора кода...\n');

try {
  // Очищаем кэш
  delete require.cache[require.resolve('../utils/CodeGenerator')];
  delete require.cache[require.resolve('../data/node-dictionary')];
  
  // Импортируем напрямую
  const CodeGeneratorClass = require('../utils/CodeGenerator');
  
  console.log('📋 Проверка импорта:');
  console.log(`  Тип: ${typeof CodeGeneratorClass}`);
  console.log(`  Конструктор: ${typeof CodeGeneratorClass === 'function'}`);
  
  if (typeof CodeGeneratorClass !== 'function') {
    console.log('❌ CodeGenerator не является конструктором');
    console.log('Содержимое:', CodeGeneratorClass);
    process.exit(1);
  }
  
  // Создаем экземпляр
  const generator = new CodeGeneratorClass();
  console.log('✓ Экземпляр создан успешно');
  
  // Тестовая схема
  const testSchema = {
    id: 'test-bot',
    name: 'Тестовый бот',
    flow: [
      {
        id: 'node_1',
        key: 'START',
        position: { x: 100, y: 100 },
        parameters: {},
        next: ['node_2']
      },
      {
        id: 'node_2', 
        key: 'SEND_MESSAGE',
        position: { x: 300, y: 100 },
        parameters: {
          text: 'Привет!',
          parseMode: 'HTML'
        },
        next: []
      }
    ]
  };
  
  console.log('\n🔧 Тестирование генерации:');
  
  // Тестируем валидацию
  const validation = generator.validateSchema(testSchema);
  console.log(`  Валидация: ${validation.isValid ? '✓' : '❌'}`);
  if (!validation.isValid) {
    console.log(`  Ошибки: ${validation.errors.join(', ')}`);
  }
  
  // Тестируем генерацию блоков
  const nodeBlocks = generator.generateNodeBlocks(testSchema.flow);
  console.log(`  Блоков сгенерировано: ${nodeBlocks.length}`);
  
  // Тестируем полную генерацию
  const code = generator.generateBotCode(testSchema);
  console.log(`  Код сгенерирован: ${code.length} символов`);
  console.log(`  Содержит класс: ${code.includes('class GeneratedBot')}`);
  
  console.log('\n🎉 Простой тест завершен успешно!');
  
} catch (error) {
  console.error('❌ Ошибка:', error.message);
  console.error(error.stack);
}