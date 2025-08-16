/**
 * Утилита для миграции данных модулей из старого формата в упрощенный
 * Обеспечивает сохранение всех пользовательских данных при переходе к SimplifiedEditor
 */

import { Node, Edge } from 'reactflow';
import { ColorZone } from '../components/Editor/ColorZones/types';

// ModuleData и ModuleConfig типы перенесены локально после удаления SimpleModuleManager
export type ModuleData = {
  buttonLayouts: Record<string, any>;
  edgeLabels: Record<string, string>;
  colorZones: any[];
  expandedNodes: Set<string>;
};

export type ModuleConfig = {
  enableButtonLayouts: boolean;
  enableBidirectionalEdges: boolean;
  enableColorZones: boolean;
  enableMultiNodes: boolean;
  enableCanvasLogger: boolean;
};

// Типы для старого формата данных модулей
interface LegacyModuleData {
  // Старый формат цветовых зон
  colorZones?: Array<{
    id: string;
    name?: string;
    color: string;
    nodeIds: string[];
    position?: { x: number; y: number };
    size?: { width: number; height: number };
    created?: string | Date;
    updated?: string | Date;
  }>;
  
  // Старый формат подписей стрелок
  edgeLabels?: Record<string, string>;
  edgeTypes?: Record<string, string>;
  
  // Старый формат мульти-узлов
  multiNodeStates?: Record<string, {
    isExpanded: boolean;
    children?: any[];
    buttonLayout?: string;
  }>;
  
  // Старый формат кнопочных раскладок
  buttonLayouts?: Record<string, any>;
  
  // Старые настройки модулей
  moduleSettings?: {
    colorZones?: { enabled: boolean };
    edgeLabels?: { enabled: boolean };
    multiNodes?: { enabled: boolean };
    canvasLogger?: { enabled: boolean };
  };
  
  // Любые другие старые поля
  [key: string]: any;
}

// Типы для нового упрощенного формата
interface SimplifiedModuleData {
  // Цветовые зоны в новом формате
  colorZones: ColorZone[];
  
  // Подписи стрелок
  edgeLabels: Record<string, string>;
  
  // Развернутые узлы (мульти-узлы)
  expandedNodes: Set<string>;
  
  // Кнопочные раскладки
  buttonLayouts: Record<string, any>;
  
  // Метаданные миграции
  _migration?: {
    version: number;
    migratedAt: string;
    originalVersion?: number;
  };
}

class ModuleDataMigration {
  private static readonly CURRENT_VERSION = 2;
  private static readonly MIGRATION_KEY = 'module_data_migration';

  /**
   * Проверяет, нужна ли миграция данных модулей
   */
  static needsMigration(data: any): boolean {
    // Если данные уже в новом формате
    if (data._migration?.version >= this.CURRENT_VERSION) {
      return false;
    }

    // Если есть старые поля, нужна миграция
    return !!(
      data.moduleData || 
      data.colorZones || 
      data.edgeTypes || 
      data.multiNodeStates ||
      data.moduleSettings
    );
  }

  /**
   * Мигрирует данные модулей из старого формата в новый
   */
  static migrateModuleData(
    legacyData: LegacyModuleData, 
    nodes: Node[] = [], 
    edges: Edge[] = []
  ): SimplifiedModuleData {
    console.log('Начинаем миграцию данных модулей...');

    // Создаем резервную копию
    this.createBackup(legacyData);

    const migratedData: SimplifiedModuleData = {
      colorZones: [],
      edgeLabels: {},
      expandedNodes: new Set<string>(),
      buttonLayouts: {},
      _migration: {
        version: this.CURRENT_VERSION,
        migratedAt: new Date().toISOString(),
        originalVersion: 1
      }
    };

    // Мигрируем цветовые зоны
    if (legacyData.colorZones && Array.isArray(legacyData.colorZones)) {
      migratedData.colorZones = this.migrateColorZones(legacyData.colorZones, nodes);
      console.log(`Мигрировано ${migratedData.colorZones.length} цветовых зон`);
    }

    // Мигрируем подписи стрелок
    if (legacyData.edgeLabels) {
      migratedData.edgeLabels = this.migrateEdgeLabels(legacyData.edgeLabels, edges);
      console.log(`Мигрировано ${Object.keys(migratedData.edgeLabels).length} подписей стрелок`);
    }

    // Мигрируем состояния мульти-узлов
    if (legacyData.multiNodeStates) {
      migratedData.expandedNodes = this.migrateMultiNodeStates(legacyData.multiNodeStates, nodes);
      console.log(`Мигрировано ${migratedData.expandedNodes.size} развернутых узлов`);
    }

    // Мигрируем кнопочные раскладки
    if (legacyData.buttonLayouts) {
      migratedData.buttonLayouts = this.migrateButtonLayouts(legacyData.buttonLayouts, nodes);
      console.log(`Мигрировано ${Object.keys(migratedData.buttonLayouts).length} кнопочных раскладок`);
    }

    console.log('Миграция данных модулей завершена успешно');
    return migratedData;
  }

