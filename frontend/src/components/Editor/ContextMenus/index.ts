export { default as NodeContextMenu } from './NodeContextMenu';
export { default as EdgeContextMenu } from './EdgeContextMenu';

// Типы для контекстных меню
export interface ContextMenuPosition {
  x: number;
  y: number;
}

export interface ContextMenuState {
  isVisible: boolean;
  position: ContextMenuPosition;
  targetId: string | null;
  targetType: 'node' | 'edge' | null;
}

// Утилиты для работы с контекстными меню
export const createContextMenuState = (): ContextMenuState => ({
  isVisible: false,
  position: { x: 0, y: 0 },
  targetId: null,
  targetType: null
});

export const showContextMenu = (
  _state: ContextMenuState,
  targetId: string,
  targetType: 'node' | 'edge',
  position: ContextMenuPosition
): ContextMenuState => ({
  isVisible: true,
  position,
  targetId,
  targetType
});

export const hideContextMenu = (state: ContextMenuState): ContextMenuState => ({
  ...state,
  isVisible: false,
  targetId: null,
  targetType: null
});

// Хук для управления контекстными меню
import { useState, useCallback } from 'react';

export const useContextMenu = () => {
  const [contextMenuState, setContextMenuState] = useState<ContextMenuState>(createContextMenuState);

  const showMenu = useCallback((
    targetId: string,
    targetType: 'node' | 'edge',
    position: ContextMenuPosition
  ) => {
    setContextMenuState(showContextMenu(contextMenuState, targetId, targetType, position));
  }, [contextMenuState]);

  const hideMenu = useCallback(() => {
    setContextMenuState(hideContextMenu);
  }, []);

  const handleContextMenu = useCallback((
    event: React.MouseEvent,
    targetId: string,
    targetType: 'node' | 'edge'
  ) => {
    event.preventDefault();
    event.stopPropagation();
    
    const position = {
      x: event.clientX,
      y: event.clientY
    };
    
    showMenu(targetId, targetType, position);
  }, [showMenu]);

  return {
    contextMenuState,
    showMenu,
    hideMenu,
    handleContextMenu
  };
};