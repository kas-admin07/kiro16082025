/**
 * Интеграционный тест адаптера данных узлов с реальными данными ботов
 * Проверяет работу с существующими ботами из data/bots/
 */

const fs = require('fs');
const path = require('path');

// Импорт адаптера из предыдущего теста
const { NodeDataAdapter } = require('./node-data-adapter-test');

function loadBotData(filename) {
  try {
    const filePath = path.join(__dirname, '..', 'data', 'bots', filename);
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.log(`❌ Ошибка загрузки ${filename}:`, error.message);
    return null;
  }
}

function testBotNodes(botData, botName) {
  console.log(`\n🤖 Тестирование бота: ${botName}`);
  console.log(`📋 Название: ${botData.name}`);
  
  const nodes = botData.configuration?.nodes || [];
  console.log(`📊 Количество узлов: ${nodes.length}`);
  
  if (nodes.length === 0) {
    console.log('⚠️ В боте нет узлов для тестирования');
    return { passed: 0, failed: 0, total: 0 };
  }

  let passed = 0;
  let failed = 0;

  nodes.forEach((node, index) => {
    try {
      console.log(`\n  📍 Узел ${index + 1}: ${node.id}`);
      console.log(`     Тип: ${node.type}`);
      
      const adaptedData = NodeDataAdapter.adaptNodeData(node.type, node);
      
      console.log(`     ✅ Адаптирован:`);
      console.log(`        Категория: ${adaptedData.category}`);
      console.log(`        Иконка: ${adaptedData.icon}`);
      console.log(`        Название: ${adaptedData.label}`);
      
      if (adaptedData.content?.text) {
        console.log(`        Превью: ${adaptedData.content.text}`);
      }
      
      if (adaptedData.content?.buttons) {
        console.log(`        Кнопки: ${adaptedData.content.buttons.length} шт.`);
      }
      
      if (adaptedData.isEntryPoint) {
        console.log(`        🚀 Точка входа: да`);
      }
      
      // Проверяем обязательные поля
      if (adaptedData.label && adaptedData.category && adaptedData.icon) {
        passed++;
      } else {
        failed++;
        console.log(`        ❌ Отсутствуют обязательные поля`);
      }
      
    } catch (error) {
      console.log(`     ❌ Ошибка адаптации: ${error.message}`);
      failed++;
    }
  });

  return { passed, failed, total: nodes.length };
}

function runIntegrationTests() {
  console.log('🧪 Запуск интеграционных тестов адаптера данных узлов...');
  console.log('📂 Тестирование с реальными данными ботов\n');

  let totalPassed = 0;
  let totalFailed = 0;
  let totalNodes = 0;

  // Тест с основным тестовым ботом
  const mainBot = loadBotData('bot_01_main_test_bot.json');
  if (mainBot) {
    const result1 = testBotNodes(mainBot, 'Основной тестовый бот');
    totalPassed += result1.passed;
    totalFailed += result1.failed;
    totalNodes += result1.total;
  }

  // Тест с визуальным тестовым ботом
  const visualBot = loadBotData('bot_test_visual_editor.json');
  if (visualBot) {
    const result2 = testBotNodes(visualBot, 'Визуальный тестовый бот');
    totalPassed += result2.passed;
    totalFailed += result2.failed;
    totalNodes += result2.total;
  }

  // Тест с UX демо ботом (если существует)
  const uxBot = loadBotData('bot_ux_demo.json');
  if (uxBot) {
    const result3 = testBotNodes(uxBot, 'UX демо бот');
    totalPassed += result3.passed;
    totalFailed += result3.failed;
    totalNodes += result3.total;
  }

  // Итоговая статистика
  console.log('\n' + '='.repeat(50));
  console.log('📊 ИТОГОВЫЕ РЕЗУЛЬТАТЫ ИНТЕГРАЦИОННОГО ТЕСТИРОВАНИЯ');
  console.log('='.repeat(50));
  console.log(`📈 Всего узлов протестировано: ${totalNodes}`);
  console.log(`✅ Успешно адаптировано: ${totalPassed}`);
  console.log(`❌ Ошибок адаптации: ${totalFailed}`);
  
  if (totalNodes > 0) {
    const successRate = Math.round((totalPassed / totalNodes) * 100);
    console.log(`📊 Процент успешности: ${successRate}%`);
    
    if (successRate >= 95) {
      console.log('\n🎉 ОТЛИЧНЫЙ РЕЗУЛЬТАТ! Адаптер работает корректно с реальными данными.');
    } else if (successRate >= 80) {
      console.log('\n✅ ХОРОШИЙ РЕЗУЛЬТАТ! Адаптер работает с большинством узлов.');
    } else {
      console.log('\n⚠️ ТРЕБУЕТСЯ ДОРАБОТКА! Много ошибок адаптации.');
    }
  } else {
    console.log('\n❌ Не удалось загрузить данные ботов для тестирования.');
  }

  return totalFailed === 0 && totalNodes > 0;
}

// Дополнительный тест: проверка всех типов узлов
function testAllNodeTypes() {
  console.log('\n🔍 ТЕСТ ПОКРЫТИЯ ТИПОВ УЗЛОВ');
  console.log('='.repeat(30));
  
  const supportedTypes = [
    'trigger-command', 'entry-point', 'webhook-trigger', 'text-trigger',
    'send_message', 'interactive-menu', 'send-photo', 'http-request',
    'text-condition', 'user-condition', 'switch-condition',
    'random_number', 'user-data', 'variable'
  ];
  
  let typesPassed = 0;
  
  supportedTypes.forEach(type => {
    try {
      const testNode = {
        id: `test_${type}`,
        type: type,
        config: { test: true },
        position: { x: 0, y: 0 }
      };
      
      const result = NodeDataAdapter.adaptNodeData(type, testNode);
      
      if (result.label && result.category && result.icon) {
        console.log(`✅ ${type}: ${result.category} - ${result.icon} - ${result.label}`);
        typesPassed++;
      } else {
        console.log(`❌ ${type}: Неполные данные`);
      }
    } catch (error) {
      console.log(`❌ ${type}: Ошибка - ${error.message}`);
    }
  });
  
  console.log(`\n📊 Поддерживается типов: ${typesPassed}/${supportedTypes.length}`);
  return typesPassed === supportedTypes.length;
}

// Запуск всех тестов
if (require.main === module) {
  const integrationSuccess = runIntegrationTests();
  const typesSuccess = testAllNodeTypes();
  
  console.log('\n' + '='.repeat(50));
  console.log('🏁 ФИНАЛЬНЫЙ РЕЗУЛЬТАТ');
  console.log('='.repeat(50));
  
  if (integrationSuccess && typesSuccess) {
    console.log('🎉 ВСЕ ТЕСТЫ ПРОШЛИ УСПЕШНО!');
    console.log('✅ Адаптер готов к интеграции с ImprovedNode');
    process.exit(0);
  } else {
    console.log('❌ ЕСТЬ ПРОБЛЕМЫ, ТРЕБУЮЩИЕ ИСПРАВЛЕНИЯ');
    process.exit(1);
  }
}

module.exports = { runIntegrationTests, testAllNodeTypes };