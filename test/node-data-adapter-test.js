/**
 * Тест адаптера данных узлов
 * Проверяет корректность преобразования различных типов узлов
 */

const fs = require('fs');
const path = require('path');

// Имитация TypeScript модуля для Node.js
const NodeDataAdapter = {
  // Маппинг типов узлов к категориям
  NODE_CATEGORIES: {
    'trigger-command': 'trigger',
    'entry-point': 'trigger',
    'send_message': 'action',
    'interactive-menu': 'action',
    'random_number': 'data',
    'text-condition': 'condition'
  },

  // Маппинг типов узлов к иконкам
  NODE_ICONS: {
    'trigger-command': '⚡',
    'entry-point': '🚀',
    'send_message': '💬',
    'interactive-menu': '📋',
    'random_number': '🎲',
    'text-condition': '🔤'
  },

  getCategory(type) {
    return this.NODE_CATEGORIES[type] || 'action';
  },

  getIcon(type) {
    return this.NODE_ICONS[type] || '⚙️';
  },

  getLabel(type, data) {
    const config = data.config || {};

    switch (type) {
      case 'trigger-command':
        return `Команда ${config.command || '/start'}`;
      case 'entry-point':
        return 'Точка входа';
      case 'send_message':
        return 'Отправить сообщение';
      case 'interactive-menu':
        return config.title || 'Интерактивное меню';
      case 'random_number':
        return `Случайное число (${config.min || 1}-${config.max || 100})`;
      case 'text-condition':
        return 'Проверка текста';
      default:
        return config.label || config.title || this.formatTypeName(type);
    }
  },

  getPreviewContent(type, data) {
    const config = data.config || {};

    switch (type) {
      case 'trigger-command':
        return {
          text: config.command || '/start'
        };
      case 'send_message':
        const messageText = config.text || config.message;
        return {
          text: messageText ? this.truncateText(messageText, 50) : 'Нажмите для настройки'
        };
      case 'interactive-menu':
        const buttons = config.buttons || [];
        return {
          text: config.message ? this.truncateText(config.message, 40) : undefined,
          buttons: buttons.slice(0, 3).map(btn => ({
            text: btn.text || btn.label || 'Кнопка',
            primary: btn.primary || false
          }))
        };
      case 'random_number':
        return {
          text: `${config.min || 1} - ${config.max || 100}`
        };
      default:
        return {
          text: 'Нажмите для настройки'
        };
    }
  },

  truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  },

  formatTypeName(type) {
    return type
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  },

  adaptNodeData(nodeType, originalData) {
    const category = this.getCategory(nodeType);
    const icon = this.getIcon(nodeType);
    const label = this.getLabel(nodeType, originalData);
    const content = this.getPreviewContent(nodeType, originalData);
    const isEntryPoint = nodeType === 'entry-point';

    return {
      label,
      icon,
      category,
      content,
      isEntryPoint,
      description: originalData.config?.description
    };
  }
};

// Тестовые данные
const testNodes = [
  {
    id: 'test_command',
    type: 'trigger-command',
    config: {
      command: '/start',
      description: 'Команда запуска'
    },
    position: { x: 100, y: 100 }
  },
  {
    id: 'test_message',
    type: 'send_message',
    config: {
      text: 'Добро пожаловать в бот! Это длинное сообщение для проверки обрезки текста.',
      parse_mode: 'HTML'
    },
    position: { x: 200, y: 100 }
  },
  {
    id: 'test_menu',
    type: 'interactive-menu',
    config: {
      title: 'Главное меню',
      message: 'Выберите действие из списка ниже',
      buttons: [
        { text: 'Помощь', type: 'callback', value: 'help' },
        { text: 'Настройки', type: 'callback', value: 'settings' },
        { text: 'О боте', type: 'callback', value: 'about' }
      ]
    },
    position: { x: 300, y: 100 }
  },
  {
    id: 'test_random',
    type: 'random_number',
    config: {
      min: 1,
      max: 100,
      integer: true
    },
    position: { x: 400, y: 100 }
  },
  {
    id: 'test_entry',
    type: 'entry-point',
    config: {
      description: 'Точка входа в бот'
    },
    position: { x: 50, y: 50 }
  }
];