  /**
   * Мигрирует цветовые зоны
   */
  private static migrateColorZones(legacyZones: any[], nodes: Node[]): ColorZone[] {
    const nodeIds = new Set(nodes.map(n => n.id));
    
    return legacyZones
      .filter(zone => zone && zone.id)
      .map(zone => {
        // Фильтруем только существующие узлы
        const validNodeIds = (zone.nodeIds || []).filter((id: string) => nodeIds.has(id));
        
        return {
          id: zone.id,
          name: zone.name || `Зона ${zone.id}`,
          color: zone.color || '#3b82f6',
          backgroundColor: zone.backgroundColor || `${zone.color}20` || 'rgba(59, 130, 246, 0.1)',
          nodeIds: validNodeIds,
          position: zone.position || { x: 0, y: 0 },
          size: zone.size || { width: 200, height: 150 },
          created: zone.created ? new Date(zone.created) : new Date(),
          updated: zone.updated ? new Date(zone.updated) : new Date()
        } as ColorZone;
      })
      .filter(zone => zone.nodeIds.length > 0); // Убираем пустые зоны
  }

  /**
   * Мигрирует подписи стрелок
   */
  private static migrateEdgeLabels(legacyLabels: Record<string, string>, edges: Edge[]): Record<string, string> {
    const edgeIds = new Set(edges.map(e => e.id));
    const migratedLabels: Record<string, string> = {};

    // Переносим только подписи для существующих стрелок
    for (const [edgeId, label] of Object.entries(legacyLabels)) {
      if (edgeIds.has(edgeId) && label && label.trim()) {
        migratedLabels[edgeId] = label.trim();
      }
    }

    return migratedLabels;
  }

  /**
   * Мигрирует состояния мульти-узлов
   */
  private static migrateMultiNodeStates(legacyStates: Record<string, any>, nodes: Node[]): Set<string> {
    const nodeIds = new Set(nodes.map(n => n.id));
    const expandedNodes = new Set<string>();

    // Переносим только развернутые узлы, которые еще существуют
    for (const [nodeId, state] of Object.entries(legacyStates)) {
      if (nodeIds.has(nodeId) && state && state.isExpanded === true) {
        expandedNodes.add(nodeId);
      }
    }

    return expandedNodes;
  }

  /**
   * Мигрирует кнопочные раскладки
   */
  private static migrateButtonLayouts(legacyLayouts: Record<string, any>, nodes: Node[]): Record<string, any> {
    const nodeIds = new Set(nodes.map(n => n.id));
    const migratedLayouts: Record<string, any> = {};

    // Переносим только раскладки для существующих узлов
    for (const [nodeId, layout] of Object.entries(legacyLayouts)) {
      if (nodeIds.has(nodeId) && layout) {
        migratedLayouts[nodeId] = layout;
      }
    }

    return migratedLayouts;
  }

  /**
   * Мигрирует данные бота целиком
   */
  static migrateBotConfiguration(botData: any): any {
    if (!botData || !botData.configuration) {
      return botData;
    }

    const config = botData.configuration;
    
    // Проверяем, нужна ли миграция
    if (!this.needsMigration(config)) {
      return botData;
    }

    console.log(`Миграция конфигурации бота: ${botData.name || botData.id}`);

    // Извлекаем данные модулей из разных мест
    const legacyModuleData: LegacyModuleData = {
      ...config.moduleData,
      colorZones: config.moduleData?.colorZones || config.colorZones,
      edgeLabels: config.moduleData?.edgeLabels || config.edgeLabels,
      edgeTypes: config.moduleData?.edgeTypes || config.edgeTypes,
      multiNodeStates: config.moduleData?.multiNodeStates || config.multiNodeStates,
      buttonLayouts: config.moduleData?.buttonLayouts || config.buttonLayouts,
      moduleSettings: config.moduleData?.moduleSettings || config.moduleSettings
    };

    // Мигрируем данные модулей
    const migratedModuleData = this.migrateModuleData(
      legacyModuleData,
      config.nodes || [],
      config.connections?.map((conn: any) => ({
        id: conn.id,
        source: conn.sourceNodeId,
        target: conn.targetNodeId
      })) || []
    );

    // Обновляем конфигурацию
    const newConfig = {
      ...config,
      // Новые данные модулей
      moduleData: migratedModuleData,
      // Убираем старые поля
      colorZones: undefined,
      edgeLabels: undefined,
      edgeTypes: undefined,
      multiNodeStates: undefined,
      moduleSettings: undefined
    };

    // Очищаем undefined поля
    Object.keys(newConfig).forEach(key => {
      if (newConfig[key] === undefined) {
        delete newConfig[key];
      }
    });

    return {
      ...botData,
      configuration: newConfig,
      _migrated: {
        moduleData: true,
        migratedAt: new Date().toISOString(),
        version: this.CURRENT_VERSION
      }
    };
  }

