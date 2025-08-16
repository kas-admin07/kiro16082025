/**
 * Базовый класс для категорий узлов
 * Предоставляет общую функциональность для всех категорий
 */

class BaseNodeCategory {
  constructor(categoryName) {
    this.categoryName = categoryName;
    this.nodes = {};
  }

  /**
   * Создать узел с базовой структурой
   */
  createNode(key, config) {
    const node = {
      name: config.name,
      description: config.description,
      category: this.categoryName,
      icon: config.icon,
      version: config.version || '1.0',
      code: config.code,
      parameters: config.parameters || [],
      outputs: config.outputs || ['next'],
      immutable: true,
      usageCount: config.usageCount || 0,
      tags: config.tags || [],
      ...config.extra
    };

    this.nodes[key] = node;
    return node;
  }

  /**
   * Получить все узлы категории
   */
  getNodes() {
    return this.nodes;
  }

  /**
   * Получить узел по ключу
   */
  getNode(key) {
    return this.nodes[key];
  }

  /**
   * Проверить существование узла
   */
  hasNode(key) {
    return key in this.nodes;
  }

  /**
   * Получить количество узлов в категории
   */
  getNodeCount() {
    return Object.keys(this.nodes).length;
  }

  /**
   * Создать шаблон кода с интерполяцией параметров
   */
  createCodeTemplate(template) {
    return template;
  }

  /**
   * Создать параметр узла
   */
  createParameter(name, type, required = false, description = '', defaultValue = null) {
    return {
      name,
      type,
      required,
      description,
      default: defaultValue
    };
  }
}

module.exports = BaseNodeCategory;