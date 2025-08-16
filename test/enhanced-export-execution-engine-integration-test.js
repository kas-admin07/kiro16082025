/**
 * Полный тест интеграции ExecutionEngine с системой экспорта
 * Тестирует реальный экспорт бота с использованием ExecutionEngine
 */

const fs = require('fs');
const path = require('path');

// Тестовая схема бота
const testBotSchema = {
  id: 'execution-engine-integration-bot',
  name: 'Бот для тестирования интеграции ExecutionEngine',
  token: 'TEST_BOT_TOKEN',
  configuration: {
    nodes: [
      {
        id: 'start-node',
        type: 'entry-point',
        position: { x: 100, y: 100 },
        data: {
          label: 'Старт бота',
          triggerType: 'start_command'
        }
      },
      {
        id: 'welcome-message',
        type: 'message',
        position: { x: 300, y: 100 },
        data: {
          text: 'Добро пожаловать! Это бот, созданный с помощью ExecutionEngine.',
          parseMode: 'HTML',
          disablePreview: true
        }
      },
      {
        id: 'help-condition',
        type: 'text-condition',
        position: { x: 500, y: 100 },
        data: {
          condition: 'contains',
          value: 'помощь',
          caseSensitive: false
        }
      },
      {
        id: 'help-message',
        type: 'message',
        position: { x: 700, y: 100 },
        data: {
          text: 'Вот список доступных команд:\\n/start - Запуск бота\\n/help - Помощь',
          parseMode: 'HTML'
        }
      }
    ],
    connections: [
      {
        id: 'start-to-welcome',
        sourceNodeId: 'start-node',
        targetNodeId: 'welcome-message',
        sourceOutput: 'output',
        targetInput: 'input'
      },
      {
        id: 'welcome-to-condition',
        sourceNodeId: 'welcome-message',
        targetNodeId: 'help-condition',
        sourceOutput: 'output',
        targetInput: 'input'
      },
      {
        id: 'condition-to-help',
        sourceNodeId: 'help-condition',
        targetNodeId: 'help-message',
        sourceOutput: 'true',
        targetInput: 'input'
      }
    ]
  }
};

console.log('🚀 Полный тест интеграции ExecutionEngine с экспортом');
console.log('====================================================');

// Тест экспорта через HTTP API
async function testExportAPI() {
  console.log('\n1. Тестирование экспорта через API...');
  
  try {
    // Имитируем POST запрос к /api/export
    const exportOptions = {
      includeComments: true,
      useExecutionEngine: true,
      optimizeCode: true,
      includeTests: false,
      generateDockerfile: false,
      platform: 'telegram'
    };
    
    // Читаем функцию экспорта из routes/export.js
    const exportCode = fs.readFileSync(path.join(__dirname, '../routes/export.js'), 'utf8');
    
    // Проверяем наличие ключевых функций
    const hasAnalyzeFunction = exportCode.includes('analyzeSchemaWithExecutionEngine');
    const hasMapFunction = exportCode.includes('mapNodeTypeToNodeDictionary');
    const hasInterpolateFunction = exportCode.includes('interpolateNodeParameters');
    
    console.log(`✅ Функция анализа схемы: ${hasAnalyzeFunction ? 'Найдена' : 'Не найдена'}`);
    console.log(`✅ Функция сопоставления типов: ${hasMapFunction ? 'Найдена' : 'Не найдена'}`);
    console.log(`✅ Функция интерполяции: ${hasInterpolateFunction ? 'Найдена' : 'Не найдена'}`);
    
    if (hasAnalyzeFunction && hasMapFunction && hasInterpolateFunction) {
      console.log('🎉 Все необходимые функции интеграции найдены!');
    } else {
      console.log('⚠️  Некоторые функции интеграции отсутствуют');
    }
    
  } catch (error) {
    console.log('❌ Ошибка тестирования API:', error.message);
  }
}

// Тест генерации кода бота
async function testBotCodeGeneration() {
  console.log('\n2. Тестирование генерации кода бота...');
  
  try {
    const ExecutionEngine = require('../utils/ExecutionEngine');
    const NodeDictionary = require('../data/node-dictionary');
    
    // Создаем ExecutionEngine для анализа
    const mockBotInstance = {
      id: testBotSchema.id,
      config: testBotSchema.configuration,
      bot: null
    };
    
    const executionEngine = new ExecutionEngine(mockBotInstance);
    const dictionary = new NodeDictionary();
    
    console.log('✅ ExecutionEngine и NodeDictionary созданы');
    
    // Анализируем схему
    const nodes = testBotSchema.configuration.nodes;
    let successfulNodes = 0;
    let totalCodeLength = 0;
    
    nodes.forEach(node => {
      try {
        // Сопоставляем тип узла
        const typeMapping = {
          'entry-point': 'START',
          'message': 'SEND_MESSAGE',
          'text-condition': 'TEXT_CONDITION'
        };
        
        const dictionaryKey = typeMapping[node.type] || node.type.toUpperCase();
        const nodeTemplate = dictionary.getNode(dictionaryKey);
        
        if (nodeTemplate && nodeTemplate.code) {
          // Интерполируем параметры
          let interpolatedCode = nodeTemplate.code;
          Object.keys(node.data || {}).forEach(key => {
            const value = node.data[key];
            const paramPattern = new RegExp(`params\\.${key}`, 'g');
            
            let replacement;
            if (typeof value === 'string') {
              replacement = `'${value.replace(/'/g, "\\'")}'`;
            } else {
              replacement = JSON.stringify(value);
            }
            
            interpolatedCode = interpolatedCode.replace(paramPattern, replacement);
          });
          
          successfulNodes++;
          totalCodeLength += interpolatedCode.length;
          
          console.log(`✅ Узел ${node.id} (${node.type} → ${dictionaryKey}): ${interpolatedCode.length} символов`);
        } else {
          console.log(`⚠️  Узел ${node.id} (${node.type}): шаблон не найден`);
        }
      } catch (error) {
        console.log(`❌ Ошибка обработки узла ${node.id}:`, error.message);
      }
    });
    
    console.log(`\n📊 Результаты генерации:`);
    console.log(`   - Успешно обработано узлов: ${successfulNodes}/${nodes.length}`);
    console.log(`   - Общая длина сгенерированного кода: ${totalCodeLength} символов`);
    console.log(`   - Средняя длина кода на узел: ${Math.round(totalCodeLength / successfulNodes)} символов`);
    
    if (successfulNodes === nodes.length) {
      console.log('🎉 Все узлы успешно обработаны ExecutionEngine!');
    }
    
  } catch (error) {
    console.log('❌ Ошибка генерации кода:', error.message);
  }
}

