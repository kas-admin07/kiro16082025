import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
// import { ConnectionPorts } from '../ConnectionPorts';
// import { useCanvasLogger } from '../CanvasLogger/useCanvasLogger'; // Не используется
import styles from './CustomNodes.module.css';

interface StartNodeData {
  label: string;
  icon?: string;
  color?: string;
  // Настройки платформы
  platform?: 'telegram' | 'max' | null;
  token?: string;
  tokenValid?: boolean;
  tokenValidation?: {
    isValidating?: boolean;
    isValid?: boolean;
    error?: string;
    botInfo?: any;
  };
  botInfo?: {
    id: number;
    username?: string;
    firstName?: string;
  };
}

const StartNode: React.FC<NodeProps<StartNodeData>> = React.memo(({ data, selected }) => {
  // const { log } = useCanvasLogger(); // Не используется

  const getStatusIcon = () => {
    if (!data.token) return null;
    
    if (data.tokenValidation?.isValidating) {
      return <span className={styles.statusIcon} title="Проверка токена...">⏳</span>;
    }
    if (data.tokenValidation?.isValid || data.tokenValid) {
      return <span className={styles.statusIcon} title="Токен валиден">✅</span>;
    }
    if (data.tokenValidation?.error) {
      return <span className={styles.statusIcon} title={data.tokenValidation.error}>❌</span>;
    }
    return null;
  };

  const getPlatformIcon = () => {
    switch (data.platform) {
      case 'telegram':
        return '📱';
      case 'max':
        return '💬';
      default:
        return '🤖';
    }
  };

  // Создаем порты для стартового узла
  /* const connectionPorts = useMemo(() => [
    {
      id: `${id}-output`,
      type: 'output' as const,
      dataType: 'control' as const,
      label: 'Начать выполнение',
      isConnected: false,
      isAvailable: true,
      position: 'right' as const,
      tooltip: 'Начальная точка выполнения схемы'
    }
  ], [id]); */

  /* const handlePortHover = useCallback((portId: string, isHovering: boolean) => {
    log('PORT_HOVER', 
      `Port ${portId} ${isHovering ? 'hovered' : 'unhovered'} on StartNode`, 
      { nodeId: id }
    );
  }, [log, id]); */

  /* const handlePortClick = useCallback((portId: string) => {
    log('PORT_CLICK', 
      `Port ${portId} clicked on StartNode`, 
      { nodeId: id }
    );
  }, [log, id]); */

  return (
    <div className={`${styles.customNode} ${styles.startNode} ${selected ? styles.selected : ''}`}>
      <div className={styles.nodeHeader} style={{ backgroundColor: data.color || '#22c55e' }}>
        <span className={styles.nodeIcon}>
          {data.platform ? getPlatformIcon() : (data.icon || '▶️')}
        </span>
        <span className={styles.nodeTitle}>Запуск бота</span>
        {getStatusIcon()}
        <div className={styles.nodeActions}>
          <button 
            className={styles.actionButton} 
            title="Настроить платформу"
            onClick={(e) => {
              e.stopPropagation();
              // Здесь будет логика открытия настроек
            }}
          >
            ⚙️
          </button>
        </div>
      </div>
      
      <div className={styles.nodeContent}>
        <div className={styles.nodePreview}>
          {data.platform ? (
            <div className={styles.platformPreview}>
              <div className={styles.platformBadge}>
                {getPlatformIcon()} {data.platform === 'telegram' ? 'Telegram' : 'Messenger Max'}
              </div>
              {(data.tokenValidation?.botInfo || data.botInfo) && (
                <div className={styles.botPreview}>
                  @{(data.tokenValidation?.botInfo?.username || data.botInfo?.username) || 'bot'}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.setupPrompt}>
              <span className={styles.setupIcon}>🔧</span>
              <span className={styles.setupText}>Настроить платформу</span>
            </div>
          )}
        </div>
        
        <div className={styles.quickActions}>
          <button 
            className={styles.quickAction}
            title="Выбрать платформу"
            onClick={(e) => {
              e.stopPropagation();
              // Логика выбора платформы
            }}
          >
            📱 Платформа
          </button>
          <button 
            className={styles.quickAction}
            title="Настроить токен"
            onClick={(e) => {
              e.stopPropagation();
              // Логика настройки токена
            }}
          >
            🔑 Токен
          </button>
        </div>
      </div>

      {/* Connection Ports - временно отключены */}
      {/* <ConnectionPorts
        nodeId={id || 'start-node'}
        ports={connectionPorts}
        onPortHover={handlePortHover}
        onPortClick={handlePortClick}
      /> */}

      {/* Legacy ReactFlow Handle (hidden but required for compatibility) */}
      <Handle
        type="source"
        position={Position.Right}
        className={styles.hiddenHandle}
        style={{ opacity: 0, pointerEvents: 'none' }}
      />
    </div>
  );
}, (prevProps, nextProps) => {
  // Оптимизированное сравнение для предотвращения лишних ре-рендеров
  return (
    prevProps.selected === nextProps.selected &&
    prevProps.data.label === nextProps.data.label &&
    prevProps.data.icon === nextProps.data.icon &&
    prevProps.data.color === nextProps.data.color
  );
});

StartNode.displayName = 'StartNode';

export default StartNode;