export { default as SimplifiedEditor } from './SimplifiedEditor';
export type { SimplifiedEditorProps } from './SimplifiedEditor';

// Экспорт типов для встроенных функций модулей
export interface ModuleFunctions {
  // Цветовые зоны
  createColorZone: (nodeIds: string[], color: string, name?: string) => void;
  updateColorZone: (zoneId: string, updates: Partial<any>) => void;
  deleteColorZone: (zoneId: string) => void;
  
  // Подписи стрелок
  setEdgeLabel: (edgeId: string, label: string) => void;
  getEdgeLabel: (edgeId: string) => string;
  
  // Мульти-узлы
  toggleNodeExpansion: (nodeId: string) => void;
  isNodeExpanded: (nodeId: string) => boolean;
  
  // Кнопки узлов
  setNodeButtonLayout: (nodeId: string, layout: string) => void;
  getNodeButtonLayout: (nodeId: string) => string;
  
  // Логирование (опционально)
  log: (action: string, message: string, data?: any) => void;
}

export interface SimplifiedEditorState {
  // Основные данные
  nodes: any[];
  edges: any[];
  
  // Функции модулей (встроенные)
  colorZones: any[];
  edgeLabels: Record<string, string>;
  expandedNodes: Set<string>;
  buttonLayouts: Record<string, string>;
  
  // UI состояние
  selectedNodes: string[];
  selectedEdges: string[];
  
  // Настройки (упрощенные)
  settings: {
    showColorZones: boolean;
    showEdgeLabels: boolean;
    enableMultiNodes: boolean;
    debugMode: boolean;
  };
}