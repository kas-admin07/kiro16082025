import { EdgeProps } from 'reactflow';

export type EdgeType = 'normal' | 'conditional' | 'error' | 'bidirectional';

export interface BidirectionalEdgeData {
  isBidirectional?: boolean;
  edgeType?: EdgeType;
  label?: string;
  sourceLabel?: string;
  targetLabel?: string;
  isNavigating?: boolean;
  currentDirection?: 'forward' | 'backward';
  condition?: string;
  isError?: boolean;
}

export interface BidirectionalEdgeProps extends EdgeProps {
  data?: BidirectionalEdgeData;
}

export interface NavigationState {
  isNavigating: boolean;
  currentPath: string[];
  direction: 'forward' | 'backward';
}

export interface EdgeNavigationConfig {
  enableNavigation: boolean;
  highlightPath: boolean;
  animateNavigation: boolean;
  navigationSpeed: number;
}

export interface EdgeTypeConfig {
  type: EdgeType;
  name: string;
  description: string;
  color: string;
  strokeDasharray?: string;
  markerType: 'arrow' | 'diamond' | 'circle';
  animated?: boolean;
}

export const EDGE_TYPE_CONFIGS: Record<EdgeType, EdgeTypeConfig> = {
  normal: {
    type: 'normal',
    name: 'Обычная связь',
    description: 'Стандартная связь между узлами',
    color: '#6b7280',
    markerType: 'arrow'
  },
  conditional: {
    type: 'conditional',
    name: 'Условная связь',
    description: 'Связь с условием перехода',
    color: '#f59e0b',
    markerType: 'diamond'
  },
  error: {
    type: 'error',
    name: 'Связь с ошибкой',
    description: 'Связь для обработки ошибок',
    color: '#ef4444',
    strokeDasharray: '5,5',
    markerType: 'circle',
    animated: true
  },
  bidirectional: {
    type: 'bidirectional',
    name: 'Двунаправленная связь',
    description: 'Связь с навигацией в обе стороны',
    color: '#3b82f6',
    markerType: 'arrow'
  }
};