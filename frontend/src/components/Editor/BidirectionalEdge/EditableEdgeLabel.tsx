import React, { useState, useCallback, useRef, useEffect } from 'react';
import { EdgeLabelRenderer } from 'reactflow';
import styles from './EditableEdgeLabel.module.css';

interface EditableEdgeLabelProps {
  edgeId: string;
  label?: string;
  condition?: string;
  position: { x: number; y: number };
  isHovered: boolean;
  onLabelChange?: (edgeId: string, newLabel: string) => void;
  maxLength?: number;
  placeholder?: string;
}

const EditableEdgeLabel: React.FC<EditableEdgeLabelProps> = ({
  edgeId,
  label,
  condition,
  position,
  isHovered,
  onLabelChange,
  maxLength = 20,
  placeholder = 'Добавить подпись...'
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(label || condition || '');
  const [showTooltip, setShowTooltip] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayText = editValue || placeholder;
  const isLongText = displayText.length > maxLength;
  const truncatedText = isLongText ? `${displayText.substring(0, maxLength)}...` : displayText;
  const shouldShowTooltip = isLongText && showTooltip;

  // Фокусируемся на input при начале редактирования
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (onLabelChange) {
      setIsEditing(true);
    }
  }, [onLabelChange]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEditValue(e.target.value);
  }, []);

  const handleSave = useCallback(() => {
    if (onLabelChange) {
      const trimmedValue = editValue.trim();
      onLabelChange(edgeId, trimmedValue);
      // Обновляем локальное состояние с обрезанным значением
      setEditValue(trimmedValue);
    }
    setIsEditing(false);
  }, [edgeId, editValue, onLabelChange]);

  const handleCancel = useCallback(() => {
    setEditValue(label || condition || '');
    setIsEditing(false);
  }, [label, condition]);

  const handleInputKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    } else if (e.key === 'Tab') {
      // Разрешаем Tab для навигации, но сохраняем изменения
      handleSave();
    }
  }, [handleSave, handleCancel]);

  const handleInputBlur = useCallback(() => {
    // Автосохранение при потере фокуса
    handleSave();
  }, [handleSave]);

  const handleMouseEnter = useCallback(() => {
    if (isLongText && !isEditing) {
      setShowTooltip(true);
    }
  }, [isLongText, isEditing]);

  const handleMouseLeave = useCallback(() => {
    setShowTooltip(false);
  }, []);

  if (!displayText && !isEditing && !isHovered) {
    return null; // Не показываем пустые подписи, если не наводим курсор
  }

  return (
    <EdgeLabelRenderer>
      <div
        style={{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${position.x}px, ${position.y}px)`,
          pointerEvents: 'all',
          zIndex: isEditing ? 1002 : 1000
        }}
        className={`${styles.edgeLabelContainer} ${isEditing ? styles.editing : ''}`}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onBlur={handleInputBlur}
            className={styles.labelInput}
            placeholder={placeholder}
            maxLength={100} // Максимальная длина для ввода
            autoFocus
            spellCheck={false}
          />
        ) : (
          <div
            className={`${styles.labelDisplay} ${isHovered ? styles.labelHovered : ''} ${!editValue ? styles.labelEmpty : ''}`}
            title={onLabelChange ? 'Двойной клик для редактирования' : undefined}
          >
            {editValue ? truncatedText : (isHovered ? placeholder : '')}
          </div>
        )}

        {/* Tooltip с полным текстом */}
        {shouldShowTooltip && (
          <div className={styles.tooltip}>
            {displayText}
          </div>
        )}

        {/* Индикатор редактирования */}
        {onLabelChange && isHovered && !isEditing && (
          <div className={styles.editIndicator}>
            ✏️
          </div>
        )}
      </div>
    </EdgeLabelRenderer>
  );
};

export default EditableEdgeLabel;