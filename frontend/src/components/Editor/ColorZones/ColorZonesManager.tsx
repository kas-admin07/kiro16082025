import React, { useState, useCallback, useMemo } from 'react';
import ColorZone from './ColorZone';
import ColorPalette from './ColorPalette';
import { ColorZonesManagerProps, ColorZone as ColorZoneType, DEFAULT_COLOR_PALETTE } from './types';
import { useCanvasLogger } from '../CanvasLogger';
import styles from './ColorZonesManager.module.css';

/**
 * Менеджер цветных зон для группировки узлов
 */
const ColorZonesManager: React.FC<ColorZonesManagerProps> = ({
  zones,
  selectedNodeIds,
  onCreateZone,
  onUpdateZone,
  onDeleteZone,
  onSelectZone
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [showColorPalette, setShowColorPalette] = useState(false);
  const [palettePosition, setPalettePosition] = useState({ x: 0, y: 0 });
  const { log } = useCanvasLogger();

  // Проверяем, можно ли создать группу
  const canCreateGroup = useMemo(() => {
    return selectedNodeIds.length >= 2;
  }, [selectedNodeIds]);

  // Обработчик создания новой группы
  const handleCreateGroup = useCallback((event: React.MouseEvent) => {
    if (!canCreateGroup) return;

    // Позиционируем палитру рядом с курсором
    setPalettePosition({
      x: event.clientX + 10,
      y: event.clientY + 10
    });
    setShowColorPalette(true);

    log('GROUP_CREATE', `Starting color zone creation with ${selectedNodeIds.length} nodes`, {
      metadata: { selectedNodes: selectedNodeIds.length }
    });
  }, [canCreateGroup, selectedNodeIds, log]);

  // Обработчик выбора цвета для новой группы
  const handleColorSelect = useCallback((colorPalette: typeof DEFAULT_COLOR_PALETTE[0]) => {
    if (!canCreateGroup || !onCreateZone) return;

    const groupName = `Группа ${zones.length + 1}`;
    
    onCreateZone(selectedNodeIds, colorPalette.color, groupName);
    setShowColorPalette(false);

    log('GROUP_CREATE', `Color zone created: ${groupName}`, {
      metadata: { nodeCount: selectedNodeIds.length, color: colorPalette.color, name: groupName }
    });
  }, [canCreateGroup, selectedNodeIds, zones.length, onCreateZone, log]);

  // Обработчик выбора зоны
  const handleZoneSelect = useCallback((zoneId: string) => {
    setSelectedZoneId(zoneId);
    if (onSelectZone) {
      onSelectZone(zoneId);
    }

    log('GROUP_UPDATE', `Color zone selected: ${zoneId}`, {
      metadata: { zoneId }
    });
  }, [onSelectZone, log]);

  // Обработчик обновления зоны
  const handleZoneUpdate = useCallback((zoneId: string, updates: Partial<ColorZoneType>) => {
    if (onUpdateZone) {
      onUpdateZone(zoneId, updates);
    }

    log('GROUP_UPDATE', `Color zone updated: ${zoneId}`, {
      metadata: { zoneId, updates: Object.keys(updates) }
    });
  }, [onUpdateZone, log]);

  // Обработчик удаления зоны
  const handleZoneDelete = useCallback((zoneId: string) => {
    if (onDeleteZone) {
      onDeleteZone(zoneId);
    }
    
    if (selectedZoneId === zoneId) {
      setSelectedZoneId(null);
    }

    log('GROUP_DELETE', `Color zone deleted: ${zoneId}`, {
      metadata: { zoneId }
    });
  }, [onDeleteZone, selectedZoneId, log]);

  // Обработчик клика по канвасу (снятие выделения)
  const handleCanvasClick = useCallback(() => {
    setSelectedZoneId(null);
    setShowColorPalette(false);
  }, []);

  return (
    <div className={styles.colorZonesManager} onClick={handleCanvasClick}>
      {/* Отображение всех цветных зон */}
      {zones.map((zone) => (
        <ColorZone
          key={zone.id}
          zone={zone}
          selected={selectedZoneId === zone.id}
          onSelect={handleZoneSelect}
          onUpdate={handleZoneUpdate}
          onDelete={handleZoneDelete}
        />
      ))}

      {/* Кнопка создания группы */}
      {canCreateGroup && (
        <div className={styles.createGroupButton}>
          <button
            className={styles.groupButton}
            onClick={handleCreateGroup}
            title={`Создать группу из ${selectedNodeIds.length} узлов`}
          >
            🎨 Создать группу ({selectedNodeIds.length})
          </button>
        </div>
      )}

      {/* Палитра цветов */}
      {showColorPalette && (
        <div
          className={styles.paletteOverlay}
          style={{
            left: palettePosition.x,
            top: palettePosition.y
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <ColorPalette
            onColorSelect={handleColorSelect}
            onClose={() => setShowColorPalette(false)}
          />
        </div>
      )}

      {/* Информация о группах */}
      {zones.length > 0 && (
        <div className={styles.zonesInfo}>
          <span className={styles.zonesCount}>
            Групп: {zones.length}
          </span>
        </div>
      )}
    </div>
  );
};

export default ColorZonesManager;