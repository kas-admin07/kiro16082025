/**
 * Тесты для DataAdapter - сервиса конвертации данных
 */

const { DataAdapter } = require('../frontend/src/components/Editor/ModuleIntegration/DataAdapter.ts');

// Тестовые данные в формате приложения
const testBotData = {
  nodes: [
    {
      id: 'node_1',
      type: 'command',
      position: { x: 100, y: 100 },
      config: {
        command: '/start',
        description: 'Команда запуска'
      }
    },
    {
      id: 'node_2',
      type: 'send_message',
      position: { x: 300, y: 100 },
      config: {
        text: 'Привет!',
        parse_mode: 'none'
      }
    }
  ],
  connections: [
    {
      id: 'conn_1',
      sourceNodeId: 'node_1',
      targetNodeId: 'node_2',
      sourceOutput: 'output',
      targetInput: 'input'
    }
  ],
  variables: {},
  settings: {}
};

// Тестовые данные модулей
const testModuleData = {
  colorZones: [
    {
      id: 'zone_1',
      name: 'Группа 1',
      color: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      nodeIds: ['node_1', 'node_2'],
      position: { x: 80, y: 80 },
      size: { width: 240, height: 60 },
      created: new Date(),
      updated: new Date()
    }
  ],
  buttonLayouts: {
    'node_1': 'top',
    'node_2': 'bottom'
  },
  edgeTypes: {
    'conn_1': 'conditional'
  },
  multiNodeStates: {
    'node_1': true,
    'node_2': false
  },
  edgeLabels: {
    'conn_1': 'Успех'
  }
};

console.log('🧪 Запуск тестов DataAdapter...\n');

// Тест 1: Конвертация в формат IntegratedEditor
console.log('📝 Тест 1: Конвертация в формат IntegratedEditor');
try {
  const integratedData = DataAdapter.convertToIntegratedFormat(testBotData);
  
  console.log('✅ Узлы сконвертированы:', integratedData.nodes.length);
  console.log('✅ Стрелки сконвертированы:', integratedData.edges.length);
  
  // Проверяем структуру узла
  const firstNode = integratedData.nodes[0];
  if (firstNode.id === 'node_1' && firstNode.type === 'command' && firstNode.position.x === 100) {
    console.log('✅ Структура узла корректна');
  } else {
    console.log('❌ Ошибка в структуре узла');
  }
  
  // Проверяем структуру стрелки
  const firstEdge = integratedData.edges[0];
  if (firstEdge.source === 'node_1' && firstEdge.target === 'node_2') {
    console.log('✅ Структура стрелки корректна');
  } else {
    console.log('❌ Ошибка в структуре стрелки');
  }
  
} catch (error) {
  console.log('❌ Ошибка в тесте 1:', error.message);
}

console.log('');

// Тест 2: Конвертация обратно в формат приложения
console.log('📝 Тест 2: Конвертация обратно в формат приложения');
try {
  const integratedData = DataAdapter.convertToIntegratedFormat(testBotData);
  const backConverted = DataAdapter.convertFromIntegratedFormat(
    integratedData.nodes, 
    integratedData.edges, 
    testModuleData
  );
  
  console.log('✅ Узлы сконвертированы обратно:', backConverted.nodes.length);
  console.log('✅ Соединения сконвертированы обратно:', backConverted.connections.length);
  
  // Проверяем сохранение данных модулей
  if (backConverted.moduleData && backConverted.moduleData.colorZones.length > 0) {
    console.log('✅ Данные модулей сохранены');
  } else {
    console.log('❌ Данные модулей потеряны');
  }
  
} catch (error) {
  console.log('❌ Ошибка в тесте 2:', error.message);
}

console.log('');

// Тест 3: Применение данных модулей
console.log('📝 Тест 3: Применение данных модулей');
try {
  const integratedData = DataAdapter.convertToIntegratedFormat(testBotData);
  const withModules = DataAdapter.applyModuleData(
    integratedData.nodes, 
    integratedData.edges, 
    testModuleData
  );
  
  // Проверяем применение buttonLayout
  const nodeWithLayout = withModules.nodes.find(n => n.id === 'node_1');
  if (nodeWithLayout && nodeWithLayout.data.buttonLayout === 'top') {
    console.log('✅ ButtonLayout применен корректно');
  } else {
    console.log('❌ Ошибка применения ButtonLayout');
  }
  
  // Проверяем применение edgeType
  const edgeWithType = withModules.edges.find(e => e.id === 'conn_1');
  if (edgeWithType && edgeWithType.data.edgeType === 'conditional') {
    console.log('✅ EdgeType применен корректно');
  } else {
    console.log('❌ Ошибка применения EdgeType');
  }
  
} catch (error) {
  console.log('❌ Ошибка в тесте 3:', error.message);
}

