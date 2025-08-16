/**
 * DataAdapter - сервис для конвертации данных между форматами приложения и IntegratedEditor
 * 
 * Обеспечивает совместимость между:
 * - Существующим форматом данных бота (nodes + connections)
 * - Форматом ReactFlow (nodes + edges)
 * - Дополнительными данными модулей (colorZones, buttonLayouts, etc.)
 */

import { Node, Edge } from 'reactflow';
import { ColorZone } from '../ColorZones/types';
import { ButtonLayoutType } from '../ButtonLayout/types';
import { EdgeType } from '../BidirectionalEdge/types';

// Типы для существующего формата данных бота
export interface BotNodeData {
  id: string;
  type: string;
  position: { x: number; y: number };
  config: any;
}

export interface BotConnectionData {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceOutput: string;
  targetInput: string;
}

export interface BotConfiguration {
  nodes: BotNodeData[];
  connections: BotConnectionData[];
  variables?: Record<string, any>;
  settings?: Record<string, any>;
}

// Расширенный формат с данными модулей
export interface ExtendedBotConfiguration extends BotConfiguration {
  moduleData?: {
    colorZones?: ColorZone[];
    buttonLayouts?: Record<string, ButtonLayoutType>;
    edgeTypes?: Record<string, EdgeType>;
    multiNodeStates?: Record<string, boolean>;
    edgeLabels?: Record<string, string>;
  };
}

// Формат IntegratedEditor (ReactFlow)
export interface IntegratedEditorData {
  nodes: Node[];
  edges: Edge[];
}

/**
 * Класс для конвертации данных между форматами
 */
export class DataAdapter {
  /**
   * Конвертирует данные из формата приложения в формат IntegratedEditor
   */
  static convertToIntegratedFormat(botData: BotConfiguration): IntegratedEditorData {
    // Конвертируем узлы
    const nodes: Node[] = botData.nodes.map(botNode => ({
      id: botNode.id,
      type: botNode.type, // Используем правильный тип узла для nodeTypesConfig
      position: botNode.position,
      data: {
        // Передаем тип узла для адаптации в ImprovedNode
        type: botNode.type,
        config: botNode.config,
        // Дополнительные поля для совместимости
        ...botNode.config,
        label: botNode.config.title || botNode.config.text || botNode.config.command || botNode.type,
        nodeType: botNode.type
      },
      width: 150,
      height: 40
    }));

    // Конвертируем соединения в стрелки
    const edges: Edge[] = botData.connections.map(connection => ({
      id: connection.id,
      source: connection.sourceNodeId,
      target: connection.targetNodeId,
      sourceHandle: connection.sourceOutput,
      targetHandle: connection.targetInput,
      type: 'bidirectional',
      data: {
        isBidirectional: true,
        edgeType: 'normal' as EdgeType,
        label: '',
        sourceLabel: connection.sourceOutput,
        targetLabel: connection.targetInput
      }
    }));

    // Отладочное логирование для диагностики edges
    console.log('DataAdapter.convertToIntegratedFormat:', {
      connectionsCount: botData.connections.length,
      edgesCount: edges.length,
      connections: botData.connections,
      edges: edges
    });

    return { nodes, edges };
  }

  /**
   * Конвертирует данные из формата IntegratedEditor в формат приложения
   */
  static convertFromIntegratedFormat(
    nodes: Node[], 
    edges: Edge[], 
    moduleData?: any
  ): ExtendedBotConfiguration {
    // Конвертируем узлы обратно
    const botNodes: BotNodeData[] = nodes.map(node => ({
      id: node.id,
      type: node.type || 'default',
      position: node.position,
      config: {
        ...node.data,
        // Убираем служебные поля IntegratedEditor
        label: undefined,
        nodeType: undefined
      }
    }));

    // Конвертируем стрелки обратно в соединения
    const connections: BotConnectionData[] = edges.map(edge => ({
      id: edge.id,
      sourceNodeId: edge.source,
      targetNodeId: edge.target,
      sourceOutput: edge.sourceHandle || 'output',
      targetInput: edge.targetHandle || 'input'
    }));

    const result: ExtendedBotConfiguration = {
      nodes: botNodes,
      connections: connections,
      variables: {},
      settings: {}
    };

    // Добавляем данные модулей если есть
    if (moduleData) {
      result.moduleData = {
        colorZones: moduleData.colorZones || [],
        buttonLayouts: moduleData.buttonLayouts || {},
        edgeTypes: moduleData.edgeTypes || {},
        multiNodeStates: moduleData.multiNodeStates || {},
        edgeLabels: moduleData.edgeLabels || {}
      };
    }

    return result;
  }

