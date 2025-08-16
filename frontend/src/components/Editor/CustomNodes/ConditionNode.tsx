import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styles from './CustomNodes.module.css';

interface ExtendedConditionNodeData {
  condition_type?: 'equals' | 'contains' | 'starts_with' | 'ends_with' | 'regex';
  text?: string;
  field?: string;
  value?: string;
  case_sensitive?: boolean;
  label?: string;
  icon?: string;
  color?: string;
  conditionType?: string;
}

const ConditionNode: React.FC<NodeProps<ExtendedConditionNodeData>> = React.memo(({ data, selected }) => {
  const getConditionTitle = () => {
    if (data.field) {
      return 'Условие по пользователю';
    }
    return 'Проверка текста';
  };

  const getConditionIcon = () => {
    if (data.field) {
      return '👤';
    }
    return '📝';
  };

  const renderConditionPreview = () => {
    if (data.text) {
      const typeLabels = {
        equals: 'равно',
        contains: 'содержит',
        starts_with: 'начинается с',
        ends_with: 'заканчивается на',
        regex: 'соответствует'
      };
      
      const conditionType = data.condition_type || 'contains';
      
      return (
        <div className={styles.conditionPreview}>
          <div className={styles.conditionRule}>
            <span className={styles.conditionOperator}>
              {typeLabels[conditionType] || 'содержит'}
            </span>
            <div className={styles.conditionValue}>
              "{data.text.length > 20 ? `${data.text.substring(0, 20)}...` : data.text}"
            </div>
          </div>
          {data.case_sensitive && (
            <div className={styles.conditionFlag}>
              🔤 Учитывать регистр
            </div>
          )}
        </div>
      );
    }

    if (data.field && data.value) {
      const fieldLabels = {
        id: 'ID пользователя',
        username: 'Имя пользователя',
        first_name: 'Имя',
        last_name: 'Фамилия',
        language_code: 'Язык'
      };

      return (
        <div className={styles.conditionPreview}>
          <div className={styles.conditionRule}>
            <span className={styles.conditionField}>
              {fieldLabels[data.field as keyof typeof fieldLabels] || data.field}
            </span>
            <span className={styles.conditionOperator}>равно</span>
            <div className={styles.conditionValue}>
              "{data.value}"
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.emptyCondition}>
        <span className={styles.emptyIcon}>⚙️</span>
        <span className={styles.emptyText}>Настроить условие</span>
      </div>
    );
  };

  return (
    <div className={`${styles.customNode} ${styles.conditionNode} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Left}
        className={styles.handle}
        style={{ backgroundColor: data.color || '#f59e0b' }}
      />

      <div className={styles.nodeHeader} style={{ backgroundColor: data.color || '#f59e0b' }}>
        <span className={styles.nodeIcon}>{getConditionIcon()}</span>
        <span className={styles.nodeTitle}>{getConditionTitle()}</span>
        <div className={styles.nodeActions}>
          <button 
            className={styles.actionButton} 
            title="Настроить условие"
            onClick={(e) => {
              e.stopPropagation();
              // Логика настройки условия
            }}
          >
            ⚙️
          </button>
        </div>
      </div>
      
      <div className={styles.nodeContent}>
        {renderConditionPreview()}
        
        <div className={styles.quickActions}>
          <button 
            className={styles.quickAction}
            title="Изменить условие"
            onClick={(e) => {
              e.stopPropagation();
              // Логика изменения условия
            }}
          >
            📝 Условие
          </button>
          <button 
            className={styles.quickAction}
            title="Настроить параметры"
            onClick={(e) => {
              e.stopPropagation();
              // Логика настройки параметров
            }}
          >
            ⚙️ Настройки
          </button>
        </div>
      </div>

      <div className={styles.conditionOutputs}>
        <Handle
          type="source"
          position={Position.Right}
          id="true"
          className={`${styles.handle} ${styles.trueHandle}`}
          style={{ backgroundColor: '#10b981', top: '40%' }}
        />
        <Handle
          type="source"
          position={Position.Right}
          id="false"
          className={`${styles.handle} ${styles.falseHandle}`}
          style={{ backgroundColor: '#ef4444', top: '60%' }}
        />
      </div>

      <div className={styles.outputLabels}>
        <div className={styles.outputLabel} style={{ top: '35%' }}>✓ Да</div>
        <div className={styles.outputLabel} style={{ top: '55%' }}>✗ Нет</div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.selected === nextProps.selected &&
    prevProps.data.label === nextProps.data.label &&
    prevProps.data.conditionType === nextProps.data.conditionType &&
    prevProps.data.icon === nextProps.data.icon &&
    prevProps.data.color === nextProps.data.color
  );
});

ConditionNode.displayName = 'ConditionNode';

export default ConditionNode;