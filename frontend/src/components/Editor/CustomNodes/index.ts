import StartNode from './StartNode';
import WebhookNode from './WebhookNode';
import SwitchNode from './SwitchNode';
import TriggerNode from './TriggerNode';
import ActionNode from './ActionNode';
import ConditionNode from './ConditionNode';
import DataNode from './DataNode';
import IntegrationNode from './IntegrationNode';
import ScenarioNode from './ScenarioNode';
import CommandTriggerNode from './CommandTriggerNode';
import MediaActionNode from './MediaActionNode';
import TextConditionNode from './TextConditionNode';
import InteractiveMenuNode from './InteractiveMenuNode';
import EntryPointNode from './EntryPointNode';
import UniversalNode from './UniversalNode';
import ImprovedNode from './ImprovedNode';
import { MultiNode } from '../MultiNode';

export const nodeTypes = {
  // Стартовый узел и точка входа
  'start': StartNode,
  'entry-point': EntryPointNode,
  
  // Мульти-узел
  'multi-node': MultiNode,
  
  // Новые улучшенные узлы
  'interactive-menu': InteractiveMenuNode,
  
  // Тестовые улучшенные узлы
  'improved-trigger': ImprovedNode,
  'improved-action': ImprovedNode,
  'improved-condition': ImprovedNode,
  'improved-data': ImprovedNode,
  
  // Новые типы узлов из схемы (используем UniversalNode)
  'send_message': UniversalNode,
  'send_message_with_keyboard': UniversalNode,
  'callback_handler': UniversalNode,
  'command': UniversalNode,
  
  // Webhook и маршрутизация (как в n8n)
  'webhook-telegram': WebhookNode,
  'webhook-http': WebhookNode,
  'switch-command': SwitchNode,
  'switch-condition': SwitchNode,
  
  // Триггеры (используем UniversalNode)
  'trigger-message': UniversalNode,
  'trigger-command': UniversalNode,
  'trigger-callback': UniversalNode,
  'trigger-inline': UniversalNode,
  
  // Действия (используем UniversalNode)
  'action-send-message': UniversalNode,
  'action-send-photo': UniversalNode,
  'action-send-video': UniversalNode,
  'action-send-audio': MediaActionNode,
  'action-send-document': MediaActionNode,
  'action-edit-message': ActionNode,
  'action-delete-message': ActionNode,
  
  // Условия (используем UniversalNode)
  'condition-text-contains': UniversalNode,
  'condition-text-equals': UniversalNode,
  'condition-user-role': UniversalNode,
  'condition-user-subscription': UniversalNode,
  'condition-time': UniversalNode,
  'condition-variable': UniversalNode,
  'condition': UniversalNode,
  
  // Данные (используем UniversalNode)
  'data-save': UniversalNode,
  'data-load': UniversalNode,
  'data-delete': UniversalNode,
  'data-variable-set': UniversalNode,
  'data-variable-get': UniversalNode,
  
  // Интеграции
  'integration-http': IntegrationNode,
  'integration-webhook': IntegrationNode,
  'integration-database': IntegrationNode,
  'integration-api': IntegrationNode,
  
  // Сценарии
  'scenario-welcome': ScenarioNode,
  'scenario-support': ScenarioNode,
  'scenario-survey': ScenarioNode,
  'scenario-quiz': ScenarioNode,
};

export { 
  StartNode,
  WebhookNode,
  SwitchNode,
  TriggerNode, 
  ActionNode, 
  ConditionNode, 
  DataNode, 
  IntegrationNode, 
  ScenarioNode,
  CommandTriggerNode,
  MediaActionNode,
  TextConditionNode,
  InteractiveMenuNode,
  EntryPointNode,
  UniversalNode,
  ImprovedNode,
  MultiNode
};