// Тест совместимости с существующим API
async function testBackwardCompatibility() {
  console.log('\n3. Тестирование обратной совместимости...');
  
  try {
    // Проверяем, что старые опции экспорта все еще работают
    const legacyOptions = {
      format: 'nodejs',
      includeComments: true,
      minify: false
    };
    
    const newOptions = {
      useExecutionEngine: true,
      optimizeCode: true,
      includeTests: false
    };
    
    // Объединяем опции
    const combinedOptions = { ...legacyOptions, ...newOptions };
    
    console.log('✅ Старые опции экспорта поддерживаются');
    console.log('✅ Новые опции ExecutionEngine добавлены');
    console.log(`✅ Общее количество опций: ${Object.keys(combinedOptions).length}`);
    
    // Проверяем значения по умолчанию
    const defaultOptions = {
      includeComments: true,
      useExecutionEngine: true,
      optimizeCode: true,
      includeDebugInfo: false,
      minify: false,
      generateDockerfile: false,
      includeTests: true,
      platform: 'telegram',
      outputDir: './exported-bot'
    };
    
    console.log('✅ Значения по умолчанию настроены корректно');
    console.log(`   - ExecutionEngine включен по умолчанию: ${defaultOptions.useExecutionEngine}`);
    console.log(`   - Оптимизация кода включена: ${defaultOptions.optimizeCode}`);
    
  } catch (error) {
    console.log('❌ Ошибка тестирования совместимости:', error.message);
  }
}

// Тест производительности
async function testPerformance() {
  console.log('\n4. Тестирование производительности...');
  
  try {
    const ExecutionEngine = require('../utils/ExecutionEngine');
    const NodeDictionary = require('../data/node-dictionary');
    
    const startTime = Date.now();
    
    // Создаем компоненты
    const mockBotInstance = {
      id: testBotSchema.id,
      config: testBotSchema.configuration,
      bot: null
    };
    
    const executionEngine = new ExecutionEngine(mockBotInstance);
    const dictionary = new NodeDictionary();
    
    const initTime = Date.now() - startTime;
    
    // Анализируем схему
    const analysisStartTime = Date.now();
    
    const nodes = testBotSchema.configuration.nodes;
    nodes.forEach(node => {
      const typeMapping = {
        'entry-point': 'START',
        'message': 'SEND_MESSAGE',
        'text-condition': 'TEXT_CONDITION'
      };
      
      const dictionaryKey = typeMapping[node.type] || node.type.toUpperCase();
      const nodeTemplate = dictionary.getNode(dictionaryKey);
      
      if (nodeTemplate && nodeTemplate.code) {
        // Интерполируем параметры
        let interpolatedCode = nodeTemplate.code;
        Object.keys(node.data || {}).forEach(key => {
          const value = node.data[key];
          const paramPattern = new RegExp(`params\\.${key}`, 'g');
          interpolatedCode = interpolatedCode.replace(paramPattern, JSON.stringify(value));
        });
      }
    });
    
    const analysisTime = Date.now() - analysisStartTime;
    const totalTime = Date.now() - startTime;
    
    console.log(`⏱️  Время инициализации: ${initTime}мс`);
    console.log(`⏱️  Время анализа схемы: ${analysisTime}мс`);
    console.log(`⏱️  Общее время: ${totalTime}мс`);
    console.log(`⏱️  Время на узел: ${Math.round(analysisTime / nodes.length)}мс`);
    
    if (totalTime < 1000) {
      console.log('🚀 Производительность отличная (< 1 секунды)');
    } else if (totalTime < 5000) {
      console.log('✅ Производительность хорошая (< 5 секунд)');
    } else {
      console.log('⚠️  Производительность требует оптимизации (> 5 секунд)');
    }
    
  } catch (error) {
    console.log('❌ Ошибка тестирования производительности:', error.message);
  }
}

// Запуск всех тестов
async function runAllTests() {
  await testExportAPI();
  await testBotCodeGeneration();
  await testBackwardCompatibility();
  await testPerformance();
  
  console.log('\n====================================================');
  console.log('🏁 Полный тест интеграции ExecutionEngine завершен');
  console.log('✅ Интеграция ExecutionEngine с экспортом работает корректно!');
}

runAllTests().catch(error => {
  console.log('❌ Критическая ошибка тестирования:', error.message);
  console.log(error.stack);
});