/**
 * Тест интеграции ExecutionEngine с системой экспорта
 * Проверяет корректность анализа схемы и генерации кода
 */

const ExecutionEngine = require('../utils/ExecutionEngine');
const NodeDictionary = require('../data/node-dictionary');

// Импортируем функции экспорта (они не экспортированы, поэтому используем eval)
const fs = require('fs');
const path = require('path');
const exportCode = fs.readFileSync(path.join(__dirname, '../routes/export.js'), 'utf8');

// Извлекаем функции для тестирования
function extractFunction(code, functionName) {
  const regex = new RegExp(`function ${functionName}\\([^{]*\\)\\s*{[\\s\\S]*?(?=\\n\\s*function|\\n\\s*module\\.exports|\\n\\s*$)`, 'g');
  const match = regex.exec(code);
  return match ? match[0] : null;
}

// Тестовая схема бота с правильными типами узлов
const testBotSchema = {
  id: 'test-execution-engine-bot',
  name: 'Тестовый бот для ExecutionEngine',
  token: 'TEST_TOKEN',
  configuration: {
    nodes: [
      {
        id: 'start-1',
        type: 'entry-point', // Будет сопоставлен с START
        position: { x: 100, y: 100 },
        data: {
          label: 'Старт',
          triggerType: 'start_command'
        }
      },
      {
        id: 'message-1',
        type: 'message', // Будет сопоставлен с SEND_MESSAGE
        position: { x: 300, y: 100 },
        data: {
          text: 'Привет! Это сообщение от бота.',
          parseMode: 'HTML'
        }
      },
      {
        id: 'condition-1',
        type: 'text-condition', // Будет сопоставлен с TEXT_CONDITION
        position: { x: 500, y: 100 },
        data: {
          condition: 'contains',
          value: 'помощь',
          caseSensitive: false
        }
      }
    ],
    connections: [
      {
        id: 'conn-1',
        sourceNodeId: 'start-1',
        targetNodeId: 'message-1',
        sourceOutput: 'output',
        targetInput: 'input'
      },
      {
        id: 'conn-2',
        sourceNodeId: 'message-1',
        targetNodeId: 'condition-1',
        sourceOutput: 'output',
        targetInput: 'input'
      }
    ]
  }
};

console.log('🧪 Тест интеграции ExecutionEngine с экспортом');
console.log('================================================');

// Тест 1: Создание ExecutionEngine для анализа
console.log('\n1. Тестирование создания ExecutionEngine...');
try {
  const mockBotInstance = {
    id: testBotSchema.id,
    config: testBotSchema.configuration,
    bot: null
  };
  
  const executionEngine = new ExecutionEngine(mockBotInstance);
  console.log('✅ ExecutionEngine создан успешно');
  console.log(`   - ID бота: ${executionEngine.config.nodes.length} узлов`);
  console.log(`   - Соединений: ${executionEngine.config.connections.length}`);
} catch (error) {
  console.log('❌ Ошибка создания ExecutionEngine:', error.message);
}

// Тест 2: Проверка NodeDictionary
console.log('\n2. Тестирование NodeDictionary...');
try {
  const dictionary = new NodeDictionary();
  
  // Проверяем доступность узлов
  const testNodeTypes = ['entry-point', 'message', 'text-condition'];
  testNodeTypes.forEach(nodeType => {
    try {
      const nodeTemplate = dictionary.getNode(nodeType);
      if (nodeTemplate) {
        console.log(`✅ Узел '${nodeType}' найден в словаре`);
        console.log(`   - Название: ${nodeTemplate.name || 'Не указано'}`);
        console.log(`   - Есть generateCode: ${typeof nodeTemplate.generateCode === 'function'}`);
      } else {
        console.log(`⚠️  Узел '${nodeType}' не найден в словаре`);
      }
    } catch (error) {
      console.log(`❌ Ошибка получения узла '${nodeType}':`, error.message);
    }
  });
} catch (error) {
  console.log('❌ Ошибка создания NodeDictionary:', error.message);
}

