import React, { useMemo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { NodeDataAdapter, type ImprovedNodeData, type OriginalNodeData } from '../../../utils/NodeDataAdapter';
import styles from './ImprovedNodes.module.css';

// Интерфейс для входящих данных узла (может быть как новый формат, так и старый)
interface NodeData extends Partial<ImprovedNodeData> {
  // Поля для обратной совместимости со старым форматом
  type?: string;
  config?: any;
  
  // Поля нового формата
  label?: string;
  category?: 'trigger' | 'action' | 'condition' | 'data';
  icon?: string;
  content?: {
    text?: string;
    buttons?: Array<{ text: string; primary?: boolean }>;
    status?: 'success' | 'error' | 'warning';
  };
  isEntryPoint?: boolean;
  description?: string;
}

// Тип для props компонента ImprovedNode
type ImprovedNodeProps = NodeProps<NodeData>;

const ImprovedNode: React.FC<NodeProps<NodeData>> = ({ 
  data, 
  selected,
  id
}) => {
  // Мемоизированная адаптация данных узла для предотвращения мигания
  const adaptedData: ImprovedNodeData = useMemo(() => {
    // Если данные уже в новом формате (есть category и label), используем их
    if (data.category && data.label) {
      return data as ImprovedNodeData;
    }
    
    // Если есть тип узла, используем мемоизированный адаптер
    if (data.type) {
      const originalData: OriginalNodeData = {
        id: id || 'unknown',
        type: data.type,
        config: data.config || {},
        position: { x: 0, y: 0 }
      };
      
      try {
        return NodeDataAdapter.adaptNodeData(data.type, originalData);
      } catch (error) {
        console.warn(`Ошибка адаптации узла ${data.type}:`, error);
        // Fallback для неизвестных типов
        return createFallbackData(data);
      }
    }
    
    // Fallback для узлов без типа
    return createFallbackData(data);
  }, [
    data.type, 
    data.category, 
    data.label, 
    data.icon,
    data.isEntryPoint,
    JSON.stringify(data.config),
    id
  ]);

  // Функция создания fallback данных для неизвестных типов узлов
  const createFallbackData = (originalData: NodeData): ImprovedNodeData => {
    return {
      label: originalData.label || originalData.config?.title || originalData.config?.label || 'Неизвестный узел',
      description: originalData.description || originalData.config?.description,
      icon: originalData.icon || '⚙️',
      category: originalData.category || 'action',
      content: originalData.content || {
        text: originalData.config?.text || originalData.config?.message || 'Нажмите для настройки'
      },
      isEntryPoint: originalData.isEntryPoint || false
    };
  };

  const getNodeClass = useMemo(() => {
    // Базовый класс всегда improvedNode для стабильности
    const baseClass = styles.improvedNode;
    const entryPointClass = adaptedData.isEntryPoint ? styles.entryPointNode : '';
    const categoryClass = styles[`${adaptedData.category}Node`];
    const selectedClass = selected ? styles.selected : '';
    
    return `${baseClass} ${entryPointClass} ${categoryClass} ${selectedClass}`.trim();
  }, [adaptedData.isEntryPoint, adaptedData.category, selected]);



  const renderContent = () => {
    if (!adaptedData.content) return null;

    return (
      <div className={styles.contentPreview}>
        {adaptedData.content.text ? (
          <div className={styles.previewText}>
            {adaptedData.content.text}
          </div>
        ) : (
          <div className={styles.previewEmpty}>
            Нажмите для настройки
          </div>
        )}
        
        {adaptedData.content.buttons && adaptedData.content.buttons.length > 0 && (
          <div className={styles.buttonPreview}>
            {adaptedData.content.buttons.slice(0, 3).map((button, index) => (
              <div 
                key={index}
                className={`${styles.previewButton} ${button.primary ? styles.primary : ''}`}
              >
                {button.text}
              </div>
            ))}
            {adaptedData.content.buttons.length > 3 && (
              <div className={styles.previewButton}>
                +{adaptedData.content.buttons.length - 3}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderStatusIndicator = () => {
    if (!adaptedData.content?.status) return null;
    
    return (
      <div className={`${styles.nodeStatus} ${styles[adaptedData.content.status]}`} />
    );
  };

  // Отладочная информация
  console.log('ImprovedNode рендерится:', {
    id,
    label: adaptedData.label,
    category: adaptedData.category,
    className: getNodeClass,
    selected
  });

  return (
    <div 
      className={getNodeClass}
      style={{
        // Принудительные стили для отладки
        opacity: 1,
        visibility: 'visible',
        display: 'block',
        position: 'relative',
        zIndex: 10,
        background: '#ffffff',
        border: '2px solid #e5e7eb'
      }}
    >
      {/* Входные handles - всегда присутствуют, скрываются через CSS */}
      <Handle
        type="target"
        position={Position.Left}
        className={`${styles.improvedHandle} ${styles.target}`}
      />
      
      {/* Заголовок узла */}
      <div className={styles.improvedHeader}>
        {adaptedData.icon && (
          <div className={styles.improvedIcon}>
            {adaptedData.icon}
          </div>
        )}
        <div className={styles.improvedTitle}>
          {adaptedData.label}
        </div>
        {renderStatusIndicator()}
      </div>
      
      {/* Содержимое узла */}
      <div className={styles.improvedContent}>
        {adaptedData.description && (
          <div className={styles.improvedDescription}>
            {adaptedData.description}
          </div>
        )}
        {renderContent()}
      </div>
      
      {/* Выходные handles */}
      <Handle
        type="source"
        position={Position.Right}
        className={`${styles.improvedHandle} ${styles.source}`}
      />
      
      {/* Дополнительные handles для условий - всегда присутствуют, скрываются через CSS */}
      <Handle
        type="source"
        position={Position.Right}
        id="true"
        style={{ top: '30%' }}
        className={`${styles.improvedHandle} ${styles.source} ${styles.conditionHandle}`}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="false"
        style={{ top: '70%' }}
        className={`${styles.improvedHandle} ${styles.source} ${styles.conditionHandle}`}
      />
    </div>
  );
};

// Кастомная функция сравнения для React.memo - предотвращает лишние перерендеры
const areEqual = (prevProps: ImprovedNodeProps, nextProps: ImprovedNodeProps) => {
  // Сравниваем основные props
  if (prevProps.selected !== nextProps.selected) return false;
  if (prevProps.id !== nextProps.id) return false;
  
  // Глубокое сравнение data объекта
  const prevData = prevProps.data;
  const nextData = nextProps.data;
  
  if (prevData === nextData) return true;
  if (!prevData || !nextData) return false;
  
  // Сравниваем ключевые поля
  return (
    prevData.type === nextData.type &&
    JSON.stringify(prevData.config) === JSON.stringify(nextData.config)
  );
};

export default React.memo(ImprovedNode, areEqual);