function runTests() {
  console.log('🧪 Запуск тестов адаптера данных узлов...\n');

  let passed = 0;
  let failed = 0;

  // Тест 1: Адаптация команды
  try {
    const result = NodeDataAdapter.adaptNodeData('trigger-command', testNodes[0]);
    
    console.log('✅ Тест 1: Адаптация команды');
    console.log(`   Тип: ${result.category} (ожидается: trigger)`);
    console.log(`   Иконка: ${result.icon} (ожидается: ⚡)`);
    console.log(`   Название: ${result.label} (ожидается: Команда /start)`);
    console.log(`   Превью: ${result.content?.text} (ожидается: /start)`);
    
    if (result.category === 'trigger' && result.icon === '⚡' && 
        result.label === 'Команда /start' && result.content?.text === '/start') {
      passed++;
    } else {
      failed++;
      console.log('   ❌ Тест не прошел');
    }
  } catch (error) {
    console.log('❌ Тест 1 упал с ошибкой:', error.message);
    failed++;
  }

  console.log();

  // Тест 2: Адаптация сообщения
  try {
    const result = NodeDataAdapter.adaptNodeData('send_message', testNodes[1]);
    
    console.log('✅ Тест 2: Адаптация сообщения');
    console.log(`   Тип: ${result.category} (ожидается: action)`);
    console.log(`   Иконка: ${result.icon} (ожидается: 💬)`);
    console.log(`   Название: ${result.label} (ожидается: Отправить сообщение)`);
    console.log(`   Превью: ${result.content?.text}`);
    
    if (result.category === 'action' && result.icon === '💬' && 
        result.label === 'Отправить сообщение' && result.content?.text?.includes('...')) {
      passed++;
    } else {
      failed++;
      console.log('   ❌ Тест не прошел');
    }
  } catch (error) {
    console.log('❌ Тест 2 упал с ошибкой:', error.message);
    failed++;
  }

  console.log();

  // Тест 3: Адаптация меню
  try {
    const result = NodeDataAdapter.adaptNodeData('interactive-menu', testNodes[2]);
    
    console.log('✅ Тест 3: Адаптация интерактивного меню');
    console.log(`   Тип: ${result.category} (ожидается: action)`);
    console.log(`   Иконка: ${result.icon} (ожидается: 📋)`);
    console.log(`   Название: ${result.label} (ожидается: Главное меню)`);
    console.log(`   Кнопки: ${result.content?.buttons?.length} (ожидается: 3)`);
    
    if (result.category === 'action' && result.icon === '📋' && 
        result.label === 'Главное меню' && result.content?.buttons?.length === 3) {
      passed++;
    } else {
      failed++;
      console.log('   ❌ Тест не прошел');
    }
  } catch (error) {
    console.log('❌ Тест 3 упал с ошибкой:', error.message);
    failed++;
  }

  console.log();

  // Тест 4: Адаптация случайного числа
  try {
    const result = NodeDataAdapter.adaptNodeData('random_number', testNodes[3]);
    
    console.log('✅ Тест 4: Адаптация генератора случайных чисел');
    console.log(`   Тип: ${result.category} (ожидается: data)`);
    console.log(`   Иконка: ${result.icon} (ожидается: 🎲)`);
    console.log(`   Название: ${result.label} (ожидается: Случайное число (1-100))`);
    console.log(`   Превью: ${result.content?.text} (ожидается: 1 - 100)`);
    
    if (result.category === 'data' && result.icon === '🎲' && 
        result.label === 'Случайное число (1-100)' && result.content?.text === '1 - 100') {
      passed++;
    } else {
      failed++;
      console.log('   ❌ Тест не прошел');
    }
  } catch (error) {
    console.log('❌ Тест 4 упал с ошибкой:', error.message);
    failed++;
  }

  console.log();

  // Тест 5: Адаптация точки входа
  try {
    const result = NodeDataAdapter.adaptNodeData('entry-point', testNodes[4]);
    
    console.log('✅ Тест 5: Адаптация точки входа');
    console.log(`   Тип: ${result.category} (ожидается: trigger)`);
    console.log(`   Иконка: ${result.icon} (ожидается: 🚀)`);
    console.log(`   Название: ${result.label} (ожидается: Точка входа)`);
    console.log(`   Точка входа: ${result.isEntryPoint} (ожидается: true)`);
    
    if (result.category === 'trigger' && result.icon === '🚀' && 
        result.label === 'Точка входа' && result.isEntryPoint === true) {
      passed++;
    } else {
      failed++;
      console.log('   ❌ Тест не прошел');
    }
  } catch (error) {
    console.log('❌ Тест 5 упал с ошибкой:', error.message);
    failed++;
  }

  console.log();

  // Тест 6: Неизвестный тип узла
  try {
    const unknownNode = {
      id: 'unknown',
      type: 'unknown-type',
      config: { text: 'Тестовый текст' },
      position: { x: 0, y: 0 }
    };
    
    const result = NodeDataAdapter.adaptNodeData('unknown-type', unknownNode);
    
    console.log('✅ Тест 6: Неизвестный тип узла');
    console.log(`   Тип: ${result.category} (ожидается: action - fallback)`);
    console.log(`   Иконка: ${result.icon} (ожидается: ⚙️ - fallback)`);
    console.log(`   Название: ${result.label}`);
    
    if (result.category === 'action' && result.icon === '⚙️') {
      passed++;
    } else {
      failed++;
      console.log('   ❌ Тест не прошел');
    }
  } catch (error) {
    console.log('❌ Тест 6 упал с ошибкой:', error.message);
    failed++;
  }

  console.log();
  console.log('📊 Результаты тестирования:');
  console.log(`✅ Прошло: ${passed}`);
  console.log(`❌ Не прошло: ${failed}`);
  console.log(`📈 Успешность: ${Math.round((passed / (passed + failed)) * 100)}%`);

  if (failed === 0) {
    console.log('\n🎉 Все тесты прошли успешно!');
    return true;
  } else {
    console.log('\n⚠️ Некоторые тесты не прошли. Требуется доработка.');
    return false;
  }
}

// Запуск тестов
if (require.main === module) {
  runTests();
}

module.exports = { runTests, NodeDataAdapter };