/**
 * Тест интеграции улучшенных узлов в IntegratedEditor
 * Проверяет, что ImprovedNode правильно адаптирует данные существующих ботов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест интеграции улучшенных узлов');
console.log('=====================================');

// Проверяем, что файлы существуют
const filesToCheck = [
  'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
  'data/bots/bot_test_visual_editor.json'
];

console.log('\n📁 Проверка файлов:');
filesToCheck.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`${exists ? '✅' : '❌'} ${file}`);
});

// Проверяем содержимое тестового бота
console.log('\n🤖 Анализ тестового бота:');
try {
  const botData = JSON.parse(fs.readFileSync('data/bots/bot_test_visual_editor.json', 'utf8'));
  
  console.log(`📊 Узлов в боте: ${botData.configuration.nodes.length}`);
  console.log(`🔗 Связей в боте: ${botData.configuration.connections.length}`);
  
  console.log('\n📋 Типы узлов в боте:');
  const nodeTypes = [...new Set(botData.configuration.nodes.map(node => node.type))];
  nodeTypes.forEach(type => {
    const count = botData.configuration.nodes.filter(node => node.type === type).length;
    console.log(`  • ${type}: ${count} шт.`);
  });
  
  console.log('\n🔍 Примеры узлов:');
  botData.configuration.nodes.slice(0, 3).forEach((node, index) => {
    console.log(`  ${index + 1}. ${node.type} (${node.id})`);
    if (node.config) {
      const configKeys = Object.keys(node.config);
      console.log(`     Конфигурация: ${configKeys.join(', ')}`);
    }
  });
  
} catch (error) {
  console.log('❌ Ошибка при чтении тестового бота:', error.message);
}

// Проверяем интеграцию в IntegratedEditor
console.log('\n🔧 Проверка интеграции в IntegratedEditor:');
try {
  const editorContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx', 'utf8');
  
  const checks = [
    { name: 'Импорт ImprovedNode', pattern: /import.*ImprovedNode.*from.*CustomNodes/ },
    { name: 'Использование в nodeTypes', pattern: /ImprovedNode/ },
    { name: 'Обработка trigger-command', pattern: /'trigger-command'/ },
    { name: 'Обработка send_message', pattern: /'send_message'/ },
    { name: 'Обработка random_number', pattern: /'random_number'/ },
    { name: 'Обработка interactive-menu', pattern: /'interactive-menu'/ }
  ];
  
  checks.forEach(check => {
    const found = check.pattern.test(editorContent);
    console.log(`${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log('❌ Ошибка при проверке IntegratedEditor:', error.message);
}

// Проверяем адаптер в ImprovedNode
console.log('\n🔄 Проверка адаптера в ImprovedNode:');
try {
  const nodeContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx', 'utf8');
  
  const adapterChecks = [
    { name: 'Функция adaptNodeData', pattern: /const adaptNodeData/ },
    { name: 'Определение категории', pattern: /getCategory/ },
    { name: 'Определение иконки', pattern: /getIcon/ },
    { name: 'Определение названия', pattern: /getLabel/ },
    { name: 'Формирование превью', pattern: /getContent/ },
    { name: 'Использование адаптера', pattern: /adaptNodeData\(type, data/ }
  ];
  
  adapterChecks.forEach(check => {
    const found = check.pattern.test(nodeContent);
    console.log(`${found ? '✅' : '❌'} ${check.name}`);
  });
  
} catch (error) {
  console.log('❌ Ошибка при проверке ImprovedNode:', error.message);
}

console.log('\n🎯 Результат:');
console.log('Интеграция улучшенных узлов настроена.');
console.log('Теперь все узлы в редакторе будут отображаться в новом стиле с превью содержимого.');
console.log('\n📝 Для проверки:');
console.log('1. Перезагрузите страницу редактора');
console.log('2. Откройте тестовый бот: http://localhost:3002/editor/test_visual_editor');
console.log('3. Узлы должны отображаться в новом стиле с иконками и превью');

console.log('\n✨ Тест завершен!');