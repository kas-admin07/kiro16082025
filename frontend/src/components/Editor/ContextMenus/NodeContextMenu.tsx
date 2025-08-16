import React, { useCallback, useState } from 'react';
import { Node } from 'reactflow';
import { ColorZone } from '../ColorZones/types';
import { DEFAULT_COLOR_PALETTE } from '../ColorZones/types';
import styles from './NodeContextMenu.module.css';

interface NodeContextMenuProps {
  node: Node;
  position: { x: number; y: number };
  isVisible: boolean;
  onClose: () => void;
  onAddToColorZone?: (nodeId: string, color: string, zoneName?: string) => void;
  onRemoveFromColorZone?: (nodeId: string) => void;
  onCopyNode?: (node: Node) => void;
  onDeleteNode?: (nodeId: string) => void;
  onDuplicateNode?: (node: Node) => void;
  onToggleMultiNode?: (nodeId: string) => void;
  onConfigureMultiNode?: (nodeId: string) => void;
  existingZones?: ColorZone[];
  className?: string;
}

const NodeContextMenu: React.FC<NodeContextMenuProps> = ({
  node,
  position,
  isVisible,
  onClose,
  onAddToColorZone,
  onRemoveFromColorZone,
  onCopyNode,
  onDeleteNode,
  onDuplicateNode,
  onToggleMultiNode,
  onConfigureMultiNode,
  existingZones = [],
  className
}) => {
  const [showColorPalette, setShowColorPalette] = useState(false);
  const [showZonesList, setShowZonesList] = useState(false);

  // Проверяем, находится ли узел в какой-либо зоне
  const currentZone = existingZones.find(zone => zone.nodeIds.includes(node.id));

  const handleAddToNewZone = useCallback((color: string) => {
    const zoneName = `Зона ${existingZones.length + 1}`;
    onAddToColorZone?.(node.id, color, zoneName);
    setShowColorPalette(false);
    onClose();
  }, [node.id, onAddToColorZone, existingZones.length, onClose]);

  const handleAddToExistingZone = useCallback((zone: ColorZone) => {
    onAddToColorZone?.(node.id, zone.color);
    setShowZonesList(false);
    onClose();
  }, [node.id, onAddToColorZone, onClose]);

  const handleRemoveFromZone = useCallback(() => {
    onRemoveFromColorZone?.(node.id);
    onClose();
  }, [node.id, onRemoveFromColorZone, onClose]);

  const handleCopyNode = useCallback(() => {
    onCopyNode?.(node);
    onClose();
  }, [node, onCopyNode, onClose]);

  const handleDeleteNode = useCallback(() => {
    if (window.confirm(`Удалить узел "${node.data?.label || node.type}"?`)) {
      onDeleteNode?.(node.id);
      onClose();
    }
  }, [node, onDeleteNode, onClose]);

  const handleDuplicateNode = useCallback(() => {
    onDuplicateNode?.(node);
    onClose();
  }, [node, onDuplicateNode, onClose]);

  const handleToggleMultiNode = useCallback(() => {
    onToggleMultiNode?.(node.id);
    onClose();
  }, [node.id, onToggleMultiNode, onClose]);

  const handleConfigureMultiNode = useCallback(() => {
    onConfigureMultiNode?.(node.id);
    onClose();
  }, [node.id, onConfigureMultiNode, onClose]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  if (!isVisible) return null;

  return (
    <>
      {/* Backdrop для закрытия меню */}
      <div className={styles.backdrop} onClick={handleBackdropClick} />
      
      {/* Основное контекстное меню */}
      <div 
        className={`${styles.contextMenu} ${className || ''}`}
        style={{ 
          left: position.x, 
          top: position.y,
          zIndex: 2000
        }}
      >
        <div className={styles.menuHeader}>
          <span className={styles.nodeTitle}>
            {node.data?.label || node.type}
          </span>
          <button 
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Закрыть меню"
          >
            ×
          </button>
        </div>

        <div className={styles.menuContent}>
          {/* Секция цветовых зон */}
          <div className={styles.menuSection}>
            <div className={styles.sectionTitle}>Цветовые зоны</div>
            
            {currentZone ? (
              <div className={styles.currentZone}>
                <div className={styles.zoneInfo}>
                  <span 
                    className={styles.zoneColor}
                    style={{ backgroundColor: currentZone.color }}
                  />
                  <span className={styles.zoneName}>{currentZone.name}</span>
                </div>
                <button 
                  className={styles.menuItem}
                  onClick={handleRemoveFromZone}
                >
                  🗑️ Убрать из зоны
                </button>
              </div>
            ) : (
              <>
                <button 
                  className={styles.menuItem}
                  onClick={() => setShowColorPalette(!showColorPalette)}
                >
                  🎨 Создать новую зону
                </button>
                
                {existingZones.length > 0 && (
                  <button 
                    className={styles.menuItem}
                    onClick={() => setShowZonesList(!showZonesList)}
                  >
                    📁 Добавить в существующую зону
                  </button>
                )}
              </>
            )}
          </div>

          <div className={styles.menuSeparator} />

          {/* Секция мульти-узлов */}
          <div className={styles.menuSection}>
            <div className={styles.sectionTitle}>Мульти-узел</div>
            
            {node.type === 'multiNode' || node.data?.isMultiNode ? (
              <>
                <button 
                  className={styles.menuItem}
                  onClick={handleConfigureMultiNode}
                >
                  ⚙️ Настроить компоненты
                </button>
                <button 
                  className={styles.menuItem}
                  onClick={handleToggleMultiNode}
                >
                  📦 Превратить в обычный узел
                </button>
              </>
            ) : (
              <button 
                className={styles.menuItem}
                onClick={handleToggleMultiNode}
              >
                ➕ Превратить в мульти-узел
              </button>
            )}
          </div>

          <div className={styles.menuSeparator} />

          {/* Секция действий с узлом */}
          <div className={styles.menuSection}>
            <div className={styles.sectionTitle}>Действия</div>
            
            <button 
              className={styles.menuItem}
              onClick={handleCopyNode}
            >
              📋 Копировать
            </button>
            
            <button 
              className={styles.menuItem}
              onClick={handleDuplicateNode}
            >
              📄 Дублировать
            </button>
            
            <button 
              className={`${styles.menuItem} ${styles.dangerItem}`}
              onClick={handleDeleteNode}
            >
              🗑️ Удалить
            </button>
          </div>
        </div>
      </div>

      {/* Палитра цветов для создания новой зоны */}
      {showColorPalette && (
        <div 
          className={styles.colorPalette}
          style={{ 
            left: position.x + 250, 
            top: position.y,
            zIndex: 2001
          }}
        >
          <div className={styles.paletteHeader}>
            <span>Выберите цвет зоны</span>
            <button 
              className={styles.closeButton}
              onClick={() => setShowColorPalette(false)}
            >
              ×
            </button>
          </div>
          <div className={styles.colorGrid}>
            {DEFAULT_COLOR_PALETTE.map((colorOption) => (
              <button
                key={colorOption.color}
                className={styles.colorButton}
                style={{ backgroundColor: colorOption.color }}
                onClick={() => handleAddToNewZone(colorOption.color)}
                title={colorOption.name}
                aria-label={`Создать зону цвета ${colorOption.name}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Список существующих зон */}
      {showZonesList && (
        <div 
          className={styles.zonesList}
          style={{ 
            left: position.x + 250, 
            top: position.y,
            zIndex: 2001
          }}
        >
          <div className={styles.paletteHeader}>
            <span>Выберите зону</span>
            <button 
              className={styles.closeButton}
              onClick={() => setShowZonesList(false)}
            >
              ×
            </button>
          </div>
          <div className={styles.zonesGrid}>
            {existingZones.map((zone) => (
              <button
                key={zone.id}
                className={styles.zoneButton}
                onClick={() => handleAddToExistingZone(zone)}
              >
                <span 
                  className={styles.zoneColor}
                  style={{ backgroundColor: zone.color }}
                />
                <span className={styles.zoneName}>{zone.name}</span>
                <span className={styles.zoneCount}>
                  {zone.nodeIds.length} узлов
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default NodeContextMenu;