  /**
   * Применяет данные модулей к узлам и стрелкам
   */
  static applyModuleData(
    nodes: Node[], 
    edges: Edge[], 
    moduleData: ExtendedBotConfiguration['moduleData']
  ): { nodes: Node[], edges: Edge[] } {
    if (!moduleData) {
      return { nodes, edges };
    }

    // Применяем buttonLayouts к узлам
    const updatedNodes = nodes.map(node => {
      const buttonLayout = moduleData.buttonLayouts?.[node.id];
      const isExpanded = moduleData.multiNodeStates?.[node.id];
      
      return {
        ...node,
        data: {
          ...node.data,
          buttonLayout: buttonLayout || 'bottom',
          isExpanded: isExpanded || false
        }
      };
    });

    // Применяем edgeTypes и labels к стрелкам
    const updatedEdges = edges.map(edge => {
      const edgeType = moduleData.edgeTypes?.[edge.id];
      const label = moduleData.edgeLabels?.[edge.id];
      
      return {
        ...edge,
        data: {
          ...edge.data,
          edgeType: edgeType || 'normal',
          label: label || ''
        }
      };
    });

    return { 
      nodes: updatedNodes, 
      edges: updatedEdges 
    };
  }

  /**
   * Извлекает данные модулей из узлов и стрелок
   */
  static extractModuleData(
    nodes: Node[], 
    edges: Edge[], 
    colorZones: ColorZone[] = []
  ): ExtendedBotConfiguration['moduleData'] {
    const buttonLayouts: Record<string, ButtonLayoutType> = {};
    const multiNodeStates: Record<string, boolean> = {};
    const edgeTypes: Record<string, EdgeType> = {};
    const edgeLabels: Record<string, string> = {};

    // Извлекаем данные из узлов
    nodes.forEach(node => {
      if (node.data.buttonLayout) {
        buttonLayouts[node.id] = node.data.buttonLayout;
      }
      if (typeof node.data.isExpanded === 'boolean') {
        multiNodeStates[node.id] = node.data.isExpanded;
      }
    });

    // Извлекаем данные из стрелок
    edges.forEach(edge => {
      if (edge.data?.edgeType) {
        edgeTypes[edge.id] = edge.data.edgeType;
      }
      if (edge.data?.label) {
        edgeLabels[edge.id] = edge.data.label;
      }
    });

    return {
      colorZones,
      buttonLayouts,
      edgeTypes,
      multiNodeStates,
      edgeLabels
    };
  }

  /**
   * Валидирует данные бота на корректность
   */
  static validateBotData(botData: BotConfiguration): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Проверяем наличие обязательных полей
    if (!botData.nodes || !Array.isArray(botData.nodes)) {
      errors.push('Отсутствует массив узлов');
    }

    if (!botData.connections || !Array.isArray(botData.connections)) {
      errors.push('Отсутствует массив соединений');
    }

    // Проверяем узлы
    botData.nodes?.forEach((node, index) => {
      if (!node.id) {
        errors.push(`Узел ${index} не имеет ID`);
      }
      if (!node.type) {
        errors.push(`Узел ${node.id} не имеет типа`);
      }
      if (!node.position || typeof node.position.x !== 'number' || typeof node.position.y !== 'number') {
        errors.push(`Узел ${node.id} имеет некорректную позицию`);
      }
    });

