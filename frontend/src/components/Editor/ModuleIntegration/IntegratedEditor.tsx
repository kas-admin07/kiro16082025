import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  EdgeChange,
  NodeChange,
  Background,
  Controls,
  ReactFlowProvider,
  MarkerType
} from 'reactflow';

// Примечание: useSimpleModuleManager и ModuleStatusPanel удалены
// в рамках упрощения интерфейса редактора

// BidirectionalEdge модуль
import BidirectionalEdge from '../BidirectionalEdge/BidirectionalEdge';

// ColorZones модуль
import ColorZonesManager from '../ColorZones/ColorZonesManager';
import { useColorZones } from '../ColorZones/useColorZones';

// MultiNode модуль
import MultiNode from '../MultiNode/MultiNode';

// ImprovedNode модуль
import ImprovedNode from '../CustomNodes/ImprovedNode';

// NodeRegistry модуль удален - используется только useNodeDictionary

// UnifiedNodePanel модуль
import { UnifiedNodePanel } from '../UnifiedNodePanel';

// PropertyModal модуль
import { PropertyModal } from '../PropertyModal';

// CanvasLogger модуль
import { useCanvasLogger } from '../CanvasLogger/useCanvasLogger';

// ContextMenus модуль
import { EdgeContextMenu, useContextMenu } from '../ContextMenus';

import 'reactflow/dist/style.css';
import styles from './IntegratedEditor.module.css';

// Настройки для отображения связей
const connectionLineStyle = {
  stroke: '#374151',
  strokeWidth: 2,
  strokeDasharray: '5,5'
};

const defaultEdgeOptions = {
  style: { 
    strokeWidth: 2, 
    stroke: '#374151' 
  },
  type: 'smoothstep',
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#374151',
    width: 20,
    height: 20
  },
};

interface IntegratedEditorProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  onSave?: (data: any) => void;
  className?: string;
}

