// Тест системы валидации схемы бота для улучшенного экспорта
console.log('🧪 Тестирование системы валидации схемы бота...\n');

const path = require('path');
const fs = require('fs');

async function testBotSchemaValidation() {
  try {
    // Импортируем функцию валидации
    const exportPath = path.join(__dirname, '..', 'routes', 'export.js');
    
    // Очищаем кэш и импортируем
    delete require.cache[require.resolve(exportPath)];
    const exportModule = require(exportPath);
    
    // Получаем функцию валидации через eval (так как она не экспортируется)
    const exportCode = fs.readFileSync(exportPath, 'utf8');
    const validateBotSchemaMatch = exportCode.match(/function validateBotSchema\([\s\S]*?\n}/);
    
    if (!validateBotSchemaMatch) {
      console.error('❌ Функция validateBotSchema не найдена');
      return;
    }
    
    // Создаем функцию валидации
    const NodeDictionary = require('../data/node-dictionary');
    
    // Создаем изолированную функцию валидации
    const validateBotSchemaCode = validateBotSchemaMatch[0];
    const validateBotSchema = new Function('NodeDictionary', `
      ${validateBotSchemaCode}
      return validateBotSchema;
    `)(NodeDictionary);
    
    console.log('✅ Функция валидации загружена');
    
    // Тест 1: Валидная схема
    console.log('\\n📋 Тест 1: Валидная схема бота');
    const validSchema = {
      id: 'test_bot',
      name: 'Тестовый бот',
      token: 'test_token',
      configuration: {
        nodes: [
          {
            id: 'start_node',
            type: 'entry-point',
            position: { x: 100, y: 100 },
            config: {
              triggerType: 'start_command',
              description: 'Стартовый узел'
            }
          },
          {
            id: 'message_node',
            type: 'send_message',
            position: { x: 300, y: 100 },
            config: {
              text: 'Привет!',
              parse_mode: 'HTML'
            }
          }
        ],
        connections: [
          {
            id: 'conn_1',
            sourceNodeId: 'start_node',
            targetNodeId: 'message_node',
            sourceOutput: 'output',
            targetInput: 'input'
          }
        ],
        variables: {},
        settings: {}
      }
    };
    
    const validResult = validateBotSchema(validSchema);
    console.log(`  Результат: ${validResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
    console.log(`  Ошибок: ${validResult.errors.length}`);
    console.log(`  Предупреждений: ${validResult.warnings.length}`);
    console.log(`  Узлов: ${validResult.stats.nodeCount}`);
    console.log(`  Связей: ${validResult.stats.connectionCount}`);
    
    if (validResult.errors.length > 0) {
      console.log('  Ошибки:', validResult.errors);
    }
    
    // Тест 2: Схема без узлов
    console.log('\\n📋 Тест 2: Схема без узлов');
    const noNodesSchema = {
      id: 'test_bot',
      name: 'Тестовый бот',
      configuration: {
        nodes: [],
        connections: []
      }
    };
    
    const noNodesResult = validateBotSchema(noNodesSchema);
    console.log(`  Результат: ${noNodesResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
    console.log(`  Ошибок: ${noNodesResult.errors.length}`);
    if (noNodesResult.errors.length > 0) {
      console.log('  Ошибки:', noNodesResult.errors);
    }
    
    // Тест 3: Схема без стартового узла
    console.log('\\n📋 Тест 3: Схема без стартового узла');
    const noStartSchema = {
      id: 'test_bot',
      name: 'Тестовый бот',
      configuration: {
        nodes: [
          {
            id: 'message_node',
            type: 'send_message',
            position: { x: 300, y: 100 },
            config: {
              text: 'Привет!'
            }
          }
        ],
        connections: []
      }
    };
    
    const noStartResult = validateBotSchema(noStartSchema);
    console.log(`  Результат: ${noStartResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
    console.log(`  Ошибок: ${noStartResult.errors.length}`);
    if (noStartResult.errors.length > 0) {
      console.log('  Ошибки:', noStartResult.errors);
    }
    
    // Тест 4: Схема с дублирующимися ID
    console.log('\\n📋 Тест 4: Схема с дублирующимися ID узлов');
    const duplicateIdSchema = {
      id: 'test_bot',
      name: 'Тестовый бот',
      configuration: {
        nodes: [
          {
            id: 'duplicate_node',
            type: 'entry-point',
            position: { x: 100, y: 100 },
            config: { triggerType: 'start_command' }
          },
          {
            id: 'duplicate_node',
            type: 'send_message',
            position: { x: 300, y: 100 },
            config: { text: 'Привет!' }
          }
        ],
        connections: []
      }
    };
    
    const duplicateResult = validateBotSchema(duplicateIdSchema);
    console.log(`  Результат: ${duplicateResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
    console.log(`  Ошибок: ${duplicateResult.errors.length}`);
    if (duplicateResult.errors.length > 0) {
      console.log('  Ошибки:', duplicateResult.errors);
    }
    
    // Тест 5: Схема с несуществующими связями
    console.log('\\n📋 Тест 5: Схема с несуществующими связями');
    const invalidConnectionSchema = {
      id: 'test_bot',
      name: 'Тестовый бот',
      configuration: {
        nodes: [
          {
            id: 'start_node',
            type: 'entry-point',
            position: { x: 100, y: 100 },
            config: { triggerType: 'start_command' }
          }
        ],
        connections: [
          {
            id: 'invalid_conn',
            sourceNodeId: 'start_node',
            targetNodeId: 'nonexistent_node',
            sourceOutput: 'output',
            targetInput: 'input'
          }
        ]
      }
    };
    
    const invalidConnResult = validateBotSchema(invalidConnectionSchema);
    console.log(`  Результат: ${invalidConnResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
    console.log(`  Ошибок: ${invalidConnResult.errors.length}`);
    if (invalidConnResult.errors.length > 0) {
      console.log('  Ошибки:', invalidConnResult.errors);
    }
    
    // Тест 6: Пустая схема
    console.log('\\n📋 Тест 6: Пустая схема');
    const emptyResult = validateBotSchema(null);
    console.log(`  Результат: ${emptyResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
    console.log(`  Ошибок: ${emptyResult.errors.length}`);
    if (emptyResult.errors.length > 0) {
      console.log('  Ошибки:', emptyResult.errors);
    }
    
    // Тест 7: Реальная схема бота
    console.log('\\n📋 Тест 7: Реальная схема бота');
    const realBotPath = path.join(__dirname, '..', 'data', 'bots', 'bot_01_main_test_bot.json');
    if (fs.existsSync(realBotPath)) {
      const realBotData = JSON.parse(fs.readFileSync(realBotPath, 'utf8'));
      const realResult = validateBotSchema(realBotData);
      console.log(`  Результат: ${realResult.isValid ? '✅ Валидна' : '❌ Невалидна'}`);
      console.log(`  Ошибок: ${realResult.errors.length}`);
      console.log(`  Предупреждений: ${realResult.warnings.length}`);
      console.log(`  Узлов: ${realResult.stats.nodeCount}`);
      console.log(`  Связей: ${realResult.stats.connectionCount}`);
      console.log(`  Типы узлов: ${realResult.stats.nodeTypes.join(', ')}`);
      
      if (realResult.errors.length > 0) {
        console.log('  Ошибки:', realResult.errors);
      }
      if (realResult.warnings.length > 0) {
        console.log('  Предупреждения:', realResult.warnings);
      }
    } else {
      console.log('  ⚠️ Реальный бот не найден');
    }
    
    console.log('\\n✅ Тестирование валидации завершено успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании валидации:', error.message);
    console.error(error.stack);
  }
}

// Запускаем тест
testBotSchemaValidation();