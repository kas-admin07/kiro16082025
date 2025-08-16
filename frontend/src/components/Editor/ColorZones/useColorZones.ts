import { useState, useCallback, useMemo } from 'react';
import { Node } from 'reactflow';
import { ColorZone, DEFAULT_COLOR_PALETTE } from './types';

/**
 * Хук для управления цветными зонами группировки узлов
 */
export const useColorZones = (nodes: Node[]) => {
  const [zones, setZones] = useState<ColorZone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  // Вычисляем границы группы узлов
  const calculateZoneBounds = useCallback((nodeIds: string[]) => {
    const groupNodes = nodes.filter(node => nodeIds.includes(node.id));
    
    if (groupNodes.length === 0) {
      return {
        position: { x: 0, y: 0 },
        size: { width: 120, height: 80 }
      };
    }

    // Находим минимальные и максимальные координаты
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    groupNodes.forEach(node => {
      const nodeWidth = node.width || 150;
      const nodeHeight = node.height || 40;
      
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + nodeWidth);
      maxY = Math.max(maxY, node.position.y + nodeHeight);
    });

    // Добавляем отступы
    const padding = 20;
    
    return {
      position: {
        x: minX - padding,
        y: minY - padding
      },
      size: {
        width: maxX - minX + padding * 2,
        height: maxY - minY + padding * 2
      }
    };
  }, [nodes]);

  // Создание новой зоны
  const createZone = useCallback((nodeIds: string[], color: string, name?: string) => {
    const colorPalette = DEFAULT_COLOR_PALETTE.find(p => p.color === color) || DEFAULT_COLOR_PALETTE[0];
    const bounds = calculateZoneBounds(nodeIds);
    
    const newZone: ColorZone = {
      id: `zone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name || `Группа ${zones.length + 1}`,
      color: colorPalette.color,
      backgroundColor: colorPalette.backgroundColor,
      nodeIds: [...nodeIds],
      position: bounds.position,
      size: bounds.size,
      created: new Date(),
      updated: new Date()
    };

    setZones(prev => [...prev, newZone]);
    return newZone;
  }, [zones.length, calculateZoneBounds]);

  // Обновление зоны
  const updateZone = useCallback((zoneId: string, updates: Partial<ColorZone>) => {
    setZones(prev => prev.map(zone => {
      if (zone.id === zoneId) {
        const updatedZone = { ...zone, ...updates, updated: new Date() };
        
        // Если изменился цвет, обновляем backgroundColor
        if (updates.color) {
          const colorPalette = DEFAULT_COLOR_PALETTE.find(p => p.color === updates.color);
          if (colorPalette) {
            updatedZone.backgroundColor = colorPalette.backgroundColor;
          }
        }
        
        return updatedZone;
      }
      return zone;
    }));
  }, []);

  // Удаление зоны
  const deleteZone = useCallback((zoneId: string) => {
    setZones(prev => prev.filter(zone => zone.id !== zoneId));
    if (selectedZoneId === zoneId) {
      setSelectedZoneId(null);
    }
  }, [selectedZoneId]);

  // Выбор зоны
  const selectZone = useCallback((zoneId: string) => {
    setSelectedZoneId(zoneId);
  }, []);

  // Очистка выделения
  const clearSelection = useCallback(() => {
    setSelectedZoneId(null);
  }, []);

  // Получение зоны по ID
  const getZone = useCallback((zoneId: string) => {
    return zones.find(zone => zone.id === zoneId);
  }, [zones]);

  // Получение зон для узла
  const getZonesForNode = useCallback((nodeId: string) => {
    return zones.filter(zone => zone.nodeIds.includes(nodeId));
  }, [zones]);

  // Проверка, находится ли узел в какой-либо зоне
  const isNodeInZone = useCallback((nodeId: string) => {
    return zones.some(zone => zone.nodeIds.includes(nodeId));
  }, [zones]);

  // Обновление позиций зон при перемещении узлов
  const updateZonePositions = useCallback(() => {
    setZones(prev => prev.map(zone => {
      const bounds = calculateZoneBounds(zone.nodeIds);
      return {
        ...zone,
        position: bounds.position,
        size: bounds.size,
        updated: new Date()
      };
    }));
  }, [calculateZoneBounds]);

  // Статистика зон
  const zoneStats = useMemo(() => {
    return {
      totalZones: zones.length,
      totalNodesInZones: zones.reduce((sum, zone) => sum + zone.nodeIds.length, 0),
      averageNodesPerZone: zones.length > 0 ? zones.reduce((sum, zone) => sum + zone.nodeIds.length, 0) / zones.length : 0,
      colorDistribution: zones.reduce((acc, zone) => {
        acc[zone.color] = (acc[zone.color] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };
  }, [zones]);

  return {
    // Состояние
    zones,
    selectedZoneId,
    
    // Действия
    createZone,
    updateZone,
    deleteZone,
    selectZone,
    clearSelection,
    
    // Утилиты
    getZone,
    getZonesForNode,
    isNodeInZone,
    updateZonePositions,
    
    // Статистика
    zoneStats
  };
};