const IntegratedEditor: React.FC<IntegratedEditorProps> = ({
  initialNodes = [],
  initialEdges = [],
  onNodesChange,
  onEdgesChange,
  // onSave, // закомментировано, так как не используется
  className
}) => {
  // Примечание: useSimpleModuleManager удален, функции модулей теперь
  // интегрированы напрямую в SimplifiedEditor
  const isInitialized = true; // Всегда инициализирован
  
  // Заглушки для совместимости (будут удалены при полном переходе на SimplifiedEditor)
  const getConfig = () => ({ enableColorZones: true });
  const setEdgeLabel = (_edgeId: string, label: string) => console.log('setEdgeLabel deprecated:', label);
  const getEdgeLabel = (_edgeId: string) => '';
  const getNodeButtonLayout = (_nodeId: string) => 'bottom';
  const isNodeExpanded = (_nodeId: string) => false;

  // ReactFlow состояние
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);
  
  // Состояние для выбранных элементов (закомментировано, так как не используется)
  // const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  // const [selectedEdges, setSelectedEdges] = useState<string[]>([]);
  
  // Состояние для модального окна свойств
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [selectedNodeForModal, setSelectedNodeForModal] = useState<Node | null>(null);

  // Состояние для контекстного меню
  const { contextMenuState, hideMenu, handleContextMenu } = useContextMenu();

  // Инициализация модулей
  const { log } = useCanvasLogger();
  const { zones, createZone, updateZone, deleteZone, selectZone } = useColorZones(nodes);
  
  // Ссылка на ReactFlow для drag & drop
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  
  // Синхронизация начальных данных при изменении props
  useEffect(() => {
    if (initialNodes.length > 0 || initialEdges.length > 0) {
      setNodes(initialNodes);
      setEdges(initialEdges);
      console.log(`IntegratedEditor: Загружены ${initialNodes.length} узлов и ${initialEdges.length} стрелок`);
    }
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Синхронизация с внешними обработчиками
  useEffect(() => {
    onNodesChange?.(nodes);
  }, [nodes, onNodesChange]);

  useEffect(() => {
    onEdgesChange?.(edges);
  }, [edges, onEdgesChange]);

  // Обработчики изменений узлов
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChangeInternal(changes);
    
    // Логирование изменений
    changes.forEach(change => {
      if (change.type === 'add') {
        log('NODE_ADD', `Node added: ${change.item.id}`, { nodeId: change.item.id });
      } else if (change.type === 'remove') {
        log('NODE_DELETE', `Node removed: ${change.id}`, { nodeId: change.id });
      }
    });
  }, [onNodesChangeInternal, log]);

  // Обработчики изменений стрелок
  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    onEdgesChangeInternal(changes);
    
    // Логирование изменений
    changes.forEach(change => {
      if (change.type === 'add') {
        log('CONNECTION_CREATE', `Edge added: ${change.item.id}`, { metadata: { edgeId: change.item.id } });
      } else if (change.type === 'remove') {
        log('CONNECTION_DELETE', `Edge removed: ${change.id}`, { metadata: { edgeId: change.id } });
      }
    });
  }, [onEdgesChangeInternal, log]);

  // Обработчик создания новых соединений
  const onConnect = useCallback((connection: Connection) => {
    const newEdge = {
      ...connection,
      id: `edge-${Date.now()}`,
      type: 'bidirectional',
      data: {
        edgeType: 'default',
        label: ''
      }
    };
    
    setEdges((eds) => addEdge(newEdge, eds));
    log('CONNECTION_CREATE', `Edge connected: ${connection.source} -> ${connection.target}`, { 
      sourceNodeId: connection.source || undefined, 
      targetNodeId: connection.target || undefined 
    });
  }, [setEdges, log]);

  // Обработчик изменения метки стрелки
  const handleEdgeLabelChange = useCallback((edgeId: string, label: string) => {
    setEdgeLabel(edgeId, label);
    
    // Обновляем стрелку в ReactFlow
    setEdges((eds) =>
      eds.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...edge.data, label } }
          : edge
      )
    );
    
    log('NODE_UPDATE', `Edge label changed for ${edgeId}`, { 
      metadata: { edgeId, label } 
    });
  }, [setEdgeLabel, setEdges, log]);

  // Обработчик добавления узла
  const handleAddNode = useCallback((nodeType: string, position?: { x: number; y: number }) => {
    const newNode: Node = {
      id: `${nodeType}-${Date.now()}`,
      type: nodeType === 'multi-node' ? 'multiNode' : nodeType, // Используем правильный тип узла
      position: position || { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
      data: {
        // Передаем тип узла для адаптации в ImprovedNode
        type: nodeType,
        config: {
          // Базовая конфигурация для нового узла в зависимости от типа
          ...(nodeType === 'trigger-command' && {
            command: '/start',
            description: 'Команда запуска бота',
            triggerType: 'command'
          }),
          ...(nodeType === 'send_message' && {
            text: 'Введите текст сообщения',
            parse_mode: 'none'
          }),
          ...(nodeType === 'interactive-menu' && {
            title: 'Меню',
            message: 'Выберите действие:',
            parse_mode: 'HTML',
            buttons: [],
            keyboardType: 'inline',
            buttonsPerRow: 2
          }),
          ...(nodeType === 'random_number' && {
            min: 1,
            max: 100,
            integer: true
          }),
          ...(nodeType === 'entry-point' && {
            triggerType: 'start_command',
            description: 'Точка входа в бота'
          }),
          // Общие поля
          label: `${nodeType} узел`,
          title: `${nodeType} узел`
        },
        // Дополнительные поля для совместимости
        nodeType: nodeType,
        isExpanded: true,
        onDataChange: (newData: any) => {
          setNodes((nds) => nds.map(n => n.id === newNode.id ? { ...n, data: newData } : n));
        }
      }
    };
    
    setNodes((nds) => [...nds, newNode]);
    log('NODE_ADD', `Node added: ${newNode.id}`, { nodeId: newNode.id });
  }, [setNodes, log]);

  // Обработчик drag over для drag & drop
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Обработчик drop для drag & drop
  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();

    const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
    const dragData = event.dataTransfer.getData('application/reactflow');

    if (typeof dragData === 'undefined' || !dragData || !reactFlowBounds) {
      log('DROP_FAILED', 'Invalid drag data or bounds', { metadata: { dragData } });
      return;
    }

    let nodeType: string;
    try {
      // Пытаемся парсить JSON данные
      const parsedData = JSON.parse(dragData);
      nodeType = parsedData.type || parsedData.nodeType;
    } catch {
      // Если не JSON, используем как есть (обратная совместимость)
      nodeType = dragData;
    }

    const position = reactFlowInstance?.project({
      x: event.clientX - reactFlowBounds.left,
      y: event.clientY - reactFlowBounds.top,
    });

    if (position && nodeType) {
      handleAddNode(nodeType, position);
      log('DROP_SUCCESS', `Node dropped: ${nodeType}`, { metadata: { nodeType, position } });
    }
  }, [reactFlowInstance, handleAddNode, log]);

  // Обработчик выбора узлов
  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    // setSelectedNodes([node.id]);
    // setSelectedEdges([]);
    
    // Открываем модальное окно свойств
    setSelectedNodeForModal(node);
    setIsPropertyModalOpen(true);
    
    log('NODE_SELECT', `Node selected: ${node.id}`, { nodeId: node.id });
  }, [log]);

  // Обработчик выбора стрелок
  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    // setSelectedEdges([edge.id]);
    // setSelectedNodes([]);
    log('EDGE_SELECT', `Edge selected: ${edge.id}`, { metadata: { edgeId: edge.id } });
  }, [log]);

  // Обработчик двойного клика по стрелкам для инлайн редактирования
  const onEdgeDoubleClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.stopPropagation();
    
    // Активируем режим редактирования подписи стрелки
    // Это будет обработано в EditableEdgeLabel компоненте
    log('EDGE_DOUBLE_CLICK', `Double click on edge for editing: ${edge.id}`, { 
      metadata: { edgeId: edge.id } 
    });
  }, [log]);

  // Обработчик правого клика по стрелкам
  const onEdgeContextMenu = useCallback((event: React.MouseEvent, edge: Edge) => {
    handleContextMenu(event, edge.id, 'edge');
    log('EDGE_CONTEXT_MENU', `Edge context menu: ${edge.id}`, { metadata: { edgeId: edge.id } });
  }, [handleContextMenu, log]);

  // Обработчик клика по панели (сброс выделения)
  const onPaneClick = useCallback(() => {
    // setSelectedNodes([]);
    // setSelectedEdges([]);
    
    // Закрываем модальное окно при клике на пустую область
    setIsPropertyModalOpen(false);
    setSelectedNodeForModal(null);
  }, []);

  // Обработчик обновления узла
  const handleNodeUpdate = useCallback((nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      )
    );
    log('NODE_UPDATE', `Node updated: ${nodeId}`, { nodeId, metadata: { data } });
  }, [setNodes, log]);

  // Обработчики модального окна свойств
  const handlePropertyModalClose = useCallback(() => {
    setIsPropertyModalOpen(false);
    setSelectedNodeForModal(null);
  }, []);

  const handlePropertyModalSave = useCallback((nodeId: string, data: any) => {
    handleNodeUpdate(nodeId, data);
  }, [handleNodeUpdate]);

  // Получение выбранного узла
  /* const selectedNode = useMemo(() => {
    return selectedNodes.length === 1 ? nodes.find(n => n.id === selectedNodes[0]) : null;
  }, [selectedNodes, nodes]); */

  // Обработчик сохранения (закомментирован, так как не используется)
  /* const handleSave = useCallback(() => {
    const integratedData = getIntegratedData();
    const saveData = {
      nodes,
      edges,
      colorZones: zones,
      selectedNodes,
      selectedEdges,
      ...integratedData
    };
    
    onSave?.(saveData);
    log('SAVE_SUCCESS', `Editor saved with ${nodes.length} nodes and ${edges.length} edges`, { 
      metadata: { nodeCount: nodes.length, edgeCount: edges.length } 
    });
  }, [getIntegratedData, nodes, edges, zones, selectedNodes, selectedEdges, onSave, log]); */

  // Мемоизированные компоненты узлов для предотвращения мигания
  const MemoizedImprovedNode = React.memo((props: any) => {
    return <ImprovedNode {...props} />;
  });

  const MemoizedMultiNode = React.memo((props: any) => {
    const multiNodeData = useMemo(() => ({
      ...props.data,
      isExpanded: isNodeExpanded(props.id),
      buttonLayout: getNodeButtonLayout(props.id) || 'bottom'
    }), [props.data, props.id, isNodeExpanded(props.id), getNodeButtonLayout(props.id)]);

    return <MultiNode {...props} data={multiNodeData} />;
  });

  // Типы узлов с интеграцией всех модулей
  const nodeTypesConfig = useMemo(() => ({
    // Базовый тип узла - использует мемоизированный ImprovedNode
    default: MemoizedImprovedNode,
    
    // Все специфичные типы узлов используют тот же мемоизированный компонент
    'entry-point': MemoizedImprovedNode,
    'interactive-menu': MemoizedImprovedNode,
    'send_message': MemoizedImprovedNode,
    'trigger-command': MemoizedImprovedNode,
    'text-condition': MemoizedImprovedNode,
    'user-condition': MemoizedImprovedNode,
    'switch-condition': MemoizedImprovedNode,
    'random_number': MemoizedImprovedNode,
    'send-photo': MemoizedImprovedNode,
    'http-request': MemoizedImprovedNode,
    'save-data': MemoizedImprovedNode,
    'load-data': MemoizedImprovedNode,
    'webhook-trigger': MemoizedImprovedNode,
    'text-trigger': MemoizedImprovedNode,
    'message': MemoizedImprovedNode,
    
    // Дополнительные типы узлов из схемы
    'send_message_with_keyboard': MemoizedImprovedNode,
    'callback_handler': MemoizedImprovedNode,
    'command': MemoizedImprovedNode,
    'webhook-telegram': MemoizedImprovedNode,
    'webhook-http': MemoizedImprovedNode,
    'switch-command': MemoizedImprovedNode,
    'trigger-message': MemoizedImprovedNode,
    'trigger-callback': MemoizedImprovedNode,
    'trigger-inline': MemoizedImprovedNode,
    'action-send-message': MemoizedImprovedNode,
    'action-send-photo': MemoizedImprovedNode,
    'action-send-video': MemoizedImprovedNode,
    'action-send-audio': MemoizedImprovedNode,
    'action-send-document': MemoizedImprovedNode,
    'action-edit-message': MemoizedImprovedNode,
    'action-delete-message': MemoizedImprovedNode,
    'condition-text-contains': MemoizedImprovedNode,
    'condition-text-equals': MemoizedImprovedNode,
    'condition-user-role': MemoizedImprovedNode,
    'condition-user-subscription': MemoizedImprovedNode,
    'condition-time': MemoizedImprovedNode,
    'condition-variable': MemoizedImprovedNode,
    'condition': MemoizedImprovedNode,
    'data-save': MemoizedImprovedNode,
    'data-load': MemoizedImprovedNode,
    'data-delete': MemoizedImprovedNode,
    'data-variable-set': MemoizedImprovedNode,
    'data-variable-get': MemoizedImprovedNode,
    'integration-http': MemoizedImprovedNode,
    'integration-webhook': MemoizedImprovedNode,
    'integration-database': MemoizedImprovedNode,
    'integration-api': MemoizedImprovedNode,
    'scenario-welcome': MemoizedImprovedNode,
    'scenario-support': MemoizedImprovedNode,
    'scenario-survey': MemoizedImprovedNode,
    'scenario-quiz': MemoizedImprovedNode,
    
    // Улучшенные типы узлов
    'improved-trigger': MemoizedImprovedNode,
    'improved-action': MemoizedImprovedNode,
    'improved-condition': MemoizedImprovedNode,
    'improved-data': MemoizedImprovedNode,
    
    // MultiNode остается для специальных случаев
    multiNode: MemoizedMultiNode,
    'multi-node': MemoizedMultiNode
  }), [MemoizedImprovedNode, MemoizedMultiNode]);

  // Мемоизированный компонент стрелок для предотвращения мигания
  const MemoizedBidirectionalEdge = React.memo((props: any) => {
    const edgeData = useMemo(() => ({
      ...props.data,
      edgeType: props.data?.edgeType || 'normal',
      label: getEdgeLabel(props.id) || ''
    }), [props.data, props.id, getEdgeLabel(props.id)]);

    return (
      <BidirectionalEdge
        {...props}
        data={edgeData}
        onLabelChange={handleEdgeLabelChange}
      />
    );
  });

  // Типы стрелок с интеграцией
  const edgeTypesConfig = useMemo(() => ({
    default: MemoizedBidirectionalEdge,
    bidirectional: MemoizedBidirectionalEdge
  }), [MemoizedBidirectionalEdge]);

  if (!isInitialized) {
    return (
      <div className={`${styles.editor} ${className || ''}`}>
        <div className={styles.loading}>
          Инициализация интегрированного редактора...
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.editor} ${className || ''}`}>
      {/* Панель статуса модулей удалена в рамках упрощения интерфейса */}

      {/* Унифицированная панель узлов */}
      <div className={styles.unifiedPanel}>
        <UnifiedNodePanel onNodeAdd={handleAddNode} />
      </div>

      {/* Основной редактор */}
      <div className={styles.flowContainer} ref={reactFlowWrapper}>
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onEdgeDoubleClick={onEdgeDoubleClick}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onInit={(instance) => {
              setReactFlowInstance(instance);
              console.log('ReactFlow инициализирован в IntegratedEditor');
            }}
            nodeTypes={nodeTypesConfig}
            edgeTypes={edgeTypesConfig}
            connectionLineStyle={connectionLineStyle}
            defaultEdgeOptions={defaultEdgeOptions}
            fitView
            attributionPosition="bottom-left"
            nodesDraggable={true}
            nodesConnectable={true}
            elementsSelectable={true}
            selectNodesOnDrag={false}
            multiSelectionKeyCode="Control"
          >
            <Background />
            <Controls />
          </ReactFlow>
        </ReactFlowProvider>
      </div>

      {/* Панель управления цветными зонами */}
      {getConfig()?.enableColorZones && (
        <div className={styles.colorZonesPanel}>
          <ColorZonesManager
            zones={zones}
            selectedNodeIds={nodes.filter(node => node.selected).map(node => node.id)}
            onCreateZone={createZone}
            onUpdateZone={updateZone}
            onDeleteZone={deleteZone}
            onSelectZone={selectZone}
          />
        </div>
      )}



      {/* Модальное окно свойств узла */}
      <PropertyModal
        isOpen={isPropertyModalOpen}
        nodeId={selectedNodeForModal?.id || null}
        node={selectedNodeForModal}
        onClose={handlePropertyModalClose}
        onSave={handlePropertyModalSave}
        onNodeUpdate={handleNodeUpdate}
      />

      {/* Footer редактора */}
      <div className={styles.editorFooter}>
        <div className={styles.footerLeft}>
          <div className={styles.footerStatus}>
            <div className={`${styles.statusIndicator} ${zones.length > 0 ? '' : styles.warning}`}></div>
            <span>Узлов: {nodes.length}</span>
          </div>
          <div className={styles.footerStatus}>
            <span>Связей: {edges.length}</span>
          </div>
          <div className={styles.footerStatus}>
            <span>Зон: {zones.length}</span>
          </div>
        </div>
        <div className={styles.footerRight}>
          <span>Редактор ботов v1.0</span>
          <span>•</span>
          <span>Готов к работе</span>
        </div>
      </div>

      {/* Контекстное меню для стрелок */}
      {contextMenuState.isVisible && contextMenuState.targetType === 'edge' && (
        <EdgeContextMenu
          edge={edges.find(e => e.id === contextMenuState.targetId)!}
          position={contextMenuState.position}
          isVisible={contextMenuState.isVisible}
          onClose={hideMenu}
          onAddLabel={(edgeId: string, label: string) => {
            setEdges((eds) =>
              eds.map((edge) =>
                edge.id === edgeId
                  ? { ...edge, data: { ...edge.data, label } }
                  : edge
              )
            );
          }}
          onEditLabel={(edgeId: string) => {
            log('EDGE_LABEL_EDIT', `Edit edge label: ${edgeId}`, { metadata: { edgeId } });
          }}
          onRemoveLabel={(edgeId: string) => {
            setEdges((eds) =>
              eds.map((edge) =>
                edge.id === edgeId
                  ? { ...edge, data: { ...edge.data, label: '' } }
                  : edge
              )
            );
          }}
          onChangeEdgeType={(edgeId: string, edgeType: string) => {
            setEdges((eds) =>
              eds.map((edge) =>
                edge.id === edgeId
                  ? { ...edge, type: edgeType, data: { ...edge.data, edgeType } }
                  : edge
              )
            );
          }}
          onDeleteEdge={(edgeId: string) => {
            setEdges((eds) => eds.filter(edge => edge.id !== edgeId));
          }}
          onDuplicateEdge={(edge: Edge) => {
            const newEdge: Edge = {
              ...edge,
              id: `edge-${Date.now()}`,
              data: {
                ...edge.data,
                label: edge.data?.label ? `${edge.data.label} (копия)` : ''
              }
            };
            setEdges((eds) => [...eds, newEdge]);
          }}
        />
      )}

    </div>
  );
};

export default IntegratedEditor;