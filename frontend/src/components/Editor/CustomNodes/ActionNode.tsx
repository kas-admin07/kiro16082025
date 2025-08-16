import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styles from './CustomNodes.module.css';

interface ActionNodeData {
  label: string;
  actionType?: string;
  icon?: string;
  color?: string;
}

interface ExtendedActionNodeData extends ActionNodeData {
  text?: string;
  photo?: string;
  caption?: string;
  buttons?: Array<{ text: string; callback_data?: string; url?: string }>;
  messageType?: 'text' | 'photo' | 'document' | 'interactive';
}

const ActionNode: React.FC<NodeProps<ExtendedActionNodeData>> = React.memo(({ data, selected }) => {
  const getActionTitle = () => {
    switch (data.messageType || data.actionType) {
      case 'text':
        return 'Отправить текст';
      case 'photo':
        return 'Отправить фото';
      case 'document':
        return 'Отправить документ';
      case 'interactive':
        return 'Интерактивное меню';
      default:
        return 'Отправить сообщение';
    }
  };

  const getActionIcon = () => {
    switch (data.messageType || data.actionType) {
      case 'text':
        return '💬';
      case 'photo':
        return '🖼️';
      case 'document':
        return '📄';
      case 'interactive':
        return '📋';
      default:
        return data.icon || '📤';
    }
  };

  const renderPreview = () => {
    if (data.text) {
      return (
        <div className={styles.messagePreview}>
          <div className={styles.previewText}>
            {data.text.length > 50 ? `${data.text.substring(0, 50)}...` : data.text}
          </div>
        </div>
      );
    }
    
    if (data.photo) {
      return (
        <div className={styles.mediaPreview}>
          <div className={styles.mediaIcon}>🖼️</div>
          <div className={styles.mediaInfo}>
            <div className={styles.mediaType}>Изображение</div>
            {data.caption && (
              <div className={styles.mediaCaption}>
                {data.caption.length > 30 ? `${data.caption.substring(0, 30)}...` : data.caption}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (data.buttons && data.buttons.length > 0) {
      return (
        <div className={styles.buttonsPreview}>
          <div className={styles.previewTitle}>Кнопки:</div>
          <div className={styles.buttonsList}>
            {data.buttons.slice(0, 3).map((button, index) => (
              <div key={index} className={styles.previewButton}>
                {button.text}
              </div>
            ))}
            {data.buttons.length > 3 && (
              <div className={styles.moreButtons}>+{data.buttons.length - 3}</div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className={styles.emptyPreview}>
        <span className={styles.emptyIcon}>✏️</span>
        <span className={styles.emptyText}>Настроить содержимое</span>
      </div>
    );
  };

  return (
    <div className={`${styles.customNode} ${styles.actionNode} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Left}
        className={styles.handle}
        style={{ backgroundColor: data.color || '#10b981' }}
      />

      <div className={styles.nodeHeader} style={{ backgroundColor: data.color || '#10b981' }}>
        <span className={styles.nodeIcon}>{getActionIcon()}</span>
        <span className={styles.nodeTitle}>{getActionTitle()}</span>
        <div className={styles.nodeActions}>
          <button 
            className={styles.actionButton} 
            title="Редактировать сообщение"
            onClick={(e) => {
              e.stopPropagation();
              // Логика редактирования
            }}
          >
            ✏️
          </button>
        </div>
      </div>
      
      <div className={styles.nodeContent}>
        {renderPreview()}
        
        <div className={styles.quickActions}>
          <button 
            className={styles.quickAction}
            title="Изменить текст"
            onClick={(e) => {
              e.stopPropagation();
              // Логика изменения текста
            }}
          >
            📝 Текст
          </button>
          {(data.messageType === 'interactive' || data.buttons) && (
            <button 
              className={styles.quickAction}
              title="Настроить кнопки"
              onClick={(e) => {
                e.stopPropagation();
                // Логика настройки кнопок
              }}
            >
              🔘 Кнопки
            </button>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className={styles.handle}
        style={{ backgroundColor: data.color || '#10b981' }}
      />
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.selected === nextProps.selected &&
    prevProps.data.label === nextProps.data.label &&
    prevProps.data.actionType === nextProps.data.actionType &&
    prevProps.data.icon === nextProps.data.icon &&
    prevProps.data.color === nextProps.data.color
  );
});

ActionNode.displayName = 'ActionNode';

export default ActionNode;