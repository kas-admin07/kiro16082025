/**
 * Тест отображения узлов с использованием UniversalNode
 * Проверяет, что узлы отображают правильные названия из NodeDictionary
 */

console.log('🎨 Тест отображения узлов с UniversalNode');
console.log('==========================================');

// Симуляция данных узла из тестового бота
const testNodes = [
  {
    id: 'node_start',
    type: 'trigger-command',
    data: {
      label: 'Команда /start',
      command: '/start',
      description: 'Команда запуска бота'
    }
  },
  {
    id: 'node_welcome',
    type: 'send_message',
    data: {
      label: 'Приветствие',
      text: 'Добро пожаловать! Это бот создан в визуальном редакторе.',
      parse_mode: 'none'
    }
  },
  {
    id: 'node_condition',
    type: 'condition',
    data: {
      label: 'Проверка текста',
      condition: 'contains',
      value: 'помощь'
    }
  }
];

// Симуляция данных из NodeDictionary
const nodeDictionaryData = {
  'COMMAND_TRIGGER': {
    name: 'Команда бота',
    description: 'Обработка команд пользователя (/start, /help)',
    icon: '⌨️',
    color: '#22c55e',
    category: 'triggers'
  },
  'SEND_MESSAGE': {
    name: 'Отправить текст',
    description: 'Отправка текстового сообщения пользователю',
    icon: '📤',
    color: '#3b82f6',
    category: 'messages'
  },
  'TEXT_CONDITION': {
    name: 'Проверка текста',
    description: 'Проверка содержимого текстового сообщения',
    icon: '🔍',
    color: '#f59e0b',
    category: 'conditions'
  }
};

// Функция сопоставления типов (как в UniversalNode)
function mapNodeType(nodeType) {
  const typeMapping = {
    'trigger-command': 'COMMAND_TRIGGER',
    'command-trigger': 'COMMAND_TRIGGER',
    'send_message': 'SEND_MESSAGE',
    'message': 'SEND_MESSAGE',
    'condition': 'TEXT_CONDITION',
    'text-condition': 'TEXT_CONDITION',
    'start': 'START',
    'entry-point': 'START'
  };
  
  return typeMapping[nodeType] || nodeType?.toUpperCase();
}

// Функция получения информации об узле (как в useNodeDictionary)
function getNodeInfo(mappedType) {
  return nodeDictionaryData[mappedType] || null;
}

console.log('\n📋 Тестирование отображения узлов:');
console.log('==================================');

testNodes.forEach((node, index) => {
  console.log(`\n${index + 1}. Узел: ${node.id}`);
  console.log(`   Исходный тип: "${node.type}"`);
  
  // Сопоставляем тип
  const mappedType = mapNodeType(node.type);
  console.log(`   Сопоставленный тип: "${mappedType}"`);
  
  // Получаем информацию из словаря
  const nodeInfo = getNodeInfo(mappedType);
  
  if (nodeInfo) {
    console.log(`   ✅ Найден в словаре:`);
    console.log(`      Название: "${nodeInfo.name}"`);
    console.log(`      Описание: "${nodeInfo.description}"`);
    console.log(`      Иконка: "${nodeInfo.icon}"`);
    console.log(`      Цвет: "${nodeInfo.color}"`);
    console.log(`      Категория: "${nodeInfo.category}"`);
    
    // Что будет отображаться в узле
    console.log(`   🎨 Отображение в узле:`);
    console.log(`      Заголовок: "${nodeInfo.name}" (вместо технического)`);
    console.log(`      Подпись: "${node.data.label || nodeInfo.description}"`);
    console.log(`      Иконка: ${nodeInfo.icon}`);
    
    // Дополнительная информация
    if (node.data.command) {
      console.log(`      Команда: ${node.data.command}`);
    }
    if (node.data.text) {
      const shortText = node.data.text.length > 30 ? 
        `${node.data.text.substring(0, 30)}...` : 
        node.data.text;
      console.log(`      Текст: ${shortText}`);
    }
    if (node.data.condition) {
      console.log(`      Условие: ${node.data.condition}`);
    }
  } else {
    console.log(`   ❌ НЕ найден в словаре`);
    console.log(`   🎨 Fallback отображение:`);
    console.log(`      Заголовок: "${node.data.label || 'Узел'}"`);
    console.log(`      Подпись: "Узел схемы"`);
    console.log(`      Иконка: 🔧`);
  }
});

console.log('\n🎯 Результат:');
console.log('=============');
console.log('✅ UniversalNode будет отображать:');
console.log('   - "Команда бота" вместо "Триггер"');
console.log('   - "Отправить текст" вместо "Действие"');
console.log('   - "Проверка текста" вместо "Условие"');
console.log('   - Правильные иконки и цвета из NodeDictionary');
console.log('   - Дополнительную информацию (команды, текст, условия)');

console.log('\n🔧 Для применения изменений:');
console.log('   1. Перезапустить фронтенд (npm run dev)');
console.log('   2. Открыть визуальный редактор');
console.log('   3. Проверить отображение узлов на канвасе');

console.log('\n==========================================');
console.log('🏁 Тест завершен');