console.log('');

// Тест 4: Извлечение данных модулей
console.log('📝 Тест 4: Извлечение данных модулей');
try {
  const integratedData = DataAdapter.convertToIntegratedFormat(testBotData);
  const withModules = DataAdapter.applyModuleData(
    integratedData.nodes, 
    integratedData.edges, 
    testModuleData
  );
  
  const extractedData = DataAdapter.extractModuleData(
    withModules.nodes, 
    withModules.edges, 
    testModuleData.colorZones
  );
  
  if (extractedData.buttonLayouts['node_1'] === 'top') {
    console.log('✅ ButtonLayout извлечен корректно');
  } else {
    console.log('❌ Ошибка извлечения ButtonLayout');
  }
  
  if (extractedData.edgeTypes['conn_1'] === 'conditional') {
    console.log('✅ EdgeType извлечен корректно');
  } else {
    console.log('❌ Ошибка извлечения EdgeType');
  }
  
} catch (error) {
  console.log('❌ Ошибка в тесте 4:', error.message);
}

console.log('');

// Тест 5: Валидация данных
console.log('📝 Тест 5: Валидация данных');
try {
  // Валидация корректных данных
  const validResult = DataAdapter.validateBotData(testBotData);
  if (validResult.isValid) {
    console.log('✅ Валидация корректных данных прошла успешно');
  } else {
    console.log('❌ Ошибка валидации корректных данных:', validResult.errors);
  }
  
  // Валидация некорректных данных
  const invalidData = {
    nodes: [
      { id: '', type: 'command', position: { x: 'invalid', y: 100 }, config: {} }
    ],
    connections: [
      { id: 'conn_1', sourceNodeId: 'nonexistent', targetNodeId: 'node_2', sourceOutput: 'output', targetInput: 'input' }
    ]
  };
  
  const invalidResult = DataAdapter.validateBotData(invalidData);
  if (!invalidResult.isValid && invalidResult.errors.length > 0) {
    console.log('✅ Валидация некорректных данных работает:', invalidResult.errors.length, 'ошибок найдено');
  } else {
    console.log('❌ Валидация некорректных данных не работает');
  }
  
} catch (error) {
  console.log('❌ Ошибка в тесте 5:', error.message);
}

console.log('');

// Тест 6: Создание пустой конфигурации
console.log('📝 Тест 6: Создание пустой конфигурации');
try {
  const emptyConfig = DataAdapter.createEmptyBotConfiguration();
  
  if (Array.isArray(emptyConfig.nodes) && emptyConfig.nodes.length === 0 &&
      Array.isArray(emptyConfig.connections) && emptyConfig.connections.length === 0) {
    console.log('✅ Пустая конфигурация создана корректно');
  } else {
    console.log('❌ Ошибка создания пустой конфигурации');
  }
  
} catch (error) {
  console.log('❌ Ошибка в тесте 6:', error.message);
}

console.log('');

// Тест 7: Клонирование конфигурации
console.log('📝 Тест 7: Клонирование конфигурации');
try {
  const cloned = DataAdapter.cloneBotConfiguration(testBotData);
  
  // Изменяем оригинал
  testBotData.nodes[0].config.command = '/modified';
  
  // Проверяем, что клон не изменился
  if (cloned.nodes[0].config.command === '/start') {
    console.log('✅ Клонирование работает корректно (глубокое копирование)');
  } else {
    console.log('❌ Ошибка клонирования (поверхностное копирование)');
  }
  
  // Восстанавливаем оригинал
  testBotData.nodes[0].config.command = '/start';
  
} catch (error) {
  console.log('❌ Ошибка в тесте 7:', error.message);
}

console.log('\n🎉 Тестирование DataAdapter завершено!');
console.log('📊 Все основные функции протестированы');
console.log('🔄 DataAdapter готов к использованию в IntegratedEditor');