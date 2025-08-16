/**
 * Сервис для работы с типами узлов через API NodeDictionary
 * Заменяет функциональность NodeRegistry, получая данные с бэкенда
 */

interface NodeConfiguration {
  type: string;
  category: 'triggers' | 'conditions' | 'data' | 'actions' | 'integrations' | 'scenarios';
  name: string;
  description: string;
  icon: string;
  color: string;
  defaultData: Record<string, any>;
  inputs: any[];
  outputs: any[];
  version: string;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

class NodeTypesService {
  private static instance: NodeTypesService;
  private cache: Map<string, NodeConfiguration> = new Map();
  private allConfigurations: NodeConfiguration[] = [];
  private isLoaded: boolean = false;
  private loadingPromise: Promise<void> | null = null;

  private constructor() {}

  /**
   * Получить экземпляр сервиса (Singleton)
   */
  public static getInstance(): NodeTypesService {
    if (!NodeTypesService.instance) {
      NodeTypesService.instance = new NodeTypesService();
    }
    return NodeTypesService.instance;
  }

  /**
   * Загрузить все конфигурации узлов с бэкенда
   */
  public async loadConfigurations(): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = this.fetchConfigurations();
    await this.loadingPromise;
    this.loadingPromise = null;
  }

  /**
   * Получить конфигурацию узла по типу
   */
  public async getNodeConfiguration(nodeType: string): Promise<NodeConfiguration | null> {
    await this.loadConfigurations();
    return this.cache.get(nodeType) || null;
  }

  /**
   * Получить все конфигурации узлов
   */
  public async getAllConfigurations(): Promise<NodeConfiguration[]> {
    await this.loadConfigurations();
    return [...this.allConfigurations];
  }

  /**
   * Получить конфигурации узлов по категории
   */
  public async getConfigurationsByCategory(category: string): Promise<NodeConfiguration[]> {
    await this.loadConfigurations();
    return this.allConfigurations.filter(config => config.category === category);
  }

  /**
   * Получить все типы узлов
   */
  public async getNodeTypes(): Promise<string[]> {
    await this.loadConfigurations();
    return Array.from(this.cache.keys());
  }

  /**
   * Проверить существование типа узла
   */
  public async hasNodeType(nodeType: string): Promise<boolean> {
    await this.loadConfigurations();
    return this.cache.has(nodeType);
  }

  /**
   * Валидировать узел
   */
  public async validateNode(nodeType: string, nodeData: Record<string, any>): Promise<ValidationResult> {
    try {
      const response = await fetch('/api/node-dictionary/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nodeType, nodeData })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Ошибка валидации узла:', error);
      return {
        valid: false,
        errors: ['Ошибка соединения с сервером']
      };
    }
  }

  /**
   * Очистить кэш и перезагрузить данные
   */
  public async refresh(): Promise<void> {
    this.cache.clear();
    this.allConfigurations = [];
    this.isLoaded = false;
    await this.loadConfigurations();
  }

  /**
   * Проверить, загружены ли данные
   */
  public isReady(): boolean {
    return this.isLoaded;
  }

  /**
   * Получить статистику по узлам
   */
  public async getStats(): Promise<{ totalNodes: number; categories: Record<string, number> }> {
    await this.loadConfigurations();
    
    try {
      const response = await fetch('/api/node-dictionary/stats');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Ошибка получения статистики:', error);
      // Fallback: вычисляем статистику из кэша
      const categories: Record<string, number> = {};
      this.allConfigurations.forEach(config => {
        categories[config.category] = (categories[config.category] || 0) + 1;
      });
      return {
        totalNodes: this.allConfigurations.length,
        categories
      };
    }
  }

  /**
   * Получить схему узла для валидации
   */
  public async getNodeSchema(nodeType: string): Promise<any> {
    try {
      const response = await fetch(`/api/node-dictionary/schema/${nodeType}`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Ошибка получения схемы узла ${nodeType}:`, error);
      return null;
    }
  }

  /**
   * Регистрация нового узла
   */
  public async registerNode(nodeConfig: NodeConfiguration): Promise<boolean> {
    try {
      const response = await fetch('/api/node-dictionary/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(nodeConfig),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // Обновляем кэш
        this.cache.set(nodeConfig.type, nodeConfig);
        this.allConfigurations.push(nodeConfig);
      }
      
      return result.success || false;
    } catch (error) {
      console.error('Ошибка регистрации узла:', error);
      return false;
    }
  }

  /**
   * Обновить цвет узла
   */
  public async updateNodeColor(nodeType: string, color: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/node-dictionary/color/${nodeType}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ color }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // Обновляем кэш
        const cachedConfig = this.cache.get(nodeType);
        if (cachedConfig) {
          cachedConfig.color = color;
          this.cache.set(nodeType, cachedConfig);
        }
        
        // Обновляем в массиве конфигураций
        const configIndex = this.allConfigurations.findIndex(config => config.type === nodeType);
        if (configIndex !== -1) {
          this.allConfigurations[configIndex].color = color;
        }
      }
      
      return result.success || false;
    } catch (error) {
      console.error(`Ошибка обновления цвета узла ${nodeType}:`, error);
      return false;
    }
  }

  /**
   * Получить узлы в формате, совместимом с NodeRegistry
   */
  public async getRegistryCompatibleNodes(): Promise<NodeConfiguration[]> {
    try {
      const response = await fetch('/api/node-dictionary/registry-compatible');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.configurations || [];
    } catch (error) {
      console.error('Ошибка получения совместимых с Registry узлов:', error);
      return this.allConfigurations;
    }
  }

  /**
   * Приватный метод для загрузки конфигураций с сервера
   */
  private async fetchConfigurations(): Promise<void> {
    try {
      const response = await fetch('/api/node-dictionary/configurations');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const configurations = data.configurations || [];

      // Очищаем кэш
      this.cache.clear();
      this.allConfigurations = [];

      // Заполняем кэш
      configurations.forEach((config: NodeConfiguration) => {
        this.cache.set(config.type, config);
        this.allConfigurations.push(config);
      });

      this.isLoaded = true;
      console.log(`✅ Загружено ${configurations.length} конфигураций узлов`);
    } catch (error) {
      console.error('Ошибка загрузки конфигураций узлов:', error);
      throw error;
    }
  }
}

// Экспортируем singleton instance
export const nodeTypesService = NodeTypesService.getInstance();
export default NodeTypesService;