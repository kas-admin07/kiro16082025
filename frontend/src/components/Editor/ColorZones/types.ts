/**
 * Типы для системы цветных зон группировки узлов
 */

export interface ColorZone {
  id: string;
  name: string;
  color: string;
  backgroundColor: string;
  nodeIds: string[];
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  created: Date;
  updated: Date;
}

export interface ColorZoneProps {
  zone: ColorZone;
  selected?: boolean;
  onSelect?: (zoneId: string) => void;
  onUpdate?: (zoneId: string, updates: Partial<ColorZone>) => void;
  onDelete?: (zoneId: string) => void;
}

export interface ColorZonesManagerProps {
  zones: ColorZone[];
  selectedNodeIds: string[];
  onCreateZone?: (nodeIds: string[], color: string, name?: string) => void;
  onUpdateZone?: (zoneId: string, updates: Partial<ColorZone>) => void;
  onDeleteZone?: (zoneId: string) => void;
  onSelectZone?: (zoneId: string) => void;
}

export interface ColorPalette {
  name: string;
  color: string;
  backgroundColor: string;
  borderColor: string;
}

export const DEFAULT_COLOR_PALETTE: ColorPalette[] = [
  {
    name: 'Синий',
    color: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderColor: '#3b82f6'
  },
  {
    name: 'Зеленый',
    color: '#22c55e',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: '#22c55e'
  },
  {
    name: 'Красный',
    color: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: '#ef4444'
  },
  {
    name: 'Желтый',
    color: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderColor: '#f59e0b'
  },
  {
    name: 'Фиолетовый',
    color: '#8b5cf6',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderColor: '#8b5cf6'
  },
  {
    name: 'Розовый',
    color: '#ec4899',
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    borderColor: '#ec4899'
  },
  {
    name: 'Серый',
    color: '#6b7280',
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    borderColor: '#6b7280'
  },
  {
    name: 'Оранжевый',
    color: '#f97316',
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    borderColor: '#f97316'
  }
];

export type ColorZoneAction = 
  | { type: 'CREATE_ZONE'; payload: { nodeIds: string[]; color: string; name?: string } }
  | { type: 'UPDATE_ZONE'; payload: { zoneId: string; updates: Partial<ColorZone> } }
  | { type: 'DELETE_ZONE'; payload: { zoneId: string } }
  | { type: 'SELECT_ZONE'; payload: { zoneId: string } }
  | { type: 'CLEAR_SELECTION' };