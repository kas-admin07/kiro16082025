import React, { useCallback, useState } from 'react';
import { Edge } from 'reactflow';
import styles from './EdgeContextMenu.module.css';

interface EdgeContextMenuProps {
  edge: Edge;
  position: { x: number; y: number };
  isVisible: boolean;
  onClose: () => void;
  onAddLabel?: (edgeId: string, label: string) => void;
  onEditLabel?: (edgeId: string) => void;
  onRemoveLabel?: (edgeId: string) => void;
  onChangeEdgeType?: (edgeId: string, edgeType: string) => void;
  onDeleteEdge?: (edgeId: string) => void;
  onDuplicateEdge?: (edge: Edge) => void;
  className?: string;
}

// Типы стрелок для выбора
const EDGE_TYPES = [
  { id: 'default', name: 'Обычная стрелка', icon: '→' },
  { id: 'bidirectional', name: 'Двунаправленная', icon: '↔' },
  { id: 'smoothstep', name: 'Ступенчатая', icon: '⤴' },
  { id: 'straight', name: 'Прямая', icon: '—' },
  { id: 'step', name: 'Пошаговая', icon: '⌐' }
];

const EdgeContextMenu: React.FC<EdgeContextMenuProps> = ({
  edge,
  position,
  isVisible,
  onClose,
  onAddLabel,
  onEditLabel,
  onRemoveLabel,
  onChangeEdgeType,
  onDeleteEdge,
  onDuplicateEdge,
  className
}) => {
  const [showLabelInput, setShowLabelInput] = useState(false);
  const [showEdgeTypes, setShowEdgeTypes] = useState(false);
  const [labelText, setLabelText] = useState(edge.data?.label || '');

  const hasLabel = edge.data?.label && edge.data.label.trim().length > 0;
  const currentEdgeType = edge.type || 'default';

  const handleAddLabel = useCallback(() => {
    if (labelText.trim()) {
      onAddLabel?.(edge.id, labelText.trim());
      setShowLabelInput(false);
      onClose();
    }
  }, [edge.id, labelText, onAddLabel, onClose]);

  const handleEditLabel = useCallback(() => {
    onEditLabel?.(edge.id);
    onClose();
  }, [edge.id, onEditLabel, onClose]);

  const handleRemoveLabel = useCallback(() => {
    onRemoveLabel?.(edge.id);
    onClose();
  }, [edge.id, onRemoveLabel, onClose]);

  const handleChangeEdgeType = useCallback((edgeType: string) => {
    onChangeEdgeType?.(edge.id, edgeType);
    setShowEdgeTypes(false);
    onClose();
  }, [edge.id, onChangeEdgeType, onClose]);

  const handleDeleteEdge = useCallback(() => {
    if (window.confirm('Удалить связь между узлами?')) {
      onDeleteEdge?.(edge.id);
      onClose();
    }
  }, [edge.id, onDeleteEdge, onClose]);

  const handleDuplicateEdge = useCallback(() => {
    onDuplicateEdge?.(edge);
    onClose();
  }, [edge, onDuplicateEdge, onClose]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddLabel();
    } else if (e.key === 'Escape') {
      setShowLabelInput(false);
      setLabelText(edge.data?.label || '');
    }
  }, [handleAddLabel, edge.data?.label]);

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
          <span className={styles.edgeTitle}>
            Связь {edge.source} → {edge.target}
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
          {/* Секция подписей */}
          <div className={styles.menuSection}>
            <div className={styles.sectionTitle}>Подпись</div>
            
            {hasLabel ? (
              <div className={styles.currentLabel}>
                <div className={styles.labelInfo}>
                  <span className={styles.labelIcon}>🏷️</span>
                  <span className={styles.labelText}>"{edge.data.label}"</span>
                </div>
                <button 
                  className={styles.menuItem}
                  onClick={handleEditLabel}
                >
                  ✏️ Редактировать подпись
                </button>
                <button 
                  className={styles.menuItem}
                  onClick={handleRemoveLabel}
                >
                  🗑️ Удалить подпись
                </button>
              </div>
            ) : (
              <>
                {!showLabelInput ? (
                  <button 
                    className={styles.menuItem}
                    onClick={() => setShowLabelInput(true)}
                  >
                    🏷️ Добавить подпись
                  </button>
                ) : (
                  <div className={styles.labelInput}>
                    <input
                      type="text"
                      value={labelText}
                      onChange={(e) => setLabelText(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Введите подпись..."
                      className={styles.textInput}
                      autoFocus
                    />
                    <div className={styles.inputActions}>
                      <button 
                        className={styles.confirmButton}
                        onClick={handleAddLabel}
                        disabled={!labelText.trim()}
                      >
                        ✓
                      </button>
                      <button 
                        className={styles.cancelButton}
                        onClick={() => {
                          setShowLabelInput(false);
                          setLabelText(edge.data?.label || '');
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className={styles.menuSeparator} />

          {/* Секция типов стрелок */}
          <div className={styles.menuSection}>
            <div className={styles.sectionTitle}>Тип стрелки</div>
            
            <div className={styles.currentType}>
              <div className={styles.typeInfo}>
                <span className={styles.typeIcon}>
                  {EDGE_TYPES.find(t => t.id === currentEdgeType)?.icon || '→'}
                </span>
                <span className={styles.typeName}>
                  {EDGE_TYPES.find(t => t.id === currentEdgeType)?.name || 'Обычная стрелка'}
                </span>
              </div>
            </div>
            
            <button 
              className={styles.menuItem}
              onClick={() => setShowEdgeTypes(!showEdgeTypes)}
            >
              🔄 Изменить тип стрелки
            </button>
          </div>

          <div className={styles.menuSeparator} />

          {/* Секция действий со стрелкой */}
          <div className={styles.menuSection}>
            <div className={styles.sectionTitle}>Действия</div>
            
            <button 
              className={styles.menuItem}
              onClick={handleDuplicateEdge}
            >
              📄 Дублировать связь
            </button>
            
            <button 
              className={`${styles.menuItem} ${styles.dangerItem}`}
              onClick={handleDeleteEdge}
            >
              🗑️ Удалить связь
            </button>
          </div>
        </div>
      </div>

      {/* Список типов стрелок */}
      {showEdgeTypes && (
        <div 
          className={styles.edgeTypesList}
          style={{ 
            left: position.x + 250, 
            top: position.y,
            zIndex: 2001
          }}
        >
          <div className={styles.typesHeader}>
            <span>Выберите тип стрелки</span>
            <button 
              className={styles.closeButton}
              onClick={() => setShowEdgeTypes(false)}
            >
              ×
            </button>
          </div>
          <div className={styles.typesGrid}>
            {EDGE_TYPES.map((edgeType) => (
              <button
                key={edgeType.id}
                className={`${styles.typeButton} ${
                  currentEdgeType === edgeType.id ? styles.activeType : ''
                }`}
                onClick={() => handleChangeEdgeType(edgeType.id)}
              >
                <span className={styles.typeIcon}>{edgeType.icon}</span>
                <span className={styles.typeName}>{edgeType.name}</span>
                {currentEdgeType === edgeType.id && (
                  <span className={styles.activeIndicator}>✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default EdgeContextMenu;