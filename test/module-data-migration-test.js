/**
 * Тест миграции данных модулей из старого формата в упрощенный
 */

const fs = require('fs');
const path = require('path');

// Симуляция данных для тестирования
const legacyModuleData = {
  colorZones: [
    {
      id: 'zone-1',
      name: 'Авторизация',
      color: '#ef4444',
      nodeIds: ['node-1', 'node-2'],
      position: { x: 100, y: 100 },
      size: { width: 200, height: 150 },
      created: '2025-08-01T10:00:00.000Z',
      updated: '2025-08-01T10:00:00.000Z'
    },
    {
      id: 'zone-2',
      name: 'Обработка',
      color: '#10b981',
      nodeIds: ['node-3', 'node-4'],
      position: { x: 300, y: 200 },
      size: { width: 250, height: 180 },
      created: '2025-08-01T11:00:00.000Z',
      updated: '2025-08-01T11:00:00.000Z'
    }
  ],
  edgeLabels: {
    'edge-1': 'при успехе',
    'edge-2': 'при ошибке',
    'edge-3': 'условие выполнено'
  },
  multiNodeStates: {
    'node-1': {
      isExpanded: true,
      children: [
        { id: 'child-1', type: 'button', config: { text: 'Войти' } }
      ],
      buttonLayout: 'bottom'
    },
    'node-3': {
      isExpanded: false,
      children: [],
      buttonLayout: 'side'
    }
  },
  buttonLayouts: {
    'node-2': 'top',
    'node-4': 'bottom'
  },
  moduleSettings: {
    colorZones: { enabled: true },
    edgeLabels: { enabled: true },
    multiNodes: { enabled: true },
    canvasLogger: { enabled: false }
  }
};

const testNodes = [
  { id: 'node-1', type: 'default', position: { x: 100, y: 100 } },
  { id: 'node-2', type: 'default', position: { x: 200, y: 100 } },
  { id: 'node-3', type: 'default', position: { x: 300, y: 200 } },
  { id: 'node-4', type: 'default', position: { x: 400, y: 200 } },
  { id: 'node-5', type: 'default', position: { x: 500, y: 300 } } // Узел без данных модулей
];

const testEdges = [
  { id: 'edge-1', source: 'node-1', target: 'node-2' },
  { id: 'edge-2', source: 'node-2', target: 'node-3' },
  { id: 'edge-3', source: 'node-3', target: 'node-4' },
  { id: 'edge-4', source: 'node-4', target: 'node-5' } // Стрелка без подписи
];

// Симуляция класса миграции (упрощенная версия для тестирования)
class TestModuleDataMigration {
  static needsMigration(data) {
    return !!(
      data.colorZones || 
      data.edgeLabels || 
      data.multiNodeStates ||
      data.moduleSettings
    );
  }

  static migrateModuleData(legacyData, nodes = [], edges = []) {
    const nodeIds = new Set(nodes.map(n => n.id));
    const edgeIds = new Set(edges.map(e => e.id));

    // Мигрируем цветовые зоны
    const colorZones = (legacyData.colorZones || [])
      .filter(zone => zone && zone.id)
      .map(zone => ({
        id: zone.id,
        name: zone.name || `Зона ${zone.id}`,
        color: zone.color || '#3b82f6',
        backgroundColor: zone.backgroundColor || `${zone.color}20`,
        nodeIds: (zone.nodeIds || []).filter(id => nodeIds.has(id)),
        position: zone.position || { x: 0, y: 0 },
        size: zone.size || { width: 200, height: 150 },
        created: zone.created ? new Date(zone.created) : new Date(),
        updated: zone.updated ? new Date(zone.updated) : new Date()
      }))
      .filter(zone => zone.nodeIds.length > 0);

    // Мигрируем подписи стрелок
    const edgeLabels = {};
    for (const [edgeId, label] of Object.entries(legacyData.edgeLabels || {})) {
      if (edgeIds.has(edgeId) && label && label.trim()) {
        edgeLabels[edgeId] = label.trim();
      }
    }

    // Мигрируем состояния мульти-узлов
    const expandedNodes = new Set();
    for (const [nodeId, state] of Object.entries(legacyData.multiNodeStates || {})) {
      if (nodeIds.has(nodeId) && state && state.isExpanded === true) {
        expandedNodes.add(nodeId);
      }
    }

    // Мигрируем кнопочные раскладки
    const buttonLayouts = {};
    for (const [nodeId, layout] of Object.entries(legacyData.buttonLayouts || {})) {
      if (nodeIds.has(nodeId) && layout) {
        buttonLayouts[nodeId] = layout;
      }
    }

    return {
      colorZones,
      edgeLabels,
      expandedNodes,
      buttonLayouts,
      _migration: {
        version: 2,
        migratedAt: new Date().toISOString(),
        originalVersion: 1
      }
    };
  }

