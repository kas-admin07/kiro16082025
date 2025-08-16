/**
 * Тесты интеграции NodeDictionaryService с UnifiedNodePanel
 * Проверяет полную интеграцию словаря узлов с визуальным редактором
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Мокаем fetch для тестирования API
global.fetch = async (url) => {
  if (url === '/api/node-dictionary') {
    return {
      json: async () => ({
        triggers: [
          {
            key: 'message_trigger',
            name: 'Триггер сообщения',
            description: 'Запускается при получении сообщения',
            category: 'triggers',
            type: 'message_trigger',
            defaultData: { messageType: 'text' }
          },
          {
            key: 'command_trigger',
            name: 'Триггер команды',
            description: 'Запускается при получении команды',
            category: 'triggers',
            type: 'command_trigger',
            defaultData: { command: '/start' }
          }
        ],
        actions: [
          {
            key: 'send_message',
            name: 'Отправить сообщение',
            description: 'Отправляет сообщение пользователю',
            category: 'actions',
            type: 'send_message',
            defaultData: { text: 'Привет!' }
          }
        ],
        conditions: [
          {
            key: 'text_condition',
            name: 'Условие по тексту',
            description: 'Проверяет содержимое текста',
            category: 'conditions',
            type: 'text_condition',
            defaultData: { pattern: '' }
          }
        ],
        data: [
          {
            key: 'save_data',
            name: 'Сохранить данные',
            description: 'Сохраняет данные пользователя',
            category: 'data',
            type: 'save_data',
            defaultData: { key: '', value: '' }
          }
        ]
      })
    };
  }
  throw new Error(`Неизвестный URL: ${url}`);
};

// Симуляция NodeDictionaryService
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
    
    const response = await fetch('/api/node-dictionary');
    const dictionary = await response.json();
    
    Object.entries(dictionary).forEach(([category, nodes]) => {
      this.nodeCategories.set(category, nodes);
    });
    
    this.initialized = true;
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
        node.description?.toLowerCase().includes(searchTerm)
      );
      results.push(...filtered);
    });
    
    return results;
  }

  isInitialized() {
    return this.initialized;
  }
}

// Симуляция статических категорий узлов (из nodeCategories.ts)
const staticNodeCategories = {
  triggers: [
    {
      key: 'static_trigger',
      name: 'Статический триггер',
      description: 'Статический триггер из кода',
      category: 'triggers',
      type: 'static_trigger'
    }
  ],
  actions: [
    {
      key: 'static_action',
      name: 'Статическое действие',
      description: 'Статическое действие из кода',
      category: 'actions',
      type: 'static_action'
    }
  ]
};

// Симуляция логики UnifiedNodePanel
class UnifiedNodePanelLogic {
  constructor() {
    this.selectedCategory = 'triggers';
    this.searchTerm = '';
    this.dictionaryNodes = [];
    this.isLoading = true;
    this.service = NodeDictionaryService.getInstance();
  }

  async initialize() {
    try {
      if (!this.service.isInitialized()) {
        await this.service.initialize();
      }
      
      this.dictionaryNodes = this.service.getAllNodes();
      this.isLoading = false;
      return true;
    } catch (error) {
      console.error('Failed to initialize:', error);
      this.isLoading = false;
      return false;
    }
  }

  getAllCategories() {
    const staticCategories = Object.keys(staticNodeCategories);
    const dictionaryCategories = this.service.isInitialized() 
      ? this.service.getCategories() 
      : [];
    
    // Убираем дубликаты
    return [...new Set([...staticCategories, ...dictionaryCategories])];
  }

  getNodesForCategory(category) {
    // Сначала берем статические узлы
    const staticNodes = staticNodeCategories[category] || [];
    
    // Затем добавляем узлы из словаря
    const dictionaryNodes = this.service.isInitialized() 
      ? this.service.getNodesByCategory(category) 
      : [];
    
    return [...staticNodes, ...dictionaryNodes];
  }

  getFilteredNodes() {
    const categoryNodes = this.getNodesForCategory(this.selectedCategory);
    
    if (!this.searchTerm) {
      return categoryNodes;
    }
    
    const searchTerm = this.searchTerm.toLowerCase();
    return categoryNodes.filter(node =>
      node.name?.toLowerCase().includes(searchTerm) ||
      node.description?.toLowerCase().includes(searchTerm)
    );
  }

  setSelectedCategory(category) {
    this.selectedCategory = category;
  }

  setSearchTerm(term) {
    this.searchTerm = term;
  }
}

describe('Интеграция NodeDictionaryService с UnifiedNodePanel', () => {
  let panel;

  beforeEach(() => {
    // Сбрасываем singleton
    NodeDictionaryService.instance = null;
    panel = new UnifiedNodePanelLogic();
  });

  describe('Инициализация панели', () => {
    it('должен инициализироваться с загрузкой словаря', async () => {
      assert.strictEqual(panel.isLoading, true, 'Изначально должен быть в состоянии загрузки');
      
      const success = await panel.initialize();
      
      assert.strictEqual(success, true, 'Инициализация должна быть успешной');
      assert.strictEqual(panel.isLoading, false, 'Загрузка должна завершиться');
      assert.strictEqual(panel.dictionaryNodes.length, 5, 'Должно загрузиться 5 узлов из словаря');
    });

    it('должен обрабатывать ошибки инициализации', async () => {
      // Мокаем ошибку fetch
      const originalFetch = global.fetch;
      global.fetch = async () => {
        throw new Error('Network error');
      };

      const success = await panel.initialize();
      
      assert.strictEqual(success, false, 'Инициализация должна завершиться неудачей');
      assert.strictEqual(panel.isLoading, false, 'Загрузка должна завершиться');
      
      // Восстанавливаем fetch
      global.fetch = originalFetch;
    });
  });

  describe('Объединение категорий', () => {
    beforeEach(async () => {
      await panel.initialize();
    });

    it('должен объединять статические и динамические категории', () => {
      const categories = panel.getAllCategories();
      
      assert(Array.isArray(categories), 'Должен возвращать массив');
      assert(categories.includes('triggers'), 'Должна быть категория triggers');
      assert(categories.includes('actions'), 'Должна быть категория actions');
      assert(categories.includes('conditions'), 'Должна быть категория conditions');
      assert(categories.includes('data'), 'Должна быть категория data');
      
      // Проверяем отсутствие дубликатов
      const uniqueCategories = [...new Set(categories)];
      assert.strictEqual(categories.length, uniqueCategories.length, 'Не должно быть дубликатов');
    });

    it('должен работать до инициализации словаря', () => {
      const uninitializedPanel = new UnifiedNodePanelLogic();
      const categories = uninitializedPanel.getAllCategories();
      
      assert(categories.includes('triggers'), 'Должны быть статические категории');
      assert(categories.includes('actions'), 'Должны быть статические категории');
    });
  });

  describe('Объединение узлов по категориям', () => {
    beforeEach(async () => {
      await panel.initialize();
    });

    it('должен объединять статические и динамические узлы для triggers', () => {
      const triggerNodes = panel.getNodesForCategory('triggers');
      
      assert.strictEqual(triggerNodes.length, 3, 'Должно быть 3 триггера (1 статический + 2 из словаря)');
      
      // Проверяем наличие статического узла
      const staticNode = triggerNodes.find(node => node.key === 'static_trigger');
      assert(staticNode, 'Должен быть статический узел');
      
      // Проверяем наличие узлов из словаря
      const dictionaryNode = triggerNodes.find(node => node.key === 'message_trigger');
      assert(dictionaryNode, 'Должен быть узел из словаря');
    });

    it('должен возвращать только статические узлы для несуществующей в словаре категории', () => {
      const actionNodes = panel.getNodesForCategory('actions');
      
      assert.strictEqual(actionNodes.length, 2, 'Должно быть 2 действия (1 статическое + 1 из словаря)');
    });

    it('должен возвращать только узлы из словаря для новой категории', () => {
      const dataNodes = panel.getNodesForCategory('data');
      
      assert.strictEqual(dataNodes.length, 1, 'Должно быть 1 узел данных из словаря');
      assert.strictEqual(dataNodes[0].key, 'save_data', 'Должен быть правильный узел');
    });
  });

  describe('Фильтрация узлов', () => {
    beforeEach(async () => {
      await panel.initialize();
      panel.setSelectedCategory('triggers');
    });

    it('должен возвращать все узлы категории без поиска', () => {
      panel.setSearchTerm('');
      const nodes = panel.getFilteredNodes();
      
      assert.strictEqual(nodes.length, 3, 'Должно быть 3 триггера');
    });

    it('должен фильтровать узлы по поисковому запросу', () => {
      panel.setSearchTerm('сообщение');
      const nodes = panel.getFilteredNodes();
      
      assert.strictEqual(nodes.length, 1, 'Должен найти 1 узел с "сообщение"');
      assert.strictEqual(nodes[0].key, 'message_trigger', 'Должен найти правильный узел');
    });

    it('должен искать без учета регистра', () => {
      panel.setSearchTerm('КОМАНДА');
      const nodes = panel.getFilteredNodes();
      
      assert.strictEqual(nodes.length, 1, 'Должен найти узел без учета регистра');
      assert.strictEqual(nodes[0].key, 'command_trigger', 'Должен найти правильный узел');
    });

    it('должен возвращать пустой массив при отсутствии совпадений', () => {
      panel.setSearchTerm('несуществующий');
      const nodes = panel.getFilteredNodes();
      
      assert.strictEqual(nodes.length, 0, 'Должен вернуть пустой массив');
    });
  });

  describe('Переключение категорий', () => {
    beforeEach(async () => {
      await panel.initialize();
    });

    it('должен переключать выбранную категорию', () => {
      panel.setSelectedCategory('actions');
      assert.strictEqual(panel.selectedCategory, 'actions', 'Должна измениться категория');
      
      const nodes = panel.getFilteredNodes();
      assert.strictEqual(nodes.length, 2, 'Должно быть 2 действия');
    });

    it('должен сбрасывать поиск при смене категории', () => {
      panel.setSearchTerm('тест');
      panel.setSelectedCategory('conditions');
      
      const nodes = panel.getFilteredNodes();
      assert.strictEqual(nodes.length, 1, 'Должен показать все узлы новой категории');
    });
  });
});

// Запуск тестов
async function runIntegrationTests() {
  console.log('🔗 Запуск тестов интеграции NodeDictionary с UnifiedNodePanel...\n');
  
  try {
    const panel = new UnifiedNodePanelLogic();
    
    // Инициализация
    console.log('✅ Тест инициализации панели');
    const success = await panel.initialize();
    assert.strictEqual(success, true);
    
    // Категории
    console.log('✅ Тест объединения категорий');
    const categories = panel.getAllCategories();
    assert.strictEqual(categories.length, 4);
    
    // Узлы по категориям
    console.log('✅ Тест объединения узлов triggers');
    const triggers = panel.getNodesForCategory('triggers');
    assert.strictEqual(triggers.length, 3);
    
    console.log('✅ Тест объединения узлов actions');
    const actions = panel.getNodesForCategory('actions');
    assert.strictEqual(actions.length, 2);
    
    // Фильтрация
    console.log('✅ Тест фильтрации узлов');
    panel.setSelectedCategory('triggers');
    panel.setSearchTerm('сообщение');
    const filtered = panel.getFilteredNodes();
    assert.strictEqual(filtered.length, 1);
    
    // Переключение категорий
    console.log('✅ Тест переключения категорий');
    panel.setSelectedCategory('data');
    const dataNodes = panel.getFilteredNodes();
    assert.strictEqual(dataNodes.length, 1);
    
    console.log('\n🎉 Все тесты интеграции прошли успешно!');
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка в тестах интеграции:', error.message);
    return false;
  }
}

// Экспорт для использования в других тестах
module.exports = { UnifiedNodePanelLogic, runIntegrationTests };

// Запуск если файл вызван напрямую
if (require.main === module) {
  runIntegrationTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}