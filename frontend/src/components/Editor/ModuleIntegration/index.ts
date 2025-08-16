/**
 * Модуль интеграции всех компонентов редактора
 * Обеспечивает упрощенное управление и координацию между модулями
 */

// Примечание: ModuleStatusPanel, useSimpleModuleManager и SimpleModuleManager удалены
// в рамках упрощения интерфейса редактора. Все функции модулей теперь интегрированы
// напрямую в SimplifiedEditor.

export { default as IntegratedEditor } from './IntegratedEditor';

// Утилиты для интеграции
export const createIntegratedEditorConfig = (overrides: Partial<any> = {}) => ({
  enableButtonLayouts: true,
  enableBidirectionalEdges: true,
  enableColorZones: true,
  enableMultiNodes: true,
  // enableNodeRegistry удален - используется только useNodeDictionary
  enableCanvasLogger: true,
  ...overrides
});

// Константы для интеграции
export const MODULE_INTEGRATION_EVENTS = {
  MODULE_ENABLED: 'module_enabled',
  MODULE_DISABLED: 'module_disabled',
  STATE_SYNCED: 'state_synced',
  COMPATIBILITY_CHECKED: 'compatibility_checked'
} as const;

export const MODULE_NAMES = {
  BUTTON_LAYOUT: 'ButtonLayout',
  BIDIRECTIONAL_EDGE: 'BidirectionalEdge',
  COLOR_ZONES: 'ColorZones',
  MULTI_NODE: 'MultiNode',
  // NODE_REGISTRY удален - используется только useNodeDictionary
  CANVAS_LOGGER: 'CanvasLogger'
} as const;