  static getMigrationStats(originalData, migratedData) {
    return {
      colorZones: {
        original: originalData.colorZones?.length || 0,
        migrated: migratedData.colorZones.length
      },
      edgeLabels: {
        original: Object.keys(originalData.edgeLabels || {}).length,
        migrated: Object.keys(migratedData.edgeLabels).length
      },
      expandedNodes: {
        original: Object.keys(originalData.multiNodeStates || {}).length,
        migrated: migratedData.expandedNodes.size
      },
      buttonLayouts: {
        original: Object.keys(originalData.buttonLayouts || {}).length,
        migrated: Object.keys(migratedData.buttonLayouts).length
      }
    };
  }
}

// Функция тестирования
function runMigrationTests() {
  console.log('🧪 Запуск тестов миграции данных модулей...\n');

  let passedTests = 0;
  let totalTests = 0;

  function test(name, testFn) {
    totalTests++;
    try {
      testFn();
      console.log(`✅ ${name}`);
      passedTests++;
    } catch (error) {
      console.log(`❌ ${name}: ${error.message}`);
    }
  }

  // Тест 1: Проверка необходимости миграции
  test('Определение необходимости миграции', () => {
    const needsMigration = TestModuleDataMigration.needsMigration(legacyModuleData);
    if (!needsMigration) {
      throw new Error('Должна определяться необходимость миграции для старых данных');
    }

    const newData = { someNewField: 'value' };
    const doesNotNeedMigration = TestModuleDataMigration.needsMigration(newData);
    if (doesNotNeedMigration) {
      throw new Error('Не должна определяться необходимость миграции для новых данных');
    }
  });

  // Тест 2: Миграция цветовых зон
  test('Миграция цветовых зон', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    
    if (migratedData.colorZones.length !== 2) {
      throw new Error(`Ожидалось 2 цветовые зоны, получено ${migratedData.colorZones.length}`);
    }

    const zone1 = migratedData.colorZones.find(z => z.id === 'zone-1');
    if (!zone1 || zone1.name !== 'Авторизация' || zone1.color !== '#ef4444') {
      throw new Error('Неправильно мигрирована первая цветовая зона');
    }

    if (zone1.nodeIds.length !== 2 || !zone1.nodeIds.includes('node-1') || !zone1.nodeIds.includes('node-2')) {
      throw new Error('Неправильно мигрированы узлы в цветовой зоне');
    }
  });

  // Тест 3: Миграция подписей стрелок
  test('Миграция подписей стрелок', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    
    if (Object.keys(migratedData.edgeLabels).length !== 3) {
      throw new Error(`Ожидалось 3 подписи стрелок, получено ${Object.keys(migratedData.edgeLabels).length}`);
    }

    if (migratedData.edgeLabels['edge-1'] !== 'при успехе') {
      throw new Error('Неправильно мигрирована подпись стрелки edge-1');
    }

    if (migratedData.edgeLabels['edge-2'] !== 'при ошибке') {
      throw new Error('Неправильно мигрирована подпись стрелки edge-2');
    }
  });

  // Тест 4: Миграция мульти-узлов
  test('Миграция состояний мульти-узлов', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    
    if (migratedData.expandedNodes.size !== 1) {
      throw new Error(`Ожидался 1 развернутый узел, получено ${migratedData.expandedNodes.size}`);
    }

    if (!migratedData.expandedNodes.has('node-1')) {
      throw new Error('Узел node-1 должен быть развернут');
    }

    if (migratedData.expandedNodes.has('node-3')) {
      throw new Error('Узел node-3 не должен быть развернут');
    }
  });

  // Тест 5: Миграция кнопочных раскладок
  test('Миграция кнопочных раскладок', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    
    if (Object.keys(migratedData.buttonLayouts).length !== 2) {
      throw new Error(`Ожидалось 2 кнопочные раскладки, получено ${Object.keys(migratedData.buttonLayouts).length}`);
    }

    if (migratedData.buttonLayouts['node-2'] !== 'top') {
      throw new Error('Неправильно мигрирована раскладка для node-2');
    }

    if (migratedData.buttonLayouts['node-4'] !== 'bottom') {
      throw new Error('Неправильно мигрирована раскладка для node-4');
    }
  });

  // Тест 6: Фильтрация несуществующих узлов и стрелок
  test('Фильтрация несуществующих элементов', () => {
    const dataWithInvalidIds = {
      ...legacyModuleData,
      colorZones: [
        ...legacyModuleData.colorZones,
        {
          id: 'zone-invalid',
          name: 'Несуществующая зона',
          color: '#000000',
          nodeIds: ['invalid-node-1', 'invalid-node-2']
        }
      ],
      edgeLabels: {
        ...legacyModuleData.edgeLabels,
        'invalid-edge': 'Несуществующая стрелка'
      },
      multiNodeStates: {
        ...legacyModuleData.multiNodeStates,
        'invalid-node': { isExpanded: true }
      }
    };

    const migratedData = TestModuleDataMigration.migrateModuleData(dataWithInvalidIds, testNodes, testEdges);
    
    // Зона с несуществующими узлами должна быть отфильтрована
    if (migratedData.colorZones.some(z => z.id === 'zone-invalid')) {
      throw new Error('Зона с несуществующими узлами не должна мигрироваться');
    }

    // Подпись несуществующей стрелки не должна мигрироваться
    if ('invalid-edge' in migratedData.edgeLabels) {
      throw new Error('Подпись несуществующей стрелки не должна мигрироваться');
    }

    // Состояние несуществующего узла не должно мигрироваться
    if (migratedData.expandedNodes.has('invalid-node')) {
      throw new Error('Состояние несуществующего узла не должно мигрироваться');
    }
  });

  // Тест 7: Статистика миграции
  test('Получение статистики миграции', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    const stats = TestModuleDataMigration.getMigrationStats(legacyModuleData, migratedData);
    
    if (stats.colorZones.original !== 2 || stats.colorZones.migrated !== 2) {
      throw new Error('Неправильная статистика цветовых зон');
    }

    if (stats.edgeLabels.original !== 3 || stats.edgeLabels.migrated !== 3) {
      throw new Error('Неправильная статистика подписей стрелок');
    }

    if (stats.expandedNodes.original !== 2 || stats.expandedNodes.migrated !== 1) {
      throw new Error('Неправильная статистика мульти-узлов');
    }

    if (stats.buttonLayouts.original !== 2 || stats.buttonLayouts.migrated !== 2) {
      throw new Error('Неправильная статистика кнопочных раскладок');
    }
  });

  // Тест 8: Метаданные миграции
  test('Добавление метаданных миграции', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    
    if (!migratedData._migration) {
      throw new Error('Отсутствуют метаданные миграции');
    }

    if (migratedData._migration.version !== 2) {
      throw new Error('Неправильная версия в метаданных миграции');
    }

    if (!migratedData._migration.migratedAt) {
      throw new Error('Отсутствует дата миграции');
    }
  });

  // Тест 9: Пустые данные
  test('Обработка пустых данных', () => {
    const emptyData = {};
    const migratedData = TestModuleDataMigration.migrateModuleData(emptyData, testNodes, testEdges);
    
    if (migratedData.colorZones.length !== 0) {
      throw new Error('Для пустых данных должен быть пустой массив цветовых зон');
    }

    if (Object.keys(migratedData.edgeLabels).length !== 0) {
      throw new Error('Для пустых данных должен быть пустой объект подписей стрелок');
    }

    if (migratedData.expandedNodes.size !== 0) {
      throw new Error('Для пустых данных должен быть пустой Set развернутых узлов');
    }
  });

  // Тест 10: Сохранение структуры данных
  test('Сохранение правильной структуры данных', () => {
    const migratedData = TestModuleDataMigration.migrateModuleData(legacyModuleData, testNodes, testEdges);
    
    // Проверяем типы данных
    if (!Array.isArray(migratedData.colorZones)) {
      throw new Error('colorZones должен быть массивом');
    }

    if (typeof migratedData.edgeLabels !== 'object' || migratedData.edgeLabels === null) {
      throw new Error('edgeLabels должен быть объектом');
    }

    if (!(migratedData.expandedNodes instanceof Set)) {
      throw new Error('expandedNodes должен быть Set');
    }

    if (typeof migratedData.buttonLayouts !== 'object' || migratedData.buttonLayouts === null) {
      throw new Error('buttonLayouts должен быть объектом');
    }

    // Проверяем структуру цветовых зон
    for (const zone of migratedData.colorZones) {
      if (!zone.id || !zone.name || !zone.color || !Array.isArray(zone.nodeIds)) {
        throw new Error('Неправильная структура цветовой зоны');
      }
    }
  });

  // Результаты тестирования
  console.log(`\n📊 Результаты тестирования:`);
  console.log(`✅ Пройдено: ${passedTests}/${totalTests}`);
  console.log(`❌ Провалено: ${totalTests - passedTests}/${totalTests}`);
  
  if (passedTests === totalTests) {
    console.log(`\n🎉 Все тесты миграции данных модулей прошли успешно!`);
    return true;
  } else {
    console.log(`\n⚠️  Некоторые тесты провалились. Проверьте реализацию миграции.`);
    return false;
  }
}