    // Проверяем соединения
    const nodeIds = new Set(botData.nodes?.map(n => n.id) || []);
    botData.connections?.forEach((connection, index) => {
      if (!connection.id) {
        errors.push(`Соединение ${index} не имеет ID`);
      }
      if (!nodeIds.has(connection.sourceNodeId)) {
        errors.push(`Соединение ${connection.id} ссылается на несуществующий исходный узел ${connection.sourceNodeId}`);
      }
      if (!nodeIds.has(connection.targetNodeId)) {
        errors.push(`Соединение ${connection.id} ссылается на несуществующий целевой узел ${connection.targetNodeId}`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Создает пустую конфигурацию бота
   */
  static createEmptyBotConfiguration(): BotConfiguration {
    return {
      nodes: [],
      connections: [],
      variables: {},
      settings: {}
    };
  }

  /**
   * Клонирует конфигурацию бота (глубокое копирование)
   */
  static cloneBotConfiguration(botData: BotConfiguration): BotConfiguration {
    return JSON.parse(JSON.stringify(botData));
  }

  /**
   * Исправляет поврежденные данные бота
   */
  static repairBotData(botData: any): { repairedData: BotConfiguration; repairs: string[] } {
    const repairs: string[] = [];
    const repairedData: BotConfiguration = {
      nodes: [],
      connections: [],
      variables: {},
      settings: {}
    };

    // Исправляем узлы
    if (Array.isArray(botData.nodes)) {
      repairedData.nodes = botData.nodes.map((node: any, index: number) => {
        const repairedNode: BotNodeData = {
          id: node.id || `node_${index}`,
          type: node.type || 'default',
          position: node.position || { x: index * 200, y: 100 },
          config: node.config || {}
        };

        if (!node.id) {
          repairs.push(`Добавлен ID для узла #${index}: ${repairedNode.id}`);
        }
        if (!node.type) {
          repairs.push(`Добавлен тип по умолчанию для узла ${repairedNode.id}`);
        }
        if (!node.position) {
          repairs.push(`Добавлена позиция по умолчанию для узла ${repairedNode.id}`);
        }

        return repairedNode;
      });
    } else {
      repairs.push('Создан пустой массив узлов');
    }

    // Исправляем соединения
    if (Array.isArray(botData.connections)) {
      const nodeIds = new Set(repairedData.nodes.map(n => n.id));
      
      repairedData.connections = botData.connections
        .map((connection: any, index: number) => {
          const repairedConnection: BotConnectionData = {
            id: connection.id || `connection_${index}`,
            sourceNodeId: connection.sourceNodeId,
            targetNodeId: connection.targetNodeId,
            sourceOutput: connection.sourceOutput || 'output',
            targetInput: connection.targetInput || 'input'
          };

          if (!connection.id) {
            repairs.push(`Добавлен ID для соединения #${index}: ${repairedConnection.id}`);
          }

          return repairedConnection;
        })
        .filter((connection: BotConnectionData) => {
          // Удаляем соединения с несуществующими узлами
          if (!nodeIds.has(connection.sourceNodeId) || !nodeIds.has(connection.targetNodeId)) {
            repairs.push(`Удалено соединение ${connection.id} с несуществующими узлами`);
            return false;
          }
          return true;
        });
    } else {
      repairs.push('Создан пустой массив соединений');
    }

    // Исправляем переменные и настройки
    repairedData.variables = botData.variables || {};
    repairedData.settings = botData.settings || {};

    if (!botData.variables) {
      repairs.push('Добавлен пустой объект переменных');
    }
    if (!botData.settings) {
      repairs.push('Добавлен пустой объект настроек');
    }

    return { repairedData, repairs };
  }

  /**
   * Мигрирует данные бота из старых форматов в новый
   */
  static migrateBotData(botData: any, fromVersion: string = 'unknown'): { 
    migratedData: BotConfiguration; 
    migrations: string[] 
  } {
    const migrations: string[] = [];
    let migratedData = { ...botData };

    // Миграция с версии 1.0 (старый формат команд)
    if (fromVersion === '1.0' || this.detectOldCommandFormat(botData)) {
      migratedData = this.migrateFromV1(migratedData, migrations);
    }

    // Миграция узлов без категорий
    if (migratedData.nodes) {
      migratedData.nodes = migratedData.nodes.map((node: any) => {
        if (!node.category) {
          // Определяем категорию по типу
          const category = this.inferCategoryFromType(node.type);
          if (category !== node.category) {
            migrations.push(`Добавлена категория "${category}" для узла ${node.id}`);
            return { ...node, category };
          }
        }
        return node;
      });
    }

    // Миграция соединений без портов
    if (migratedData.connections) {
      migratedData.connections = migratedData.connections.map((connection: any) => {
        const updated = { ...connection };
        
        if (!connection.sourceOutput) {
          updated.sourceOutput = 'output';
          migrations.push(`Добавлен sourceOutput для соединения ${connection.id}`);
        }
        
        if (!connection.targetInput) {
          updated.targetInput = 'input';
          migrations.push(`Добавлен targetInput для соединения ${connection.id}`);
        }
        
        return updated;
      });
    }

    return { migratedData, migrations };
  }

  /**
   * Определяет старый формат команд
   */
  private static detectOldCommandFormat(botData: any): boolean {
    if (!botData.nodes) return false;
    
    return botData.nodes.some((node: any) => 
      node.type === 'command' && 
      node.config && 
      typeof node.config.command === 'string' &&
      !node.config.triggerType
    );
  }

  /**
   * Миграция с версии 1.0
   */
  private static migrateFromV1(botData: any, migrations: string[]): any {
    const migrated = { ...botData };
    
    if (migrated.nodes) {
      migrated.nodes = migrated.nodes.map((node: any) => {
        if (node.type === 'command' && node.config.command) {
          // Конвертируем старый формат команд в новый
          const newConfig = {
            ...node.config,
            triggerType: 'command',
            command: node.config.command
          };
          
          migrations.push(`Мигрирован узел команды ${node.id} с версии 1.0`);
          
          return {
            ...node,
            type: 'trigger-command',
            category: 'triggers',
            config: newConfig
          };
        }
        return node;
      });
    }
    
    return migrated;
  }

  /**
   * Определяет категорию узла по его типу
   */
  private static inferCategoryFromType(nodeType: string): string {
    const typeToCategory: Record<string, string> = {
      'command': 'triggers',
      'trigger-command': 'triggers',
      'entry-point': 'triggers',
      'webhook': 'triggers',
      
      'condition': 'conditions',
      'text-condition': 'conditions',
      'switch': 'conditions',
      
      'send-message': 'actions',
      'action-send-message': 'actions',
      'interactive-menu': 'actions',
      'media-action': 'actions',
      
      'data': 'data',
      'variable': 'data',
      'random-number': 'data',
      
      'integration': 'integrations',
      'http-request': 'integrations',
      'api-call': 'integrations'
    };

    return typeToCategory[nodeType] || 'actions';
  }

  /**
   * Создает резервную копию данных перед миграцией
   */
  static createBackup(botData: BotConfiguration, reason: string = 'migration'): {
    backup: BotConfiguration;
    timestamp: string;
    reason: string;
  } {
    return {
      backup: this.cloneBotConfiguration(botData),
      timestamp: new Date().toISOString(),
      reason
    };
  }

  /**
   * Проверяет совместимость данных с системой выполнения
   */
  static validateRuntimeCompatibility(botData: BotConfiguration): {
    isCompatible: boolean;
    issues: string[];
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Проверяем наличие точек входа
    const entryPoints = botData.nodes.filter(node => 
      node.type === 'entry-point' || 
      node.type === 'command' || 
      node.type === 'trigger-command'
    );

    if (entryPoints.length === 0) {
      issues.push('Отсутствуют точки входа - бот не будет реагировать на события');
      recommendations.push('Добавьте узел entry-point или trigger-command');
    }

    // Проверяем наличие действий
    const actions = botData.nodes.filter(node => 
      node.type.includes('action') || 
      node.type === 'send-message' ||
      node.type === 'interactive-menu'
    );

    if (actions.length === 0) {
      issues.push('Отсутствуют узлы действий - бот не будет выполнять операции');
      recommendations.push('Добавьте узлы действий (send-message, interactive-menu)');
    }

    // Проверяем изолированные узлы
    const connectedNodeIds = new Set();
    botData.connections.forEach(conn => {
      connectedNodeIds.add(conn.sourceNodeId);
      connectedNodeIds.add(conn.targetNodeId);
    });

    const isolatedNodes = botData.nodes.filter(node => !connectedNodeIds.has(node.id));
    if (isolatedNodes.length > 0) {
      issues.push(`Найдено ${isolatedNodes.length} изолированных узлов`);
      recommendations.push('Подключите изолированные узлы к основной логике бота');
    }

    return {
      isCompatible: issues.length === 0,
      issues,
      recommendations
    };
  }
}

export default DataAdapter;