  /**
   * Создает резервную копию данных перед миграцией
   */
  private static createBackup(data: any): string {
    const backupKey = `${this.MIGRATION_KEY}_backup_${Date.now()}`;
    const backup = {
      data: JSON.parse(JSON.stringify(data)),
      timestamp: new Date().toISOString(),
      type: 'module_data_migration'
    };

    try {
      localStorage.setItem(backupKey, JSON.stringify(backup));
      console.log(`Создана резервная копия данных модулей: ${backupKey}`);
      return backupKey;
    } catch (error) {
      console.warn('Не удалось создать резервную копию в localStorage:', error);
      return '';
    }
  }

  /**
   * Восстанавливает данные из резервной копии
   */
  static restoreFromBackup(backupKey: string): any | null {
    try {
      const backupData = localStorage.getItem(backupKey);
      if (!backupData) {
        console.warn(`Резервная копия не найдена: ${backupKey}`);
        return null;
      }

      const backup = JSON.parse(backupData);
      console.log(`Восстановление данных модулей из резервной копии: ${backupKey}`);
      
      return backup.data;
    } catch (error) {
      console.error('Ошибка восстановления данных модулей:', error);
      return null;
    }
  }

  /**
   * Получает список всех резервных копий
   */
  static getBackupList(): Array<{ key: string; timestamp: string; type: string }> {
    const backups: Array<{ key: string; timestamp: string; type: string }> = [];
    
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.MIGRATION_KEY)) {
          const data = localStorage.getItem(key);
          if (data) {
            const backup = JSON.parse(data);
            backups.push({
              key,
              timestamp: backup.timestamp,
              type: backup.type || 'unknown'
            });
          }
        }
      }
    } catch (error) {
      console.error('Ошибка получения списка резервных копий:', error);
    }

    return backups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  /**
   * Очищает старые резервные копии (старше 30 дней)
   */
  static cleanupOldBackups(): number {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    let cleanedCount = 0;
    const backups = this.getBackupList();
    
    for (const backup of backups) {
      const backupDate = new Date(backup.timestamp);
      if (backupDate < thirtyDaysAgo) {
        try {
          localStorage.removeItem(backup.key);
          cleanedCount++;
          console.log(`Удалена старая резервная копия: ${backup.key}`);
        } catch (error) {
          console.warn(`Не удалось удалить резервную копию ${backup.key}:`, error);
        }
      }
    }

    if (cleanedCount > 0) {
      console.log(`Очищено ${cleanedCount} старых резервных копий`);
    }

    return cleanedCount;
  }

  /**
   * Валидирует мигрированные данные
   */
  static validateMigratedData(data: SimplifiedModuleData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Проверяем структуру
    if (!Array.isArray(data.colorZones)) {
      errors.push('colorZones должен быть массивом');
    }

    if (typeof data.edgeLabels !== 'object' || data.edgeLabels === null) {
      errors.push('edgeLabels должен быть объектом');
    }

    if (!(data.expandedNodes instanceof Set)) {
      errors.push('expandedNodes должен быть Set');
    }

    if (typeof data.buttonLayouts !== 'object' || data.buttonLayouts === null) {
      errors.push('buttonLayouts должен быть объектом');
    }

    // Проверяем цветовые зоны
    for (const zone of data.colorZones) {
      if (!zone.id || !zone.name || !zone.color || !Array.isArray(zone.nodeIds)) {
        errors.push(`Некорректная цветовая зона: ${zone.id}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Получает статистику миграции
   */
  static getMigrationStats(originalData: any, migratedData: SimplifiedModuleData): {
    colorZones: { original: number; migrated: number };
    edgeLabels: { original: number; migrated: number };
    expandedNodes: { original: number; migrated: number };
    buttonLayouts: { original: number; migrated: number };
  } {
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

export default ModuleDataMigration;
export type { LegacyModuleData, SimplifiedModuleData };