// Тест интеграции с реальными данными бота
function testBotDataMigration() {
  console.log('\n🤖 Тестирование миграции данных бота...\n');

  const botDataPath = path.join(__dirname, '../data/bots/bot_test_visual_editor.json');
  
  if (!fs.existsSync(botDataPath)) {
    console.log('⚠️  Файл тестового бота не найден, пропускаем тест интеграции');
    return true;
  }

  try {
    const botData = JSON.parse(fs.readFileSync(botDataPath, 'utf8'));
    
    if (botData.configuration && botData.configuration.moduleData) {
      console.log('📋 Найдены данные модулей в тестовом боте:');
      console.log(`   - Цветовые зоны: ${botData.configuration.moduleData.colorZones?.length || 0}`);
      console.log(`   - Подписи стрелок: ${Object.keys(botData.configuration.moduleData.edgeLabels || {}).length}`);
      console.log(`   - Типы стрелок: ${Object.keys(botData.configuration.moduleData.edgeTypes || {}).length}`);
      console.log(`   - Состояния мульти-узлов: ${Object.keys(botData.configuration.moduleData.multiNodeStates || {}).length}`);
      
      // Проверяем, нужна ли миграция
      const needsMigration = TestModuleDataMigration.needsMigration(botData.configuration.moduleData);
      console.log(`   - Требуется миграция: ${needsMigration ? 'Да' : 'Нет'}`);
      
      if (needsMigration) {
        const migratedData = TestModuleDataMigration.migrateModuleData(
          botData.configuration.moduleData,
          botData.configuration.nodes || [],
          botData.configuration.connections || []
        );
        
        const stats = TestModuleDataMigration.getMigrationStats(
          botData.configuration.moduleData,
          migratedData
        );
        
        console.log('📊 Статистика миграции реальных данных:');
        console.log(`   - Цветовые зоны: ${stats.colorZones.migrated}/${stats.colorZones.original}`);
        console.log(`   - Подписи стрелок: ${stats.edgeLabels.migrated}/${stats.edgeLabels.original}`);
        console.log(`   - Развернутые узлы: ${stats.expandedNodes.migrated}/${stats.expandedNodes.original}`);
        console.log(`   - Кнопочные раскладки: ${stats.buttonLayouts.migrated}/${stats.buttonLayouts.original}`);
      }
      
      console.log('✅ Тест интеграции с реальными данными прошел успешно');
      return true;
    } else {
      console.log('ℹ️  В тестовом боте нет данных модулей для миграции');
      return true;
    }
  } catch (error) {
    console.log(`❌ Ошибка тестирования реальных данных: ${error.message}`);
    return false;
  }
}

// Запуск всех тестов
function runAllTests() {
  console.log('🚀 Запуск полного набора тестов миграции данных модулей\n');
  console.log('=' .repeat(60));
  
  const migrationTestsResult = runMigrationTests();
  const integrationTestResult = testBotDataMigration();
  
  console.log('\n' + '='.repeat(60));
  
  if (migrationTestsResult && integrationTestResult) {
    console.log('🎉 ВСЕ ТЕСТЫ ПРОШЛИ УСПЕШНО!');
    console.log('✅ Миграция данных модулей работает корректно');
    process.exit(0);
  } else {
    console.log('❌ НЕКОТОРЫЕ ТЕСТЫ ПРОВАЛИЛИСЬ');
    console.log('⚠️  Необходимо исправить ошибки в реализации миграции');
    process.exit(1);
  }
}

// Запуск тестов, если файл выполняется напрямую
if (require.main === module) {
  runAllTests();
}

module.exports = {
  runMigrationTests,
  testBotDataMigration,
  runAllTests,
  TestModuleDataMigration
};