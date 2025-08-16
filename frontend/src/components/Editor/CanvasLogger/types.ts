// Типы для системы логирования канваса

export type CanvasLogAction = 
  | 'NODE_EXPAND'
  | 'NODE_COLLAPSE'
  | 'DRAG_START'
  | 'DRAG_END'
  | 'DROP_SUCCESS'
  | 'DROP_FAILED'
  | 'CONNECTION_CREATE'
  | 'CONNECTION_DELETE'
  | 'NODE_ADD'
  | 'NODE_DELETE'
  | 'NODE_UPDATE'
  | 'NODE_SELECT'
  | 'EDGE_SELECT'
  | 'MODAL_OPEN'
  | 'MODAL_SAVE'
  | 'MODAL_CLOSE'
  | 'CATEGORY_CHANGE'
  | 'PANEL_TOGGLE'
  | 'VALIDATION_ERROR'
  | 'VALIDATION_WARNING'
  | 'SAVE_START'
  | 'SAVE_SUCCESS'
  | 'SAVE_ERROR'
  | 'LIBRARY_OPEN'
  | 'LIBRARY_CLOSE'
  | 'GROUP_CREATE'
  | 'GROUP_DELETE'
  | 'PORT_HOVER'
  | 'PORT_CLICK'
  | 'PORTS_HOVER_START'
  | 'PORT_CONNECTION_ATTEMPT'
  | 'GROUP_UPDATE'
  | 'COLOR_ZONE_CREATE'
  | 'COLOR_ZONE_UPDATE'
  | 'COLOR_ZONE_DELETE'
  | 'EDGE_LABEL_UPDATE'
  | 'MULTI_NODE_TOGGLE'
  | 'BUTTON_LAYOUT_UPDATE'
  | 'EDGE_DOUBLE_CLICK'
  | 'EDGE_CONTEXT_MENU'
  | 'EDGE_LABEL_EDIT';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface CanvasLogEntry {
  timestamp: number;
  action: CanvasLogAction;
  message?: string;
  level: LogLevel;
  data?: any;
  context?: Record<string, any>;
  nodeId?: string;
  sourceNodeId?: string;
  targetNodeId?: string;
  error?: boolean;
  metadata?: Record<string, any>;
}

export interface CanvasLoggerConfig {
  enabled: boolean;
  maxEntries: number;
  logToConsole: boolean;
  logToFile: boolean;
  clearOnRestart: boolean;
}

// Алиас для совместимости
export type LogEntry = CanvasLogEntry;