/**
 * Главный файл словаря узлов
 * Объединяет все категории узлов в единый словарь
 */

const TriggerNodes = require('./triggers');
const MessageNodes = require('./messages');
const ConditionNodes = require('./conditions');
const DataNodes = require('./data');
const ImprovedNodes = require('./improved');

class NodeDictionary {
  constructor() {
    this.version = '2.0';
    this.lastUpdated = new Date().toISOString();
    this.nodes = {};
    this.categories = {
      triggers: {
        name: 'СТАРТ И ТРИГГЕРЫ',
        icon: '🚀',
        description: 'Узлы для запуска и обработки событий',
        order: 1
      },
      messages: {
        name: 'СООБЩЕНИЯ И ИНТЕРФЕЙС',
        icon: '💬',
        description: 'Узлы для отправки сообщений и создания интерфейса',
        order: 2
      },
      conditions: {
        name: 'ЛОГИКА И УСЛОВИЯ',
        icon: '🔀',
        description: 'Узлы для проверки условий и ветвления логики',
        order: 3
      },
      data: {
        name: 'ДАННЫЕ И ИНТЕГРАЦИИ',
        icon: '💾',
        description: 'Узлы для работы с данными и внешними сервисами',
        order: 4
      },
      improved: {
        name: 'УЛУЧШЕННЫЕ УЗЛЫ',
        icon: '✨',
        description: 'Новые узлы с улучшенным дизайном',
        order: 5
      }
    };
    
    this.loadNodes();
  }

  /**
   * Загружает узлы из всех категорий
   */
  loadNodes() {
    // Загружаем узлы из каждой категории
    const triggerNodes = new TriggerNodes();
    const messageNodes = new MessageNodes();
    const conditionNodes = new ConditionNodes();
    const dataNodes = new DataNodes();
    const improvedNodes = new ImprovedNodes();

    // Объединяем все узлы
    this.nodes = {
      ...triggerNodes.getNodes(),
      ...messageNodes.getNodes(),
      ...conditionNodes.getNodes(),
      ...dataNodes.getNodes(),
      ...improvedNodes.getNodes()
    };

    console.log(`📚 Словарь узлов загружен: ${Object.keys(this.nodes).length} узлов`);
  }

  /**
   * Получить узел по ключу
   */
  getNode(key) {
    return this.nodes[key];
  }

  /**
   * Получить все узлы
   */
  getAllNodes() {
    return this.nodes;
  }

  /**
   * Получить узлы по категории
   */
  getNodesByCategory(category) {
    return Object.entries(this.nodes)
      .filter(([key, node]) => node.category === category)
      .reduce((acc, [key, node]) => {
        acc[key] = node;
        return acc;
      }, {});
  }

  /**
   * Проверить существование узла
   */
  hasNode(key) {
    return key in this.nodes;
  }

  /**
   * Получить статистику словаря
   */
  getStats() {
    const stats = {
      totalNodes: Object.keys(this.nodes).length,
      categories: {}
    };

    Object.keys(this.categories).forEach(category => {
      const categoryNodes = this.getNodesByCategory(category);
      stats.categories[category] = Object.keys(categoryNodes).length;
    });

    return stats;
  }

  /**
   * Получить конфигурацию узла для фронтенда (совместимость с NodeRegistry)
   */
  getNodeConfiguration(nodeType) {
    const node = this.getNode(nodeType);
    if (!node) return null;

    return {
      type: nodeType,
      category: node.category,
      name: node.name,
      description: node.description,
      icon: node.icon,
      color: this.getCategoryColor(node.category),
      defaultData: {
        label: node.name,
        icon: node.icon,
        color: this.getCategoryColor(node.category),
        ...node.parameters.reduce((acc, param) => {
          acc[param.name] = param.defaultValue;
          return acc;
        }, {})
      },
      inputs: node.inputs || [],
      outputs: node.outputs || [],
      version: node.version || '1.0'
    };
  }

  /**
   * Получить все конфигурации узлов для фронтенда
   */
  getAllConfigurations() {
    return Object.keys(this.nodes).map(nodeType => 
      this.getNodeConfiguration(nodeType)
    ).filter(config => config !== null);
  }

  /**
   * Получить конфигурации узлов по категории
   */
  getConfigurationsByCategory(category) {
    return this.getAllConfigurations().filter(config => 
      config.category === category
    );
  }

