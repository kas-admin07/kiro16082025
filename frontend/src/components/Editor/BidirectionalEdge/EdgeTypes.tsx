import React from 'react';
import { EdgeType, EDGE_TYPE_CONFIGS } from './types';

interface EdgeMarkersProps {
  edgeId: string;
  edgeType: EdgeType;
  color: string;
}

export const EdgeMarkers: React.FC<EdgeMarkersProps> = ({ edgeId, edgeType, color }) => {
  const config = EDGE_TYPE_CONFIGS[edgeType];

  return (
    <defs>
      {/* Обычная стрелка */}
      {config.markerType === 'arrow' && (
        <>
          <marker
            id={`arrow-start-${edgeId}`}
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M9,0 L9,6 L0,3 z"
              fill={color}
            />
          </marker>
          
          <marker
            id={`arrow-end-${edgeId}`}
            markerWidth="10"
            markerHeight="10"
            refX="1"
            refY="3"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M0,0 L0,6 L9,3 z"
              fill={color}
            />
          </marker>
        </>
      )}

      {/* Ромб для условных связей */}
      {config.markerType === 'diamond' && (
        <>
          <marker
            id={`diamond-start-${edgeId}`}
            markerWidth="12"
            markerHeight="12"
            refX="6"
            refY="6"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M6,2 L10,6 L6,10 L2,6 z"
              fill={color}
              stroke={color}
              strokeWidth="1"
            />
          </marker>
          
          <marker
            id={`diamond-end-${edgeId}`}
            markerWidth="12"
            markerHeight="12"
            refX="6"
            refY="6"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M6,2 L10,6 L6,10 L2,6 z"
              fill={color}
              stroke={color}
              strokeWidth="1"
            />
          </marker>
        </>
      )}

      {/* Круг для ошибок */}
      {config.markerType === 'circle' && (
        <>
          <marker
            id={`circle-start-${edgeId}`}
            markerWidth="10"
            markerHeight="10"
            refX="5"
            refY="5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <circle
              cx="5"
              cy="5"
              r="3"
              fill={color}
              stroke="white"
              strokeWidth="1"
            />
          </marker>
          
          <marker
            id={`circle-end-${edgeId}`}
            markerWidth="10"
            markerHeight="10"
            refX="5"
            refY="5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <circle
              cx="5"
              cy="5"
              r="3"
              fill={color}
              stroke="white"
              strokeWidth="1"
            />
          </marker>
        </>
      )}
    </defs>
  );
};

interface EdgeTypeIndicatorProps {
  edgeType: EdgeType;
  position: { x: number; y: number };
}

export const EdgeTypeIndicator: React.FC<EdgeTypeIndicatorProps> = ({ edgeType, position }) => {
  const config = EDGE_TYPE_CONFIGS[edgeType];

  if (edgeType === 'normal') return null; // Не показываем индикатор для обычных связей

  return (
    <div
      style={{
        position: 'absolute',
        left: position.x - 12,
        top: position.y - 12,
        width: 24,
        height: 24,
        borderRadius: '50%',
        backgroundColor: config.color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        color: 'white',
        fontWeight: 'bold',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        pointerEvents: 'none',
        zIndex: 1000
      }}
      title={config.description}
    >
      {edgeType === 'conditional' && '?'}
      {edgeType === 'error' && '!'}
      {edgeType === 'bidirectional' && '↔'}
    </div>
  );
};

export const getEdgeStyle = (edgeType: EdgeType, isSelected: boolean, isHovered: boolean) => {
  const config = EDGE_TYPE_CONFIGS[edgeType];
  
  return {
    stroke: isSelected ? '#3b82f6' : (isHovered ? config.color : config.color),
    strokeWidth: isSelected ? 3 : (isHovered ? 2.5 : 2),
    strokeDasharray: config.strokeDasharray,
    opacity: isSelected ? 1 : 0.8,
    transition: 'all 0.2s ease'
  };
};

export const getMarkerIds = (edgeId: string, edgeType: EdgeType, isBidirectional: boolean) => {
  const config = EDGE_TYPE_CONFIGS[edgeType];
  const markerPrefix = config.markerType;
  
  if (isBidirectional) {
    return {
      markerStart: `url(#${markerPrefix}-start-${edgeId})`,
      markerEnd: `url(#${markerPrefix}-end-${edgeId})`
    };
  } else {
    return {
      markerEnd: `url(#${markerPrefix}-end-${edgeId})`
    };
  }
};