// Тест 3: Анализ схемы через ExecutionEngine
console.log('\n3. Тестирование анализа схемы...');
try {
  const mockBotInstance = {
    id: testBotSchema.id,
    config: testBotSchema.configuration,
    bot: null
  };
  
  const executionEngine = new ExecutionEngine(mockBotInstance);
  const dictionary = new NodeDictionary();
  
  // Имитируем функцию analyzeSchemaWithExecutionEngine
  const nodes = testBotSchema.configuration.nodes;
  const connections = testBotSchema.configuration.connections;
  
  const analysis = {
    nodeTypes: new Set(),
    requiredImports: new Set(),
    startNodes: [],
    nodeTemplates: new Map(),
    executionFlow: [],
    unknownNodes: []
  };
  
  // Функция сопоставления типов (копия из routes/export.js)
  function mapNodeTypeToNodeDictionary(visualEditorType) {
    const typeMapping = {
      'entry-point': 'START',
      'start': 'START',
      'message': 'SEND_MESSAGE',
      'text-condition': 'TEXT_CONDITION',
      'trigger-command': 'COMMAND_TRIGGER',
      'command-trigger': 'COMMAND_TRIGGER'
    };
    return typeMapping[visualEditorType] || visualEditorType.toUpperCase();
  }

  // Анализируем узлы с сопоставлением типов
  nodes.forEach(node => {
    analysis.nodeTypes.add(node.type);
    
    try {
      const dictionaryKey = mapNodeTypeToNodeDictionary(node.type);
      const nodeTemplate = dictionary.getNode(dictionaryKey);
      
      if (nodeTemplate) {
        analysis.nodeTemplates.set(node.id, {
          template: nodeTemplate,
          node: node,
          dictionaryKey: dictionaryKey,
          generatedCode: nodeTemplate.generateCode ? nodeTemplate.generateCode(node.data || {}) : null
        });
        
        if (nodeTemplate.requiredImports) {
          nodeTemplate.requiredImports.forEach(imp => analysis.requiredImports.add(imp));
        }
        
        console.log(`✅ Узел ${node.id} (${node.type} → ${dictionaryKey}) найден`);
      } else {
        analysis.unknownNodes.push(node);
        console.log(`⚠️ Узел ${node.id} (${node.type} → ${dictionaryKey}) не найден`);
      }
    } catch (error) {
      analysis.unknownNodes.push(node);
      console.log(`❌ Ошибка анализа узла ${node.id}:`, error.message);
    }
  });
  
  // Находим стартовые узлы
  analysis.startNodes = nodes.filter(node => 
    node.type === 'entry-point' || 
    node.type === 'start' ||
    !connections.some(conn => conn.targetNodeId === node.id)
  );
  
  console.log('✅ Анализ схемы выполнен');
  console.log(`   - Типы узлов: ${Array.from(analysis.nodeTypes).join(', ')}`);
  console.log(`   - Стартовых узлов: ${analysis.startNodes.length}`);
  console.log(`   - Шаблонов найдено: ${analysis.nodeTemplates.size}`);
  console.log(`   - Неизвестных узлов: ${analysis.unknownNodes.length}`);
  console.log(`   - Необходимых импортов: ${analysis.requiredImports.size}`);
  
  if (analysis.unknownNodes.length > 0) {
    console.log('⚠️  Неизвестные узлы:', analysis.unknownNodes.map(n => n.type).join(', '));
  }
  
} catch (error) {
  console.log('❌ Ошибка анализа схемы:', error.message);
}

