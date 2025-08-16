/**
 * Сервис для интеграции словаря узлов с визуальным редактором
 * Обеспечивает связь между backend словарем и frontend компонентами
 */

interface NodeDefinition {
  key: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  parameters: Record<string, any>;
  code: string;
  tags: string[];
}

interface NodeCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  order: number;
}

class NodeDictionaryService {
  private nodes: Map<string, NodeDefinition> = new Map();
  private categories: Map<string, NodeCategory> = new Map();
  private isLoaded = false;

  /**
   * Загружает словарь узлов с backend
   */
  async loadDictionary(): Promise<void> {
    try {
      const response = await fetch('/api/node-dictionary');
      if (!response.ok) {
        throw new Error(`Ошибка загрузки словаря: ${response.status}`);
      }

      const data = await response.json();
      
      // Загружаем категории
      Object.entries(data.categories).forEach(([id, category]: [string, any]) => {
        this.categories.set(id, {
          id,
          name: category.name,
          icon: category.icon,
          description: category.description,
          order: category.order
        });
      });

      // Загружаем узлы
      Object.entries(data.nodes).forEach(([key, node]: [string, any]) => {
        this.nodes.set(key, {
          key,
          name: node.name,
          description: node.description,
          category: node.category,
          icon: node.icon,
          parameters: node.parameters || {},
          code: node.code || '',
          tags: node.tags || []
        });
      });

      this.isLoaded = true;
      console.log(`📚 Словарь узлов загружен: ${this.nodes.size} узлов, ${this.categories.size} категорий`);
    } catch (error) {
      console.error('Ошибка загрузки словаря узлов:', error);
      throw error;
    }
  }

  /**
   * Получить узел по ключу
   */
  getNode(key: string): NodeDefinition | undefined {
    return this.nodes.get(key);
  }

  /**
   * Получить все узлы
   */
  getAllNodes(): NodeDefinition[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Получить узлы по категории
   */
  getNodesByCategory(categoryId: string): NodeDefinition[] {
    return Array.from(this.nodes.values()).filter(node => node.category === categoryId);
  }

  /**
   * Получить все категории
   */
  getCategories(): NodeCategory[] {
    return Array.from(this.categories.values()).sort((a, b) => a.order - b.order);
  }

  /**
   * Получить категорию по ID
   */
  getCategory(id: string): NodeCategory | undefined {
    return this.categories.get(id);
  }

  /**
   * Поиск узлов по тексту
   */
  searchNodes(query: string): NodeDefinition[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.nodes.values()).filter(node => 
      node.name.toLowerCase().includes(lowerQuery) ||
      node.description.toLowerCase().includes(lowerQuery) ||
      node.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Проверить, загружен ли словарь
   */
  isReady(): boolean {
    return this.isLoaded;
  }

  /**
   * Конвертировать узел словаря в формат React Flow
   */
  convertToReactFlowNode(nodeKey: string, position: { x: number; y: number }): any {
    const node = this.getNode(nodeKey);
    if (!node) {
      throw new Error(`Узел с ключом ${nodeKey} не найден в словаре`);
    }

    return {
      id: `${nodeKey}_${Date.now()}`,
      type: nodeKey,
      position,
      data: {
        label: node.name,
        nodeKey: nodeKey,
        parameters: { ...node.parameters },
        ...node.parameters
      }
    };
  }

  /**
   * Получить статистику словаря
   */
  getStats(): { totalNodes: number; categories: Record<string, number> } {
    const stats = {
      totalNodes: this.nodes.size,
      categories: {} as Record<string, number>
    };

    this.categories.forEach((_, id) => {
      stats.categories[id] = this.getNodesByCategory(id).length;
    });

    return stats;
  }
}

// Создаем singleton экземпляр
export const nodeDictionaryService = new NodeDictionaryService();
export default nodeDictionaryService;