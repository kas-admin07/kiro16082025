import React, { useState } from 'react';
import { 
  EdgeProps, 
  getBezierPath, 
  EdgeLabelRenderer,
  BaseEdge
} from 'reactflow';
import { BidirectionalEdgeData, EdgeType } from './types';
import { EdgeMarkers, EdgeTypeIndicator, getEdgeStyle, getMarkerIds } from './EdgeTypes';
import EditableEdgeLabel from './EditableEdgeLabel';
import styles from './BidirectionalEdge.module.css';

interface BidirectionalEdgeProps extends EdgeProps {
  data?: BidirectionalEdgeData;
  onLabelChange?: (edgeId: string, newLabel: string) => void;
}

const BidirectionalEdge: React.FC<BidirectionalEdgeProps> = ({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  // markerEnd, // Не используется
  style = {},
  selected,
  onLabelChange
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [navigationDirection, setNavigationDirection] = useState<'forward' | 'backward' | null>(null);

  const isBidirectional = data?.isBidirectional ?? true;
  const edgeType: EdgeType = data?.edgeType ?? 'bidirectional';
  const label = data?.label;
  const isNavigating = data?.isNavigating ?? false;
  const condition = data?.condition;
  // const isError = data?.isError ?? false; // Не используется

  // Получаем путь для стрелки
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  // Обработчик клика по стрелке для навигации
  const handleEdgeClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (!isBidirectional) return;

    // Определяем направление навигации на основе позиции клика
    const edgeRect = (event.currentTarget as SVGElement).getBoundingClientRect();
    const clickX = event.clientX - edgeRect.left;
    const edgeWidth = edgeRect.width;
    const direction = clickX < edgeWidth / 2 ? 'backward' : 'forward';
    
    setNavigationDirection(direction);
    
    // Эмитируем событие навигации
    const navigationEvent = new CustomEvent('edgeNavigation', {
      detail: {
        edgeId: id,
        direction,
        sourceId: source,
        targetId: target
      }
    });
    
    window.dispatchEvent(navigationEvent);
    
    // Сбрасываем направление через некоторое время
    setTimeout(() => setNavigationDirection(null), 1000);
  };

  // Стили для стрелки
  const edgeStyle = {
    ...style,
    ...getEdgeStyle(edgeType, selected ?? false, false), // isHovered не используется
    cursor: isBidirectional ? 'pointer' : 'default'
  };

  // Стили для анимации навигации
  if (isNavigating || navigationDirection) {
    edgeStyle.stroke = '#10b981';
    edgeStyle.strokeWidth = 3;
    edgeStyle.strokeDasharray = '5,5';
    edgeStyle.animation = 'dash 1s linear infinite';
  }

  // Получаем маркеры для текущего типа стрелки
  const markerIds = getMarkerIds(id, edgeType, isBidirectional);

  return (
    <>
      {/* Маркеры для разных типов стрелок */}
      <EdgeMarkers 
        edgeId={id} 
        edgeType={edgeType} 
        color={edgeStyle.stroke as string} 
      />
      
      <BaseEdge
        id={id}
        path={edgePath}
        style={edgeStyle}
        markerEnd={isBidirectional ? undefined : markerIds.markerEnd}
        // className={`${styles.bidirectionalEdge} ${selected ? styles.selected : ''}`}
      />
      
      {/* Путь с маркерами для двунаправленных стрелок */}
      {isBidirectional && (
        <path
          d={edgePath}
          style={{
            ...edgeStyle,
            fill: 'none',
            ...markerIds
          }}
          onClick={handleEdgeClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}

          className={styles.bidirectionalPath}
        />
      )}

      {/* Редактируемая подпись на стрелке */}
      <EditableEdgeLabel
        edgeId={id}
        label={label}
        condition={condition}
        position={{ x: labelX, y: labelY }}
        isHovered={isHovered}
        onLabelChange={onLabelChange}
        maxLength={20}
        placeholder="Добавить подпись..."
      />

      {/* Индикатор типа стрелки */}
      {edgeType !== 'normal' && (
        <EdgeLabelRenderer>
          <EdgeTypeIndicator 
            edgeType={edgeType} 
            position={{ x: labelX + 30, y: labelY - 30 }} 
          />
        </EdgeLabelRenderer>
      )}

      {/* Индикатор направления навигации */}
      {navigationDirection && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY - 30}px)`,
              pointerEvents: 'none',
            }}
            className={styles.navigationIndicator}
          >
            <div className={styles.navigationArrow}>
              {navigationDirection === 'forward' ? '→' : '←'}
            </div>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

export default BidirectionalEdge;