  /**
   * Получить типы узлов
   */
  getNodeTypes() {
    return Object.keys(this.nodes);
  }

  /**
   * Валидация узла
   */
  validateNode(nodeType, nodeData) {
    const node = this.getNode(nodeType);
    if (!node) {
      return {
        valid: false,
        errors: [`Неизвестный тип узла: ${nodeType}`]
      };
    }

    const errors = [];
    
    // Проверка обязательных параметров
    if (node.parameters) {
      node.parameters.forEach(param => {
        if (param.required && !nodeData.hasOwnProperty(param.name)) {
          errors.push(`Отсутствует обязательный параметр: ${param.name}`);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Регистрация нового узла (функциональность NodeRegistry)
   */
  registerNode(nodeConfig) {
    const {
      type,
      category,
      name,
      description,
      icon,
      color,
      defaultData,
      inputs = [],
      outputs = [],
      version = '1.0'
    } = nodeConfig;

    // Создаем узел в формате NodeDictionary
    const node = {
      name,
      description,
      category,
      icon,
      version,
      parameters: this._convertDefaultDataToParameters(defaultData),
      inputs,
      outputs,
      metadata: {
        color,
        registeredAt: new Date().toISOString()
      }
    };

    this.nodes[type] = node;
    
    // Обновляем категории если нужно
    if (!this.categories[category]) {
      this.categories[category] = {
        name: this._getCategoryDisplayName(category),
        description: `Узлы категории ${category}`,
        icon: this._getCategoryIcon(category)
      };
    }

    return true;
  }

  /**
   * Проверка существования узла
   */
  hasNodeType(nodeType) {
    return this.hasNode(nodeType);
  }

  /**
   * Получить схему узла для валидации
   */
  getNodeSchema(nodeType) {
    const node = this.getNode(nodeType);
    if (!node) return null;

    return {
      type: nodeType,
      properties: node.parameters ? node.parameters.reduce((acc, param) => {
        acc[param.name] = {
          type: param.type || 'string',
          required: param.required || false,
          default: param.defaultValue
        };
        return acc;
      }, {}) : {},
      inputs: node.inputs || [],
      outputs: node.outputs || []
    };
  }

  /**
   * Конвертация defaultData в параметры
   */
  _convertDefaultDataToParameters(defaultData) {
    if (!defaultData) return [];
    
    return Object.entries(defaultData).map(([key, value]) => ({
      name: key,
      type: typeof value,
      defaultValue: value,
      required: false
    }));
  }

  /**
   * Получить отображаемое имя категории
   */
  _getCategoryDisplayName(category) {
    const names = {
      triggers: 'Триггеры',
      actions: 'Действия', 
      conditions: 'Условия',
      data: 'Данные',
      integrations: 'Интеграции',
      scenarios: 'Сценарии'
    };
    return names[category] || category;
  }

  /**
   * Получить иконку категории
   */
  _getCategoryIcon(category) {
    const icons = {
      triggers: '⚡',
      actions: '🎯',
      conditions: '🔀',
      data: '💾',
      integrations: '🔗',
      scenarios: '📋'
    };
    return icons[category] || '📦';
  }

  /**
   * Получить цвет категории
   */
  getCategoryColor(category) {
    const colors = {
      triggers: '#22c55e',
      messages: '#3b82f6', 
      actions: '#3b82f6',
      conditions: '#f59e0b',
      data: '#8b5cf6',
      integrations: '#06b6d4',
      scenarios: '#84cc16'
    };
    return colors[category] || '#6b7280';
  }

  /**
   * Обновить цвет узла
   */
  updateNodeColor(nodeType, color) {
    const node = this.getNode(nodeType);
    if (node) {
      if (!node.metadata) node.metadata = {};
      node.metadata.color = color;
      return true;
    }
    return false;
  }

  /**
   * Получить все узлы с их конфигурациями для фронтенда (совместимость с NodeRegistry)
   */
  getRegistryCompatibleNodes() {
    return this.getAllConfigurations();
  }

  /**
   * Экспорт словаря в JSON
   */
  toJSON() {
    return {
      version: this.version,
      lastUpdated: this.lastUpdated,
      nodes: this.nodes,
      categories: this.categories
    };
  }
}

module.exports = NodeDictionary;