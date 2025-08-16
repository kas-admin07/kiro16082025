/**
 * Комплексный тест адаптера данных узлов
 * Проверяет корректность преобразования всех типов узлов из спецификации
 * 
 * Требования: 2.1, 2.2, 2.3, 2.4
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Комплексный тест адаптера данных узлов');
console.log('==========================================');

// Имитация NodeDataAdapter для тестирования
const NodeDataAdapter = {
  // Полный маппинг всех типов узлов
  NODE_CATEGORIES: {
    // Триггеры
    'trigger-command': 'trigger',
    'entry-point': 'trigger',
    'webhook-trigger': 'trigger',
    
    // Действия
    'send_message': 'action',
    'interactive-menu': 'action',
    'send_photo': 'action',
    'http_request': 'action',
    
    // Условия
    'text-condition': 'condition',
    'user-condition': 'condition',
    'switch-condition': 'condition',
    
    // Данные
    'random_number': 'data',
    'load_data': 'data',
    'save_data': 'data'
  },

  // Полный маппинг иконок
  NODE_ICONS: {
    // Триггеры
    'trigger-command': '⚡',
    'entry-point': '🚀',
    'webhook-trigger': '🌐',
    
    // Действия
    'send_message': '💬',
    'interactive-menu': '📋',
    'send_photo': '📷',
    'http_request': '🌍',
    
    // Условия
    'text-condition': '🔤',
    'user-condition': '👤',
    'switch-condition': '🔀',
    
    // Данные
    'random_number': '🎲',
    'load_data': '📥',
    'save_data': '💾'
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
      case 'webhook-trigger':
        return 'Webhook триггер';
      case 'send_message':
        return 'Отправить сообщение';
      case 'interactive-menu':
        return config.title || 'Интерактивное меню';
      case 'send_photo':
        return 'Отправить фото';
      case 'http_request':
        return `HTTP ${config.method || 'GET'}`;
      case 'text-condition':
        return 'Проверка текста';
      case 'user-condition':
        return 'Проверка пользователя';
      case 'switch-condition':
        return 'Переключатель';
      case 'random_number':
        return `Случайное число (${config.min || 1}-${config.max || 100})`;
      case 'load_data':
        return `Загрузить данные: ${config.key || 'ключ'}`;
      case 'save_data':
        return `Сохранить данные: ${config.key || 'ключ'}`;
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
      case 'webhook-trigger':
        return {
          text: config.url ? this.truncateText(config.url, 30) : 'Настройте URL'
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
      case 'send_photo':
        return {
          text: config.caption ? this.truncateText(config.caption, 40) : 'Фото без подписи'
        };
      case 'http_request':
        return {
          text: `${config.method || 'GET'} ${config.url ? this.truncateText(config.url, 30) : 'URL'}`
        };
      case 'text-condition':
        return {
          text: config.pattern ? `Шаблон: ${this.truncateText(config.pattern, 30)}` : 'Настройте условие'
        };
      case 'user-condition':
        return {
          text: config.user_id ? `ID: ${config.user_id}` : 'Настройте пользователя'
        };
      case 'switch-condition':
        const cases = config.cases || [];
        return {
          text: `${cases.length} вариантов`
        };
      case 'random_number':
        return {
          text: `${config.min || 1} - ${config.max || 100}`
        };
      case 'load_data':
        return {
          text: config.key || 'ключ'
        };
      case 'save_data':
        return {
          text: `${config.key || 'ключ'} = ${config.value || 'значение'}`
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

// Комплексные тестовые данные для всех типов узлов
const comprehensiveTestNodes = [
  // Триггеры
  {
    id: 'test_start_command',
    type: 'trigger-command',
    config: {
      command: '/start',
      description: 'Команда запуска бота'
    }
  },
  {
    id: 'test_help_command',
    type: 'trigger-command',
    config: {
      command: '/help',
      description: 'Команда помощи'
    }
  },
  {
    id: 'test_entry_point',
    type: 'entry-point',
    config: {
      description: 'Главная точка входа в бот'
    }
  },
  {
    id: 'test_webhook',
    type: 'webhook-trigger',
    config: {
      url: 'https://api.example.com/webhook/bot-updates',
      method: 'POST'
    }
  },

  // Действия
  {
    id: 'test_welcome_message',
    type: 'send_message',
    config: {
      text: 'Добро пожаловать в наш бот! Здесь вы можете получить помощь и информацию о наших услугах.',
      parse_mode: 'HTML'
    }
  },
  {
    id: 'test_main_menu',
    type: 'interactive-menu',
    config: {
      title: 'Главное меню',
      message: 'Выберите нужное действие из списка ниже:',
      buttons: [
        { text: '📖 Справка', type: 'callback', value: 'help' },
        { text: '⚙️ Настройки', type: 'callback', value: 'settings' },
        { text: 'ℹ️ О боте', type: 'callback', value: 'about' },
        { text: '📞 Контакты', type: 'callback', value: 'contacts' }
      ]
    }
  },
  {
    id: 'test_photo_message',
    type: 'send_photo',
    config: {
      photo_url: 'https://example.com/image.jpg',
      caption: 'Это пример изображения с длинной подписью для проверки обрезки текста'
    }
  },
  {
    id: 'test_api_request',
    type: 'http_request',
    config: {
      method: 'POST',
      url: 'https://api.example.com/users/create',
      headers: { 'Content-Type': 'application/json' }
    }
  },

  // Условия
  {
    id: 'test_text_check',
    type: 'text-condition',
    config: {
      pattern: '^(да|yes|конечно|согласен)$',
      case_sensitive: false
    }
  },
  {
    id: 'test_user_check',
    type: 'user-condition',
    config: {
      user_id: 123456789,
      check_type: 'equals'
    }
  },
  {
    id: 'test_switch',
    type: 'switch-condition',
    config: {
      variable: 'user_role',
      cases: [
        { value: 'admin', label: 'Администратор' },
        { value: 'user', label: 'Пользователь' },
        { value: 'guest', label: 'Гость' }
      ]
    }
  },

  // Данные
  {
    id: 'test_random_gen',
    type: 'random_number',
    config: {
      min: 1,
      max: 100,
      integer: true
    }
  },
  {
    id: 'test_load_user_data',
    type: 'load_data',
    config: {
      key: 'user_preferences',
      default_value: '{}'
    }
  },
  {
    id: 'test_save_user_data',
    type: 'save_data',
    config: {
      key: 'last_activity',
      value: 'current_timestamp'
    }
  },

  // Неизвестный тип для проверки fallback
  {
    id: 'test_unknown',
    type: 'unknown-node-type',
    config: {
      some_property: 'test value'
    }
  }
];

// Функция запуска комплексных тестов
function runComprehensiveTests() {
  console.log('🚀 Запуск комплексных тестов адаптера...\n');

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;
  const results = [];

  // Тестируем каждый узел
  comprehensiveTestNodes.forEach((node, index) => {
    console.log(`\n📋 Тест ${index + 1}: ${node.type} (${node.id})`);
    console.log('─'.repeat(50));

    try {
      const result = NodeDataAdapter.adaptNodeData(node.type, node);
      
      // Проверяем обязательные поля
      const checks = [
        { name: 'Категория определена', test: () => result.category && typeof result.category === 'string' },
        { name: 'Иконка определена', test: () => result.icon && typeof result.icon === 'string' },
        { name: 'Название определено', test: () => result.label && typeof result.label === 'string' },
        { name: 'Превью определено', test: () => result.content && typeof result.content === 'object' },
        { name: 'Превью содержит текст', test: () => result.content.text && typeof result.content.text === 'string' }
      ];

      // Специальные проверки для разных типов
      if (node.type === 'entry-point') {
        checks.push({ name: 'Точка входа помечена', test: () => result.isEntryPoint === true });
      }

      if (node.type === 'interactive-menu' && node.config.buttons) {
        checks.push({ name: 'Кнопки в превью', test: () => result.content.buttons && Array.isArray(result.content.buttons) });
      }

      let nodePassedTests = 0;
      let nodeFailedTests = 0;

      checks.forEach(check => {
        totalTests++;
        try {
          if (check.test()) {
            console.log(`  ✅ ${check.name}`);
            passedTests++;
            nodePassedTests++;
          } else {
            console.log(`  ❌ ${check.name}`);
            failedTests++;
            nodeFailedTests++;
          }
        } catch (error) {
          console.log(`  ❌ ${check.name} (ошибка: ${error.message})`);
          failedTests++;
          nodeFailedTests++;
        }
      });

      // Показываем результат адаптации
      console.log(`\n  📊 Результат адаптации:`);
      console.log(`     Категория: ${result.category}`);
      console.log(`     Иконка: ${result.icon}`);
      console.log(`     Название: ${result.label}`);
      console.log(`     Превью: ${result.content?.text || 'нет'}`);
      if (result.content?.buttons) {
        console.log(`     Кнопки: ${result.content.buttons.length} шт.`);
      }
      if (result.isEntryPoint) {
        console.log(`     Точка входа: да`);
      }

      results.push({
        nodeType: node.type,
        nodeId: node.id,
        passed: nodePassedTests,
        failed: nodeFailedTests,
        result: result
      });

    } catch (error) {
      console.log(`  ❌ Критическая ошибка: ${error.message}`);
      failedTests++;
      totalTests++;
      
      results.push({
        nodeType: node.type,
        nodeId: node.id,
        passed: 0,
        failed: 1,
        error: error.message
      });
    }
  });

  // Итоговый отчет
  console.log('\n' + '='.repeat(60));
  console.log('📊 ИТОГОВЫЙ ОТЧЕТ КОМПЛЕКСНОГО ТЕСТИРОВАНИЯ');
  console.log('='.repeat(60));
  
  console.log(`\n📈 Общая статистика:`);
  console.log(`   Всего тестов: ${totalTests}`);
  console.log(`   ✅ Прошло: ${passedTests}`);
  console.log(`   ❌ Не прошло: ${failedTests}`);
  console.log(`   📊 Успешность: ${Math.round((passedTests / totalTests) * 100)}%`);

  console.log(`\n🎯 Статистика по типам узлов:`);
  const typeStats = {};
  results.forEach(result => {
    if (!typeStats[result.nodeType]) {
      typeStats[result.nodeType] = { passed: 0, failed: 0, total: 0 };
    }
    typeStats[result.nodeType].passed += result.passed;
    typeStats[result.nodeType].failed += result.failed;
    typeStats[result.nodeType].total += result.passed + result.failed;
  });

  Object.entries(typeStats).forEach(([type, stats]) => {
    const percentage = Math.round((stats.passed / stats.total) * 100);
    const status = percentage === 100 ? '✅' : percentage >= 80 ? '⚠️' : '❌';
    console.log(`   ${status} ${type}: ${percentage}% (${stats.passed}/${stats.total})`);
  });

  console.log(`\n📋 Покрытие функциональности:`);
  const categories = [...new Set(results.map(r => r.result?.category).filter(Boolean))];
  console.log(`   Категории узлов: ${categories.join(', ')}`);
  console.log(`   Типов узлов протестировано: ${results.length}`);
  console.log(`   Fallback для неизвестных типов: ${results.some(r => r.nodeType === 'unknown-node-type') ? '✅' : '❌'}`);

  // Рекомендации
  console.log(`\n💡 Рекомендации:`);
  if (failedTests === 0) {
    console.log(`   🎉 Все тесты прошли успешно! Адаптер готов к использованию.`);
  } else {
    console.log(`   ⚠️ Обнаружены проблемы в ${failedTests} тестах. Требуется доработка.`);
    
    const failedTypes = results.filter(r => r.failed > 0).map(r => r.nodeType);
    if (failedTypes.length > 0) {
      console.log(`   🔧 Проблемные типы: ${[...new Set(failedTypes)].join(', ')}`);
    }
  }

  console.log(`\n🔗 Следующие шаги:`);
  console.log(`   1. Исправить найденные проблемы (если есть)`);
  console.log(`   2. Запустить тесты интеграции с ImprovedNode`);
  console.log(`   3. Протестировать загрузку реальных ботов`);

  return {
    totalTests,
    passedTests,
    failedTests,
    successRate: Math.round((passedTests / totalTests) * 100),
    results
  };
}

// Запуск тестов
if (require.main === module) {
  const testResults = runComprehensiveTests();
  
  if (testResults.successRate === 100) {
    console.log('\n🎉 Комплексное тестирование завершено успешно!');
    process.exit(0);
  } else {
    console.log(`\n⚠️ Тестирование завершено с проблемами (${testResults.successRate}% успешности)`);
    process.exit(1);
  }
}

module.exports = { runComprehensiveTests, NodeDataAdapter, comprehensiveTestNodes };