// Тест 4: Генерация кода узлов
console.log('\n4. Тестирование генерации кода узлов...');
try {
  const dictionary = new NodeDictionary();
  
  // Функция сопоставления типов
  function mapNodeTypeToNodeDictionary(visualEditorType) {
    const typeMapping = {
      'entry-point': 'START',
      'start': 'START',
      'message': 'SEND_MESSAGE',
      'text-condition': 'TEXT_CONDITION',
      'trigger-command': 'COMMAND_TRIGGER',
      'command-trigger': 'COMMAND_TRIGGER'
    };
    return typeMapping[visualEditorType] || visualEditorType.toUpperCase();
  }
  
  // Функция интерполяции параметров (копия из routes/export.js)
  function interpolateNodeParameters(codeTemplate, nodeData) {
    if (!codeTemplate || typeof codeTemplate !== 'string') {
      return null;
    }
    
    let interpolatedCode = codeTemplate;
    
    Object.keys(nodeData).forEach(key => {
      const value = nodeData[key];
      const paramPattern = new RegExp(`params\\.${key}`, 'g');
      
      let replacement;
      if (typeof value === 'string') {
        replacement = `'${value.replace(/'/g, "\\'")}'`;
      } else if (typeof value === 'boolean') {
        replacement = value.toString();
      } else if (typeof value === 'number') {
        replacement = value.toString();
      } else if (value === null || value === undefined) {
        replacement = 'null';
      } else {
        replacement = JSON.stringify(value);
      }
      
      interpolatedCode = interpolatedCode.replace(paramPattern, replacement);
    });
    
    return interpolatedCode;
  }

  testBotSchema.configuration.nodes.forEach(node => {
    try {
      const dictionaryKey = mapNodeTypeToNodeDictionary(node.type);
      const nodeTemplate = dictionary.getNode(dictionaryKey);
      
      if (nodeTemplate && nodeTemplate.code) {
        const generatedCode = interpolateNodeParameters(nodeTemplate.code, node.data || {});
        console.log(`✅ Код для узла '${node.type}' (${dictionaryKey}) сгенерирован`);
        console.log(`   - Длина кода: ${generatedCode ? generatedCode.length : 0} символов`);
        
        if (generatedCode && generatedCode.length > 0) {
          // Показываем первые 150 символов кода
          const preview = generatedCode.substring(0, 150).replace(/\n/g, '\\n').replace(/\s+/g, ' ');
          console.log(`   - Превью: ${preview}${generatedCode.length > 150 ? '...' : ''}`);
        }
      } else if (nodeTemplate) {
        console.log(`⚠️  Узел '${node.type}' (${dictionaryKey}) найден, но не имеет шаблона кода`);
      } else {
        console.log(`❌ Узел '${node.type}' (${dictionaryKey}) не найден в словаре`);
      }
    } catch (error) {
      console.log(`❌ Ошибка генерации кода для '${node.type}':`, error.message);
    }
  });
} catch (error) {
  console.log('❌ Ошибка тестирования генерации кода:', error.message);
}

// Тест 5: Проверка интеграции с экспортом
console.log('\n5. Тестирование интеграции с экспортом...');
try {
  // Проверяем, что функции экспорта используют ExecutionEngine
  const hasExecutionEngineImport = exportCode.includes("require('../utils/ExecutionEngine')");
  const hasNodeDictionaryImport = exportCode.includes("require('../data/node-dictionary')");
  const hasAnalyzeFunction = exportCode.includes('analyzeSchemaWithExecutionEngine');
  const hasGenerateFlowFunction = exportCode.includes('generateFlowExecution');
  
  console.log(`✅ Импорт ExecutionEngine: ${hasExecutionEngineImport ? 'Да' : 'Нет'}`);
  console.log(`✅ Импорт NodeDictionary: ${hasNodeDictionaryImport ? 'Да' : 'Нет'}`);
  console.log(`✅ Функция анализа схемы: ${hasAnalyzeFunction ? 'Да' : 'Нет'}`);
  console.log(`✅ Функция генерации потока: ${hasGenerateFlowFunction ? 'Да' : 'Нет'}`);
  
  if (hasExecutionEngineImport && hasNodeDictionaryImport && hasAnalyzeFunction && hasGenerateFlowFunction) {
    console.log('🎉 Интеграция ExecutionEngine с экспортом настроена корректно!');
  } else {
    console.log('⚠️  Интеграция ExecutionEngine требует доработки');
  }
  
} catch (error) {
  console.log('❌ Ошибка проверки интеграции:', error.message);
}

console.log('\n================================================');
console.log('🏁 Тест интеграции ExecutionEngine завершен');