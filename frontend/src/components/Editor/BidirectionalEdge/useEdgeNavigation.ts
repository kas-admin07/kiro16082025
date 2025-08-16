import { useState, useCallback, useEffect } from 'react';
import { Node, Edge } from 'reactflow';
import { NavigationState } from './types';

interface EdgeNavigationEvent {
  edgeId: string;
  direction: 'forward' | 'backward';
  sourceId: string;
  targetId: string;
}

export const useEdgeNavigation = (nodes: Node[], edges: Edge[]) => {
  const [navigationState, setNavigationState] = useState<NavigationState>({
    isNavigating: false,
    currentPath: [],
    direction: 'forward'
  });

  const [highlightedPath, setHighlightedPath] = useState<string[]>([]);

  // Обработчик навигации по стрелке
  const handleEdgeNavigation = useCallback((event: CustomEvent<EdgeNavigationEvent>) => {
    const { /* edgeId, */ direction, sourceId, targetId } = event.detail;
    
    setNavigationState(prev => ({
      ...prev,
      isNavigating: true,
      direction,
      currentPath: [sourceId, targetId]
    }));

    // Подсвечиваем путь навигации
    setHighlightedPath([sourceId, targetId]);

    // Находим узлы для фокусировки
    const targetNodeId = direction === 'forward' ? targetId : sourceId;
    const targetNode = nodes.find(node => node.id === targetNodeId);

    if (targetNode) {
      // Эмитируем событие для фокусировки на узле
      const focusEvent = new CustomEvent('nodeFocus', {
        detail: {
          nodeId: targetNodeId,
          position: targetNode.position,
          direction
        }
      });
      window.dispatchEvent(focusEvent);
    }

    // Сбрасываем состояние навигации через 2 секунды
    setTimeout(() => {
      setNavigationState(prev => ({
        ...prev,
        isNavigating: false,
        currentPath: []
      }));
      setHighlightedPath([]);
    }, 2000);
  }, [nodes]);

  // Подписываемся на события навигации
  useEffect(() => {
    const handleNavigation = (event: Event) => {
      handleEdgeNavigation(event as CustomEvent<EdgeNavigationEvent>);
    };

    window.addEventListener('edgeNavigation', handleNavigation);
    
    return () => {
      window.removeEventListener('edgeNavigation', handleNavigation);
    };
  }, [handleEdgeNavigation]);

  // Функция для получения стиля стрелки с учетом навигации
  const getEdgeStyle = useCallback((edgeId: string) => {
    const isHighlighted = highlightedPath.length > 0 && 
      edges.some(edge => 
        edge.id === edgeId && 
        (highlightedPath.includes(edge.source) || highlightedPath.includes(edge.target))
      );

    return {
      stroke: isHighlighted ? '#10b981' : '#6b7280',
      strokeWidth: isHighlighted ? 3 : 2,
      strokeDasharray: isHighlighted ? '5,5' : undefined,
      animation: isHighlighted ? 'dash 1s linear infinite' : undefined
    };
  }, [highlightedPath, edges]);

  // Функция для получения данных стрелки с навигацией
  const getEdgeData = useCallback((edgeId: string) => {
    const isNavigating = navigationState.isNavigating && 
      edges.some(edge => edge.id === edgeId && 
        (navigationState.currentPath.includes(edge.source) || 
         navigationState.currentPath.includes(edge.target))
      );

    return {
      isBidirectional: true,
      isNavigating,
      currentDirection: navigationState.direction
    };
  }, [navigationState, edges]);

  // Функция для программной навигации
  const navigateToNode = useCallback((nodeId: string, fromNodeId?: string) => {
    const targetNode = nodes.find(node => node.id === nodeId);
    if (!targetNode) return;

    // Если указан исходный узел, находим соединяющую стрелку
    if (fromNodeId) {
      const connectingEdge = edges.find(edge => 
        (edge.source === fromNodeId && edge.target === nodeId) ||
        (edge.source === nodeId && edge.target === fromNodeId)
      );

      if (connectingEdge) {
        const direction = connectingEdge.source === fromNodeId ? 'forward' : 'backward';
        
        // Эмитируем событие навигации
        const navigationEvent = new CustomEvent('edgeNavigation', {
          detail: {
            edgeId: connectingEdge.id!,
            direction,
            sourceId: fromNodeId,
            targetId: nodeId
          }
        });
        
        window.dispatchEvent(navigationEvent);
      }
    } else {
      // Просто фокусируемся на узле
      const focusEvent = new CustomEvent('nodeFocus', {
        detail: {
          nodeId,
          position: targetNode.position,
          direction: 'forward'
        }
      });
      window.dispatchEvent(focusEvent);
    }
  }, [nodes, edges]);

  return {
    navigationState,
    highlightedPath,
    getEdgeStyle,
    getEdgeData,
    navigateToNode
  };
};