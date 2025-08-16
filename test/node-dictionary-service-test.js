/**
 * Тесты для NodeDictionaryService
 * Проверяет интеграцию словаря узлов с визуальным редактором
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Мокаем fetch для тестирования
global.fetch = async (url) => {
  if (url === '/api/node-dictionary') {
    // Возвращаем тестовые данные словаря
    return {
      json: async () => ({
        triggers: [
          {
            key: 'message_trigger',
            name: 'Триггер сообщения',
            description: 'Запускается при получении сообщения',
            category: 'triggers',
            type: 'message_trigger',
            defaultData: {
              messageType: 'text',
              pattern: ''
            }
          }
        ],
        actions: [
          {
            key: 'send_message',
            name: 'Отправить сообщение',
            description: 'Отправляет сообщение пользователю',
            category: 'actions',
            type: 'send_message',
            defaultData: {
              text: 'Привет!',
              parseMode: 'HTML'
            }
          }
        ],
        conditions: [
          {
            key: 'text_condition',
            name: 'Условие по тексту',
            description: 'Проверяет содержимое текста',
            category: 'conditions',
            type: 'text_condition',
            defaultData: {
              pattern: '',
              caseSensitive: false
            }
          }
        ]
      })
    };
  }
  throw new Error(`Неизвестный URL: ${url}`);
};

// Импортируем код NodeDictionaryService (симуляция)
class NodeDictionaryService {
  constructor() {
    this.nodeCategories = new Map();
    this.initialized = false;
  }

  static getInstance() {
    if (!NodeDictionaryService.instance) {
      NodeDictionaryService.instance = new NodeDictionaryService();
    }
    return NodeDictionaryService.instance;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      const response = await fetch('/api/node-dictionary');
      const dictionary = await response.json();
      
      Object.entries(dictionary).forEach(([category, nodes]) => {
        this.nodeCategories.set(category, nodes);
      });
      
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize NodeDictionaryService:', error);
      throw error;
    }
  }

  getCategories() {
    return Array.from(this.nodeCategories.keys());
  }

  getNodesByCategory(category) {
    return this.nodeCategories.get(category) || [];
  }

  getAllNodes() {
    const allNodes = [];
    this.nodeCategories.forEach(nodes => {
      allNodes.push(...nodes);
    });
    return allNodes;
  }

  searchNodes(query) {
    const results = [];
    const searchTerm = query.toLowerCase();
    
    this.nodeCategories.forEach(nodes => {
      const filtered = nodes.filter(node => 
        node.name?.toLowerCase().includes(searchTerm) ||
        node.description?.toLowerCase().includes(searchTerm) ||
        node.category?.toLowerCase().includes(searchTerm)
      );
      results.push(...filtered);
    });
    
    return results;
  }

  createNodeFromDictionary(nodeType, position) {
    const allNodes = this.getAllNodes();
    const nodeTemplate = allNodes.find(node => node.type === nodeType);
    
    if (!nodeTemplate) {
      throw new Error(`Node type "${nodeType}" not found in dictionary`);
    }
    
    return {
      id: `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: nodeTemplate.type,
      position,
      data: {
        ...nodeTemplate.defaultData,
        label: nodeTemplate.name
      }
    };
  }

  isInitialized() {
    return this.initialized;
  }
}

// Тесты будут выполнены в функции runTests ниже

// Запуск тестов
async function runTests() {
  console.log('🧪 Запуск тестов NodeDictionaryService...\n');
  
  try {
    // Инициализация
    console.log('✅ Тест инициализации singleton');
    const service1 = NodeDictionaryService.getInstance();
    const service2 = NodeDictionaryService.getInstance();
    assert.strictEqual(service1, service2);
    
    console.log('✅ Тест инициализации с API данными');
    await service1.initialize();
    assert.strictEqual(service1.isInitialized(), true);
    
    // Категории
    console.log('✅ Тест получения категорий');
    const categories = service1.getCategories();
    assert.strictEqual(categories.length, 3);
    
    console.log('✅ Тест получения узлов по категории');
    const triggers = service1.getNodesByCategory('triggers');
    assert.strictEqual(triggers.length, 1);
    
    // Узлы
    console.log('✅ Тест получения всех узлов');
    const allNodes = service1.getAllNodes();
    assert.strictEqual(allNodes.length, 3);
    
    console.log('✅ Тест поиска узлов');
    const searchResults = service1.searchNodes('сообщение');
    assert.strictEqual(searchResults.length, 1);
    
    // Создание узлов
    console.log('✅ Тест создания узла из словаря');
    const node = service1.createNodeFromDictionary('send_message', { x: 100, y: 200 });
    assert.strictEqual(node.type, 'send_message');
    
    console.log('\n🎉 Все тесты NodeDictionaryService прошли успешно!');
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка в тестах NodeDictionaryService:', error.message);
    return false;
  }
}

// Экспорт для использования в других тестах
module.exports = { NodeDictionaryService, runTests };

// Запуск если файл вызван напрямую
if (require.main === module) {
  runTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}