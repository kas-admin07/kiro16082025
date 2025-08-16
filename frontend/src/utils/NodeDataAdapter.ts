/**
 * Адаптер данных узлов для преобразования существующих узлов в формат ImprovedNode
 * Обеспечивает обратную совместимость и современное отображение
 * Версия с мемоизацией для предотвращения мигания схемы
 */

import { useMemo } from 'react';

export interface ImprovedNodeData {
  label: string;
  description?: string;
  icon?: string;
  category: 'trigger' | 'action' | 'condition' | 'data';
  content?: ContentPreview;
  isEntryPoint?: boolean;
}

export interface ContentPreview {
  text?: string;
  buttons?: Array<{ text: string; primary?: boolean }>;
  status?: 'success' | 'error' | 'warning';
}

export interface OriginalNodeData {
  id: string;
  type: string;
  config?: any;
  position: { x: number; y: number };
}

/**
 * Маппинг типов узлов к категориям
 */
const NODE_CATEGORIES: Record<string, 'trigger' | 'action' | 'condition' | 'data'> = {
  // Триггеры
  'trigger-command': 'trigger',
  'entry-point': 'trigger',
  'webhook-trigger': 'trigger',
  'text-trigger': 'trigger',
  
  // Действия
  'send_message': 'action',
  'interactive-menu': 'action',
  'send-photo': 'action',
  'http-request': 'action',
  'save-data': 'action',
  'load-data': 'action',
  
  // Условия
  'text-condition': 'condition',
  'user-condition': 'condition',
  'switch-condition': 'condition',
  'data-condition': 'condition',
  
  // Данные
  'random_number': 'data',
  'user-data': 'data',
  'variable': 'data',
  'counter': 'data'
};

/**
 * Маппинг типов узлов к иконкам
 */
const NODE_ICONS: Record<string, string> = {
  // Триггеры
  'trigger-command': '⚡',
  'entry-point': '🚀',
  'webhook-trigger': '🔗',
  'text-trigger': '💬',
  
  // Действия
  'send_message': '💬',
  'interactive-menu': '📋',
  'send-photo': '📷',
  'http-request': '🌐',
  'save-data': '💾',
  'load-data': '📂',
  
  // Условия
  'text-condition': '🔤',
  'user-condition': '👤',
  'switch-condition': '🔀',
  'data-condition': '📊',
  
  // Данные
  'random_number': '🎲',
  'user-data': '👤',
  'variable': '📝',
  'counter': '🔢'
};

/**
 * Класс адаптера данных узлов
 */
export class NodeDataAdapter {
  /**
   * Адаптирует данные узла в формат ImprovedNode
   */
  static adaptNodeData(nodeType: string, originalData: OriginalNodeData): ImprovedNodeData {
    const category = this.getCategory(nodeType);
    const icon = this.getIcon(nodeType);
    const label = this.getLabel(nodeType, originalData);
    const content = this.getPreviewContent(nodeType, originalData);
    const isEntryPoint = nodeType === 'entry-point';

    return {
      label,
      icon,
      category,
      content,
      isEntryPoint,
      description: originalData.config?.description
    };
  }

  /**
   * Определяет категорию узла по его типу
   */
  static getCategory(type: string): 'trigger' | 'action' | 'condition' | 'data' {
    return NODE_CATEGORIES[type] || 'action';
  }

  /**
   * Получает иконку для типа узла
   */
  static getIcon(type: string): string {
    return NODE_ICONS[type] || '⚙️';
  }

  /**
   * Генерирует читаемое название узла
   */
  static getLabel(type: string, data: OriginalNodeData): string {
    const config = data.config || {};

    switch (type) {
      case 'trigger-command':
        return `Команда ${config.command || '/start'}`;
      
      case 'entry-point':
        return 'Точка входа';
      
      case 'send_message':
        return 'Отправить сообщение';
      
      case 'interactive-menu':
        return config.title || 'Интерактивное меню';
      
      case 'random_number':
        return `Случайное число (${config.min || 1}-${config.max || 100})`;
      
      case 'text-condition':
        return 'Проверка текста';
      
      case 'user-condition':
        return 'Проверка пользователя';
      
      case 'switch-condition':
        return 'Переключатель';
      
      case 'send-photo':
        return 'Отправить фото';
      
      case 'http-request':
        return `HTTP запрос (${config.method || 'GET'})`;
      
      case 'save-data':
        return 'Сохранить данные';
      
      case 'load-data':
        return 'Загрузить данные';
      
      case 'webhook-trigger':
        return 'Webhook триггер';
      
      case 'text-trigger':
        return 'Текстовый триггер';
      
      default:
        return config.label || config.title || this.formatTypeName(type);
    }
  }

