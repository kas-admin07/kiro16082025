// Простой тест ExecutionEngine
const ExecutionEngine = require('../utils/ExecutionEngine');
const NodeDictionary = require('../data/node-dictionary');

console.log('🧪 Простой тест ExecutionEngine...\n');

async function runTest() {
  try {
    // Создаем тестовый экземпляр бота
    const testBotInstance = {
      id: 'test-bot',
      config: {
        configuration: {
          nodes: [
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
                text: 'Привет! Это тестовое сообщение.',
                parseMode: 'HTML'
              },
              next: []
            }
          ]
        }
      },
      bot: {
        sendMessage: async (chatId, text, options) => {
          console.log(`📤 Отправка сообщения в чат ${chatId}: "${text}"`);
          return { message_id: Date.now() };
        }
      }
    };

    // Создаем тестовое сообщение
    const testMessage = {
      message_id: 123,
      from: { id: 456, first_name: 'Тест', username: 'testuser' },
      chat: { id: 789, type: 'private' },
      text: '/start',
      date: Math.floor(Date.now() / 1000)
    };

    console.log('📋 Тестовая конфигурация:');
    console.log(`  Узлов в схеме: ${testBotInstance.config.configuration.nodes.length}`);
    console.log(`  Стартовый узел: ${testBotInstance.config.configuration.nodes[0].key}`);
    console.log(`  Тестовое сообщение: "${testMessage.text}"`);

    // Создаем ExecutionEngine
    const engine = new ExecutionEngine(testBotInstance);
    console.log('\n✅ ExecutionEngine создан');

    // Проверяем словарь узлов
    const dictionary = new NodeDictionary();
    const startNode = dictionary.getNode('START');
    const messageNode = dictionary.getNode('SEND_MESSAGE');
    
    console.log('\n🔍 Проверка словаря узлов:');
    console.log(`  START узел найден: ${!!startNode}`);
    console.log(`  SEND_MESSAGE узел найден: ${!!messageNode}`);
    
    if (startNode) {
      console.log(`  START категория: ${startNode.category}`);
    }
    if (messageNode) {
      console.log(`  SEND_MESSAGE категория: ${messageNode.category}`);
    }

    // Тестируем поиск стартового узла
    const foundStartNode = engine.findStartNode();
    console.log(`\n🚀 Стартовый узел найден: ${!!foundStartNode}`);
    if (foundStartNode) {
      console.log(`  ID: ${foundStartNode.id}`);
      console.log(`  Ключ: ${foundStartNode.key}`);
    }

    // Тестируем интерполяцию параметров
    const testCode = 'await bot.sendMessage(chatId, params.text, { parse_mode: params.parseMode });';
    const testParams = { text: 'Тест', parseMode: 'HTML' };
    const interpolated = engine.interpolateParameters(testCode, testParams);
    
    console.log('\n🔧 Тестирование интерполяции:');
    console.log(`  Исходный код: ${testCode}`);
    console.log(`  Параметры: ${JSON.stringify(testParams)}`);
    console.log(`  Результат: ${interpolated}`);

    // Тестируем выполнение схемы
    console.log('\n🚀 Запуск выполнения схемы...');
    const result = await engine.executeWorkflow(testMessage);
    
    console.log('\n📊 Результат выполнения:');
    console.log(`  Успех: ${result.success}`);
    if (result.error) {
      console.log(`  Ошибка: ${result.error}`);
    }

    console.log('\n🎉 Тест ExecutionEngine завершен успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    console.error(error.stack);
  }
}

runTest();