import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styles from './CustomNodes.module.css';

interface ExtendedDataNodeData {
  operation?: 'save' | 'load' | 'http_request';
  scope?: 'session' | 'user' | 'global';
  url?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  default_value?: string;
  dataType?: string;
  icon?: string;
  key?: string;
  value?: string;
  color?: string;
}

const DataNode: React.FC<NodeProps<ExtendedDataNodeData>> = ({ data, selected }) => {
  const getDataTitle = () => {
    switch (data.operation || data.dataType) {
      case 'save':
        return 'Сохранить данные';
      case 'load':
        return 'Загрузить данные';
      case 'http_request':
        return 'HTTP запрос';
      default:
        return 'Работа с данными';
    }
  };

  const getDataIcon = () => {
    switch (data.operation || data.dataType) {
      case 'save':
        return '💾';
      case 'load':
        return '📂';
      case 'http_request':
        return '🌐';
      default:
        return data.icon || '💾';
    }
  };

  const renderDataPreview = () => {
    if (data.operation === 'http_request' && data.url) {
      return (
        <div className={styles.httpPreview}>
          <div className={styles.httpMethod}>
            <span className={`${styles.methodBadge} ${styles[`method${data.method || 'GET'}`]}`}>
              {data.method || 'GET'}
            </span>
          </div>
          <div className={styles.httpUrl}>
            {data.url.length > 30 ? `${data.url.substring(0, 30)}...` : data.url}
          </div>
        </div>
      );
    }

    if (data.key) {
      const scopeLabels = {
        session: 'Сессия',
        user: 'Пользователь',
        global: 'Глобально'
      };

      return (
        <div className={styles.dataPreview}>
          <div className={styles.dataKey}>
            <span className={styles.keyLabel}>Ключ:</span>
            <span className={styles.keyValue}>{data.key}</span>
          </div>
          {data.scope && (
            <div className={styles.dataScope}>
              <span className={styles.scopeBadge}>
                {scopeLabels[data.scope] || data.scope}
              </span>
            </div>
          )}
          {data.value && (
            <div className={styles.dataValue}>
              <span className={styles.valueLabel}>Значение:</span>
              <span className={styles.valueText}>
                {data.value.length > 20 ? `${data.value.substring(0, 20)}...` : data.value}
              </span>
            </div>
          )}
          {data.default_value && (
            <div className={styles.defaultValue}>
              <span className={styles.defaultLabel}>По умолчанию:</span>
              <span className={styles.defaultText}>{data.default_value}</span>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className={styles.emptyData}>
        <span className={styles.emptyIcon}>⚙️</span>
        <span className={styles.emptyText}>Настроить параметры</span>
      </div>
    );
  };

  return (
    <div className={`${styles.customNode} ${styles.dataNode} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Left}
        className={styles.handle}
        style={{ backgroundColor: data.color || '#8b5cf6' }}
      />

      <div className={styles.nodeHeader} style={{ backgroundColor: data.color || '#8b5cf6' }}>
        <span className={styles.nodeIcon}>{getDataIcon()}</span>
        <span className={styles.nodeTitle}>{getDataTitle()}</span>
        <div className={styles.nodeActions}>
          <button 
            className={styles.actionButton} 
            title="Настроить параметры"
            onClick={(e) => {
              e.stopPropagation();
              // Логика настройки параметров
            }}
          >
            ⚙️
          </button>
        </div>
      </div>
      
      <div className={styles.nodeContent}>
        {renderDataPreview()}
        
        <div className={styles.quickActions}>
          {data.operation === 'http_request' ? (
            <>
              <button 
                className={styles.quickAction}
                title="Изменить URL"
                onClick={(e) => {
                  e.stopPropagation();
                  // Логика изменения URL
                }}
              >
                🔗 URL
              </button>
              <button 
                className={styles.quickAction}
                title="Настроить метод"
                onClick={(e) => {
                  e.stopPropagation();
                  // Логика настройки метода
                }}
              >
                📡 Метод
              </button>
            </>
          ) : (
            <>
              <button 
                className={styles.quickAction}
                title="Изменить ключ"
                onClick={(e) => {
                  e.stopPropagation();
                  // Логика изменения ключа
                }}
              >
                🔑 Ключ
              </button>
              <button 
                className={styles.quickAction}
                title="Настроить область"
                onClick={(e) => {
                  e.stopPropagation();
                  // Логика настройки области
                }}
              >
                🎯 Область
              </button>
            </>
          )}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className={styles.handle}
        style={{ backgroundColor: data.color || '#8b5cf6' }}
      />
    </div>
  );
};

export default DataNode;