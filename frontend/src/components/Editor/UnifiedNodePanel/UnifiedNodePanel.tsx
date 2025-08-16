import React, { useMemo, useCallback, useEffect } from 'react';
import { UnifiedNodePanelProps, NodeDefinition } from './types';
import { useNodeTypes } from '../../../hooks/useNodeTypes';
import NodeItem from './NodeItem';
import { useCanvasLogger } from '../CanvasLogger/useCanvasLogger';
import styles from './UnifiedNodePanel.module.css';

// Цветовые маркеры для разных типов узлов
const NODE_TYPE_COLORS = {
  triggers: '#10b981',   // Зеленый для триггеров
  actions: '#3b82f6',    // Синий для действий  
  conditions: '#f59e0b', // Оранжевый для условий
  data: '#8b5cf6'        // Фиолетовый для данных
};

const UnifiedNodePanel: React.FC<UnifiedNodePanelProps> = ({
  onNodeAdd,
  onNodeHelpRequest,
  className
}) => {
  const { log } = useCanvasLogger();
  
  // Используем новый сервис типов узлов
  const { 
    configurations, 
    loading: isLoading, 
    error,
    isReady,
    getConfigurationsByCategory
  } = useNodeTypes();

  // Логирование состояния сервиса типов узлов для отладки
  useEffect(() => {
    log('NODE_ADD', 'Node types service status', {
      metadata: { 
        isReady, 
        isLoading, 
        nodesCount: configurations.length,
        error: error || 'none',
        fallbackUsed: !isReady || isLoading || configurations.length === 0
      }
    });
  }, [isReady, isLoading, configurations.length, error, log]);

  // Получаем все узлы без фильтрации по категориям
  const allNodes = useMemo(() => {
    let nodes: any[] = [];

    // Используем данные из NodeTypesService (useNodeDictionary)
    if (isReady && !isLoading && configurations.length > 0) {
      // Получаем все узлы из всех категорий
      const allCategories = ['triggers', 'actions', 'conditions', 'data'];
      allCategories.forEach(category => {
        const categoryNodes = getConfigurationsByCategory(category);
        nodes = nodes.concat(categoryNodes);
      });
      
      // Преобразуем конфигурации в формат NodeDefinition с цветовыми маркерами
      nodes = nodes.map(config => ({
        type: config.type,
        category: config.category,
        name: config.name,
        description: config.description,
        icon: config.icon,
        color: NODE_TYPE_COLORS[config.category as keyof typeof NODE_TYPE_COLORS] || '#6366f1',
        defaultData: config.defaultData,
        inputs: config.inputs,
        outputs: config.outputs,
        version: config.version,
        tags: [config.category, config.type]
      }));
    } else {
      // Fallback: все базовые узлы если API недоступен
      nodes = [
        // Триггеры
        {
          type: 'start',
          category: 'triggers',
          name: 'Точка запуска',
          description: 'Начальная точка выполнения бота',
          icon: '🚀',
          color: NODE_TYPE_COLORS.triggers,
          defaultData: { label: 'Старт' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['triggers', 'start']
        },
        {
          type: 'trigger-command',
          category: 'triggers',
          name: 'Команда бота',
          description: 'Обработка команд пользователя',
          icon: '⌨️',
          color: NODE_TYPE_COLORS.triggers,
          defaultData: { command: '/start' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['triggers', 'command']
        },
        {
          type: 'webhook',
          category: 'triggers',
          name: 'Webhook',
          description: 'Получение данных через webhook',
          icon: '🔗',
          color: NODE_TYPE_COLORS.triggers,
          defaultData: { url: '' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['triggers', 'webhook']
        },
        // Действия
        {
          type: 'action-send-message',
          category: 'actions',
          name: 'Отправить текст',
          description: 'Отправка текстового сообщения пользователю',
          icon: '📤',
          color: NODE_TYPE_COLORS.actions,
          defaultData: { text: 'Привет!' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['actions', 'send']
        },
        {
          type: 'send_photo',
          category: 'actions',
          name: 'Отправить фото',
          description: 'Отправка изображения',
          icon: '🖼️',
          color: NODE_TYPE_COLORS.actions,
          defaultData: { photo: '', caption: '' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['actions', 'photo']
        },
        {
          type: 'interactive-menu',
          category: 'actions',
          name: 'Интерактивное меню',
          description: 'Создание интерактивного меню с кнопками',
          icon: '📋',
          color: NODE_TYPE_COLORS.actions,
          defaultData: { title: 'Меню', buttons: [] },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['actions', 'menu']
        },
        {
          type: 'http_request',
          category: 'actions',
          name: 'HTTP запрос',
          description: 'Выполнение HTTP запроса к внешнему API',
          icon: '🌐',
          color: NODE_TYPE_COLORS.actions,
          defaultData: { url: '', method: 'GET' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['actions', 'http']
        },
        // Условия
        {
          type: 'condition-text-contains',
          category: 'conditions',
          name: 'Проверка текста',
          description: 'Проверка содержания текста',
          icon: '🔍',
          color: NODE_TYPE_COLORS.conditions,
          defaultData: { searchText: '' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['conditions', 'text']
        },
        {
          type: 'user_condition',
          category: 'conditions',
          name: 'Условие по пользователю',
          description: 'Проверка данных пользователя',
          icon: '👤',
          color: NODE_TYPE_COLORS.conditions,
          defaultData: { field: 'id' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['conditions', 'user']
        },
        {
          type: 'switch_condition',
          category: 'conditions',
          name: 'Переключатель',
          description: 'Множественное ветвление логики',
          icon: '🔀',
          color: NODE_TYPE_COLORS.conditions,
          defaultData: { cases: [] },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['conditions', 'switch']
        },
        // Данные
        {
          type: 'data-variable-set',
          category: 'data',
          name: 'Сохранить данные',
          description: 'Сохранение данных в переменную',
          icon: '💾',
          color: NODE_TYPE_COLORS.data,
          defaultData: { key: '', value: '' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['data', 'save']
        },
        {
          type: 'load_data',
          category: 'data',
          name: 'Загрузить данные',
          description: 'Загрузка данных из базы',
          icon: '📂',
          color: NODE_TYPE_COLORS.data,
          defaultData: { key: '' },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['data', 'load']
        },
        {
          type: 'inline_keyboard',
          category: 'data',
          name: 'Inline клавиатура',
          description: 'Создание inline кнопок',
          icon: '⌨️',
          color: NODE_TYPE_COLORS.data,
          defaultData: { buttons: [] },
          inputs: [],
          outputs: [],
          version: '1.0',
          tags: ['data', 'keyboard']
        }
      ];
    }

    return nodes;
  }, [isReady, isLoading, configurations, getConfigurationsByCategory]);

  // Обработчик начала перетаскивания
  const handleNodeDragStart = useCallback((event: React.DragEvent, nodeType: string) => {
    // Находим узел для получения его категории
    const node = allNodes.find(n => n.type === nodeType);
    const nodeData = JSON.stringify({
      type: nodeType,
      category: node?.category || 'actions'
    });
    
    event.dataTransfer.setData('application/reactflow', nodeData);
    event.dataTransfer.effectAllowed = 'move';
    
    log('DRAG_START', `Node drag started: ${nodeType}`, {
      metadata: { nodeType, category: node?.category, nodeData }
    });
  }, [log, allNodes]);

  // Обработчик добавления узла
  const handleNodeAdd = useCallback((nodeType: string) => {
    const node = allNodes.find(n => n.type === nodeType);
    onNodeAdd(nodeType);
    log('NODE_ADD', `Node added via click: ${nodeType}`, {
      metadata: { nodeType, category: node?.category }
    });
  }, [onNodeAdd, log, allNodes]);

  // Удалены обработчики поиска, сворачивания и подсказки для упрощения

  return (
    <div className={`${styles.unifiedPanel} ${className || ''}`}>
      {/* Заголовок панели удален для упрощения интерфейса */}
      {/* Секция категорий удалена - теперь единый список */}

      {/* Единый скроллируемый список всех узлов */}
      <div className={styles.unifiedNodesSection}>
        {allNodes.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📦</div>
            <p className={styles.emptyTitle}>Нет узлов</p>
          </div>
        ) : (
          <div className={styles.nodesList}>
            {allNodes.map((node, index) => (
              <NodeItem
                key={(node as any).type || (node as any).key || index}
                node={node as NodeDefinition}
                onAdd={handleNodeAdd}
                onDragStart={handleNodeDragStart}
                onHelpRequest={onNodeHelpRequest}
              />
            ))}
          </div>
        )}
      </div>


    </div>
  );
};

export default UnifiedNodePanel;