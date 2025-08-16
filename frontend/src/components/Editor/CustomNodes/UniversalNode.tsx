import React, { useMemo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { useNodeDictionary } from '../../../hooks/useNodeDictionary';
import styles from './CustomNodes.module.css';

interface UniversalNodeData {
  label?: string;
  icon?: string;
  color?: string;
  nodeType?: string;
  [key: string]: any;
}

/**
 * Универсальный компонент узла, который получает информацию из NodeDictionary
 */
const UniversalNode: React.FC<NodeProps<UniversalNodeData>> = React.memo(({ 
  data, 
  selected, 
  type 
}) => {
  const { getNode } = useNodeDictionary();
  
  // Получаем информацию об узле из NodeDictionary
  const nodeInfo = useMemo(() => {
    // Сопоставляем типы узлов между визуальным редактором и NodeDictionary
    const typeMapping: Record<string, string> = {
      'trigger-command': 'COMMAND_TRIGGER',
      'command-trigger': 'COMMAND_TRIGGER',
      'send_message': 'SEND_MESSAGE',
      'message': 'SEND_MESSAGE',
      'condition': 'TEXT_CONDITION',
      'text-condition': 'TEXT_CONDITION',
      'start': 'START',
      'entry-point': 'START',
      'action': 'SEND_MESSAGE', // fallback
      'trigger': 'COMMAND_TRIGGER' // fallback
    };
    
    const nodeType = data.nodeType || type;
    const mappedType = typeMapping[nodeType] || nodeType?.toUpperCase();
    
    const info = getNode(mappedType);
    
    return {
      name: info?.name || data.label || 'Узел',
      description: info?.description || 'Узел схемы',
      icon: info?.icon || data.icon || '🔧',
      color: data.color || '#6b7280',
      category: info?.category || 'unknown'
    };
  }, [data, type, getNode]);

  // Определяем стиль узла на основе категории
  const nodeClass = useMemo(() => {
    const baseClass = `${styles.customNode} ${selected ? styles.selected : ''}`;
    
    switch (nodeInfo.category) {
      case 'triggers':
        return `${baseClass} ${styles.triggerNode}`;
      case 'messages':
        return `${baseClass} ${styles.messageNode}`;
      case 'conditions':
        return `${baseClass} ${styles.conditionNode}`;
      case 'data':
        return `${baseClass} ${styles.dataNode}`;
      default:
        return `${baseClass} ${styles.actionNode}`;
    }
  }, [nodeInfo.category, selected]);

  // Определяем, нужны ли входные/выходные handles
  const needsInputHandle = nodeInfo.category !== 'triggers';
  const needsOutputHandle = true;

  return (
    <div className={nodeClass}>
      {needsInputHandle && (
        <Handle
          type="target"
          position={Position.Left}
          className={styles.handle}
          style={{ backgroundColor: nodeInfo.color }}
        />
      )}

      <div className={styles.nodeHeader} style={{ backgroundColor: nodeInfo.color }}>
        <span className={styles.nodeIcon}>{nodeInfo.icon}</span>
        <span className={styles.nodeTitle}>{nodeInfo.name}</span>
      </div>
      
      <div className={styles.nodeContent}>
        <div className={styles.nodeLabel}>
          {data.label || nodeInfo.description}
        </div>
        
        {/* Дополнительная информация в зависимости от типа узла */}
        {data.command && (
          <div className={styles.nodeSubtext}>
            Команда: {data.command}
          </div>
        )}
        
        {data.text && data.text.length > 0 && (
          <div className={styles.nodeSubtext}>
            {data.text.length > 30 ? `${data.text.substring(0, 30)}...` : data.text}
          </div>
        )}
        
        {data.condition && (
          <div className={styles.nodeSubtext}>
            Условие: {data.condition}
          </div>
        )}
      </div>

      {needsOutputHandle && (
        <Handle
          type="source"
          position={Position.Right}
          className={styles.handle}
          style={{ backgroundColor: nodeInfo.color }}
        />
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  // Оптимизированное сравнение для предотвращения лишних ре-рендеров
  return (
    prevProps.selected === nextProps.selected &&
    prevProps.data.label === nextProps.data.label &&
    prevProps.data.icon === nextProps.data.icon &&
    prevProps.data.color === nextProps.data.color &&
    prevProps.data.nodeType === nextProps.data.nodeType &&
    prevProps.type === nextProps.type
  );
});

UniversalNode.displayName = 'UniversalNode';

export default UniversalNode;