  /**
   * Генерирует превью содержимого узла
   */
  static getPreviewContent(type: string, data: OriginalNodeData): ContentPreview | undefined {
    const config = data.config || {};

    switch (type) {
      case 'trigger-command':
        return {
          text: config.command || '/start'
        };
      
      case 'send_message':
        const messageText = config.text || config.message;
        return {
          text: messageText ? this.truncateText(messageText, 50) : 'Нажмите для настройки'
        };
      
      case 'interactive-menu':
        const buttons = config.buttons || [];
        return {
          text: config.message ? this.truncateText(config.message, 40) : undefined,
          buttons: buttons.slice(0, 3).map((btn: any) => ({
            text: btn.text || btn.label || 'Кнопка',
            primary: btn.primary || false
          }))
        };
      
      case 'random_number':
        return {
          text: `${config.min || 1} - ${config.max || 100}`
        };
      
      case 'text-condition':
        return {
          text: config.condition || config.text ? this.truncateText(config.condition || config.text, 30) : 'Условие не задано'
        };
      
      case 'user-condition':
        return {
          text: config.userField || 'ID пользователя'
        };
      
      case 'http-request':
        return {
          text: `${config.method || 'GET'} ${config.url ? this.truncateText(config.url, 30) : 'URL не задан'}`
        };
      
      case 'send-photo':
        return {
          text: config.photo ? 'Фото настроено' : 'Фото не выбрано'
        };
      
      case 'save-data':
        return {
          text: config.key ? `Ключ: ${config.key}` : 'Ключ не задан'
        };
      
      case 'load-data':
        return {
          text: config.key ? `Ключ: ${config.key}` : 'Ключ не задан'
        };
      
      default:
        // Для неизвестных типов показываем базовую информацию
        if (config.text || config.message) {
          return {
            text: this.truncateText(config.text || config.message, 40)
          };
        }
        return {
          text: 'Нажмите для настройки'
        };
    }
  }

  /**
   * Обрезает текст до указанной длины
   */
  private static truncateText(text: string, maxLength: number): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  /**
   * Форматирует техническое название типа в читаемое
   */
  private static formatTypeName(type: string): string {
    return type
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Проверяет, поддерживается ли тип узла
   */
  static isSupported(type: string): boolean {
    return type in NODE_CATEGORIES || type in NODE_ICONS;
  }

  /**
   * Получает список всех поддерживаемых типов узлов
   */
  static getSupportedTypes(): string[] {
    return Object.keys(NODE_CATEGORIES);
  }

  /**
   * Получает статистику по категориям узлов
   */
  static getCategoryStats(nodes: OriginalNodeData[]): Record<string, number> {
    const stats: Record<string, number> = {
      trigger: 0,
      action: 0,
      condition: 0,
      data: 0
    };

    nodes.forEach(node => {
      const category = this.getCategory(node.type);
      stats[category]++;
    });

    return stats;
  }
}

/**
 * Хук для мемоизированной адаптации данных узла
 * Предотвращает ненужные ререндеры и мигание схемы
 */
export function useAdaptedNodeData(nodeType: string, originalData: OriginalNodeData): ImprovedNodeData {
  return useMemo(() => {
    return NodeDataAdapter.adaptNodeData(nodeType, originalData);
  }, [nodeType, originalData.id, originalData.type, JSON.stringify(originalData.config)]);
}

/**
 * Хук для мемоизированной адаптации массива узлов
 */
export function useAdaptedNodesData(nodes: OriginalNodeData[]): ImprovedNodeData[] {
  return useMemo(() => {
    return nodes.map(node => NodeDataAdapter.adaptNodeData(node.type, node));
  }, [nodes.length, nodes.map(n => `${n.id}-${n.type}-${JSON.stringify(n.config)}`).join(',')]);
}

export default NodeDataAdapter;