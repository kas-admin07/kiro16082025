import { Node } from 'reactflow';
import { EdgeType } from './types';

/**
 * Определяет тип стрелки на основе типов узлов и контекста
 */
export const detectEdgeType = (
  sourceNode: Node | undefined,
  targetNode: Node | undefined,
  sourceHandle?: string,
  // targetHandle?: string // Не используется
): EdgeType => {
  if (!sourceNode || !targetNode) {
    return 'normal';
  }

  // Условные связи - от узлов условий
  if (sourceNode.type === 'condition-text-contains' || 
      sourceNode.type === 'switch-condition' ||
      sourceHandle?.includes('true') || 
      sourceHandle?.includes('false')) {
    return 'conditional';
  }

  // Связи с ошибками - к узлам обработки ошибок или от них
  if (targetNode.type === 'error-handler' || 
      sourceNode.type === 'error-handler' ||
      sourceHandle?.includes('error') ||
      // targetHandle?.includes('error') // Не используется
      false) {
    return 'error';
  }

  // Двунаправленные связи - между узлами навигации
  if ((sourceNode.type === 'interactive-menu' && targetNode.type === 'interactive-menu') ||
      (sourceNode.type === 'scenario' && targetNode.type === 'scenario')) {
    return 'bidirectional';
  }

  // По умолчанию - обычная связь
  return 'normal';
};

/**
 * Получает подпись для стрелки на основе контекста
 */
export const getEdgeLabel = (
  sourceNode: Node | undefined,
  targetNode: Node | undefined,
  sourceHandle?: string
): string | undefined => {
  if (!sourceNode || !targetNode) {
    return '';
  }

  // Подписи для условных связей
  if (sourceHandle?.includes('true')) {
    return 'Да';
  }
  if (sourceHandle?.includes('false')) {
    return 'Нет';
  }

  // Подписи для ошибок
  if (sourceHandle?.includes('error')) {
    return 'Ошибка';
  }

  // Подписи для кнопок меню
  if (sourceNode.type === 'interactive-menu' && sourceHandle) {
    const buttonData = sourceNode.data?.buttons?.find((btn: any) => btn.id === sourceHandle);
    if (buttonData) {
      return buttonData.text.length > 15 ? `${buttonData.text.substring(0, 15)}...` : buttonData.text;
    }
  }

  return '';
};

/**
 * Определяет, должна ли связь быть двунаправленной
 */
export const shouldBeBidirectional = (
  sourceNode: Node | undefined,
  targetNode: Node | undefined
): boolean => {
  if (!sourceNode || !targetNode) {
    return false;
  }

  // Двунаправленные связи между сценариями
  if (sourceNode.type === 'scenario' && targetNode.type === 'scenario') {
    return true;
  }

  // Двунаправленные связи в интерактивных меню
  if (sourceNode.type === 'interactive-menu' && targetNode.type === 'interactive-menu') {
    return true;
  }

  return false;
};