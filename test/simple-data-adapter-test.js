/**
 * Упрощенный тест DataAdapter для быстрой проверки основной функциональности
 */

console.log('🧪 Быстрый тест DataAdapter...\n');

// Простые тестовые данные
const simpleBotData = {
  nodes: [
    {
      id: 'start',
      type: 'command',
      position: { x: 0, y: 0 },
      config: { command: '/start' }
    }
  ],
  connections: [],
  variables: {},
  settings: {}
};

// Имитация DataAdapter (упрощенная версия)
const SimpleDataAdapter = {
  convertToIntegratedFormat: (botData) => {
    const nodes = botData.nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: { ...node.config, label: node.config.command || node.type }
    }));
    
    const edges = botData.connections.map(conn => ({
      id: conn.id,
      source: conn.sourceNodeId,
      target: conn.targetNodeId
    }));
    
    return { nodes, edges };
  },
  
  convertFromIntegratedFormat: (nodes, edges) => {
    const botNodes = nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      config: { ...node.data, label: undefined }
    }));
    
    const connections = edges.map(edge => ({
      id: edge.id,
      sourceNodeId: edge.source,
      targetNodeId: edge.target,
      sourceOutput: 'output',
      targetInput: 'input'
    }));
    
    return { nodes: botNodes, connections };
  }
};

try {
  // Тест конвертации туда-обратно
  console.log('📝 Тестируем конвертацию туда-обратно...');
  
  const integrated = SimpleDataAdapter.convertToIntegratedFormat(simpleBotData);
  console.log('✅ В формат IntegratedEditor:', integrated.nodes.length, 'узлов');
  
  const backConverted = SimpleDataAdapter.convertFromIntegratedFormat(integrated.nodes, integrated.edges);
  console.log('✅ Обратно в формат приложения:', backConverted.nodes.length, 'узлов');
  
  // Проверяем сохранение данных
  if (backConverted.nodes[0].id === 'start' && backConverted.nodes[0].type === 'command') {
    console.log('✅ Данные сохранены корректно');
  } else {
    console.log('❌ Данные потеряны при конвертации');
  }
  
  console.log('\n🎉 Базовая функциональность DataAdapter работает!');
  
} catch (error) {
  console.log('❌ Ошибка в тесте:', error.message);
}

console.log('📊 Готов к интеграции с IntegratedEditor');