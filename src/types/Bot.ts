/**
 * Типы данных для системы управления ботами
 * Основано на структуре bot_01_main_test_bot.json
 */

export interface BotPosition {
  x: number;
  y: number;
}

export interface BotButton {
  id: string;
  text: string;
  type: 'callback' | 'url' | 'text';
  value: string;
  row: number;
  column: number;
}

export interface BotNodeConfig {
  triggerType?: string;
  description?: string;
  title?: string;
  message?: string;
  parse_mode?: 'HTML' | 'Markdown';
  keyboardType?: 'inline' | 'reply';
  buttonsPerRow?: number;
  buttons?: BotButton[];
  label: string;
  icon: string;
  color: string;
}

export interface BotNode {
  id: string;
  type: 'entry-point' | 'interactive-menu' | 'message' | 'condition';
  position: BotPosition;
  config: BotNodeConfig;
}

export interface BotConnection {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceOutput: string;
  targetInput: string;
}

export interface BotConfiguration {
  nodes: BotNode[];
  connections: BotConnection[];
  variables: Record<string, any>;
  settings: Record<string, any>;
}

export interface BotTemplate {
  id: string;
  category: string;
  customizations: Record<string, any>;
}

export interface BotStats {
  messagesProcessed: number;
  activeUsers: number;
  lastActivity: string | null;
}

export interface BotMeta {
  lastModified: string;
  version: number;
  testBot?: boolean;
  realToken?: boolean;
}

export interface Bot {
  id: string;
  userId: number;
  name: string;
  description: string;
  token: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  messengerType: 'telegram' | 'whatsapp' | 'discord';
  useVisualEditor: boolean;
  configuration: BotConfiguration;
  template: BotTemplate;
  stats: BotStats;
  createdAt: string;
  updatedAt: string;
  _meta: BotMeta;
}

export interface BotCreateRequest {
  name: string;
  description: string;
  token: string;
  messengerType: 'telegram' | 'whatsapp' | 'discord';
  useVisualEditor?: boolean;
}

export interface BotUpdateRequest {
  name?: string;
  description?: string;
  token?: string;
  status?: 'draft' | 'active' | 'paused' | 'archived';
  configuration?: Partial<BotConfiguration>;
}

export interface BotListResponse {
  bots: Bot[];
  total: number;
  page: number;
  limit: number;
}

export interface BotApiError {
  code: string;
  message: string;
  details?: any;
}