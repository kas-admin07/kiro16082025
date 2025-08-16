import React, { useState } from 'react';
import { ColorZoneProps } from './types';
import styles from './ColorZone.module.css';

/**
 * Компонент отдельной цветной зоны
 */
const ColorZone: React.FC<ColorZoneProps> = ({
  zone,
  selected = false,
  onSelect,
  onUpdate,
  onDelete
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(zone.name);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(zone.id);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleNameSave = () => {
    if (onUpdate && editName.trim() !== zone.name) {
      onUpdate(zone.id, { name: editName.trim() });
    }
    setIsEditing(false);
  };

  const handleNameCancel = () => {
    setEditName(zone.name);
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleNameSave();
    } else if (e.key === 'Escape') {
      handleNameCancel();
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete && window.confirm(`Удалить группу "${zone.name}"?`)) {
      onDelete(zone.id);
    }
  };

  return (
    <div
      className={`${styles.colorZone} ${selected ? styles.selected : ''}`}
      style={{
        left: zone.position.x,
        top: zone.position.y,
        width: zone.size.width,
        height: zone.size.height,
        backgroundColor: zone.backgroundColor,
        borderColor: zone.color
      }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* Заголовок зоны */}
      <div className={styles.zoneHeader}>
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleNameSave}
            onKeyDown={handleKeyPress}
            className={styles.nameInput}
            autoFocus
          />
        ) : (
          <span className={styles.zoneName} style={{ color: zone.color }}>
            {zone.name}
          </span>
        )}
        
        {selected && (
          <div className={styles.zoneControls}>
            <button
              className={styles.editButton}
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              title="Переименовать группу"
            >
              ✏️
            </button>
            <button
              className={styles.deleteButton}
              onClick={handleDelete}
              title="Удалить группу"
            >
              🗑️
            </button>
          </div>
        )}
      </div>

      {/* Информация о группе */}
      <div className={styles.zoneInfo}>
        <span className={styles.nodeCount}>
          {zone.nodeIds.length} узлов
        </span>
      </div>

      {/* Индикатор выделения */}
      {selected && (
        <div className={styles.selectionIndicator} style={{ borderColor: zone.color }} />
      )}
    </div>
  );
};

export default ColorZone;