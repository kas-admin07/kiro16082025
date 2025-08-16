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

// Прямая интеграция всех модулей
import BidirectionalEdge from '../BidirectionalEdge/BidirectionalEdge';
import { useColorZones } from '../ColorZones/useColorZones';
import MultiNode from '../MultiNode/MultiNode';
import { UnifiedNodePanel } from '../UnifiedNodePanel';
import { PropertyModal } from '../PropertyModal';
import { useCanvasLogger } from '../CanvasLogger/useCanvasLogger';
import { NodeContextMenu, EdgeContextMenu, useContextMenu } from '../ContextMenus';
import { MigrationStatus } from '../MigrationStatus';

// Типы для встроенных функций модулей
import { ButtonLayoutType } from '../ButtonLayout/types';
import { ColorZone } from '../ColorZones/types';

// Миграция данных модулей
import { useModuleDataMigration } from '../../../hooks/useModuleDataMigration';

import 'reactflow/dist/style.css';
import styles from './SimplifiedEditor.module.css';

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

export interface SimplifiedEditorProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  onSave?: (data: any) => void;
  className?: string;
  // Новые опции для управления функциями
  enableColorZones?: boolean;
  enableEdgeLabels?: boolean;
  enableMultiNodes?: boolean;
  enableCanvasLogger?: boolean;
  // Данные для миграции из старого формата
  legacyModuleData?: any;
  onMigrationComplete?: (migratedData: any) => void;
}

interface SimplifiedEditorState {
  // Основные данные
  nodes: Node[];
  edges: Edge[];
  
  // Функции модулей (встроенные)
  colorZones: ColorZone[];
  edgeLabels: Record<string, string>;
  expandedNodes: Set<string>;
  buttonLayouts: Record<string, ButtonLayoutType>;
  
  // UI состояние
  selectedNodes: string[];
  selectedEdges: string[];
  
  // Настройки (упрощенные)
  settings: {
    showColorZones: boolean;
    showEdgeLabels: boolean;
    enableMultiNodes: boolean;
    debugMode: boolean;
  };
}

const SimplifiedEditor: React.FC<SimplifiedEditorProps> = ({
  initialNodes = [],
  initialEdges = [],
  onNodesChange,
  onEdgesChange,
  className,
  enableColorZones = true,
  enableEdgeLabels = true,
  enableMultiNodes = true,
  enableCanvasLogger = false,
  legacyModuleData,
  onMigrationComplete
}) => {
  // Хук для миграции данных модулей
  const { migrationState, migrateData, resetMigrationState } = useModuleDataMigration();

  // Встроенное состояние модулей (без ModuleManager)
  const [editorState, setEditorState] = useState<SimplifiedEditorState>({
    nodes: initialNodes,
    edges: initialEdges,
    colorZones: [],
    edgeLabels: {},
    expandedNodes: new Set(),
    buttonLayouts: {},
    selectedNodes: [],
    selectedEdges: [],
    settings: {
      showColorZones: enableColorZones,
      showEdgeLabels: enableEdgeLabels,
      enableMultiNodes: enableMultiNodes,
      debugMode: enableCanvasLogger
    }
  });

  // ReactFlow состояние
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);
  
  // Состояние для модального окна свойств
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [selectedNodeForModal, setSelectedNodeForModal] = useState<Node | null>(null);

  // Состояние для контекстного меню
  const { contextMenuState, hideMenu, handleContextMenu } = useContextMenu();

  // Инициализация модулей
  const { log } = useCanvasLogger();
  const { zones, createZone, updateZone, deleteZone } = useColorZones(nodes);
  
  // Ссылка на ReactFlow для drag & drop
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

  // Встроенные функции модулей (прямая интеграция)
  const moduleFunctions = useMemo(() => ({
    // Цветовые зоны
    createColorZone: (nodeIds: string[], color: string, name?: string) => {
      if (!enableColorZones) return;
      const newZone: ColorZone = {
        id: `zone-${Date.now()}`,
        name: name || `Зона ${editorState.colorZones.length + 1}`,
        color,
        backgroundColor: `${color}20`, // Добавляем прозрачность
        nodeIds,
        position: { x: 0, y: 0 },
        size: { width: 200, height: 150 },
        created: new Date(),
        updated: new Date()
      };
      setEditorState(prev => ({
        ...prev,
        colorZones: [...prev.colorZones, newZone]
      }));
      log('COLOR_ZONE_CREATE', `Создана цветовая зона: ${newZone.name}`, { metadata: { zoneId: newZone.id } });
    },

    updateColorZone: (zoneId: string, updates: Partial<ColorZone>) => {
      if (!enableColorZones) return;
      setEditorState(prev => ({
        ...prev,
        colorZones: prev.colorZones.map(zone => 
          zone.id === zoneId ? { ...zone, ...updates } : zone
        )
      }));
      log('COLOR_ZONE_UPDATE', `Обновлена цветовая зона: ${zoneId}`, { metadata: { zoneId, updates } });
    },

    deleteColorZone: (zoneId: string) => {
      if (!enableColorZones) return;
      setEditorState(prev => ({
        ...prev,
        colorZones: prev.colorZones.filter(zone => zone.id !== zoneId)
      }));
      log('COLOR_ZONE_DELETE', `Удалена цветовая зона: ${zoneId}`, { metadata: { zoneId } });
    },
    
    // Подписи стрелок
    setEdgeLabel: (edgeId: string, label: string) => {
      if (!enableEdgeLabels) return;
      setEditorState(prev => ({
        ...prev,
        edgeLabels: { ...prev.edgeLabels, [edgeId]: label }
      }));
      log('EDGE_LABEL_UPDATE', `Обновлена подпись стрелки: ${edgeId}`, { metadata: { edgeId, label } });
    },

    getEdgeLabel: (edgeId: string) => {
      return editorState.edgeLabels[edgeId] || '';
    },
    
    // Мульти-узлы
    toggleNodeExpansion: (nodeId: string) => {
      if (!enableMultiNodes) return;
      setEditorState(prev => {
        const newExpandedNodes = new Set(prev.expandedNodes);
        if (newExpandedNodes.has(nodeId)) {
          newExpandedNodes.delete(nodeId);
        } else {
          newExpandedNodes.add(nodeId);
        }
        return { ...prev, expandedNodes: newExpandedNodes };
      });
      log('MULTI_NODE_TOGGLE', `Переключен мульти-узел: ${nodeId}`, { nodeId });
    },

    isNodeExpanded: (nodeId: string) => {
      return editorState.expandedNodes.has(nodeId);
    },

    // Кнопки узлов
    setNodeButtonLayout: (nodeId: string, layout: ButtonLayoutType) => {
      setEditorState(prev => ({
        ...prev,
        buttonLayouts: { ...prev.buttonLayouts, [nodeId]: layout }
      }));
      log('BUTTON_LAYOUT_UPDATE', `Обновлен layout кнопок: ${nodeId}`, { nodeId, metadata: { layout } });
    },

    getNodeButtonLayout: (nodeId: string) => {
      return editorState.buttonLayouts[nodeId] || 'bottom';
    },
    
    // Логирование (опционально)
    log: (action: any, message: string, data?: any) => {
      if (enableCanvasLogger) {
        log(action, message, data);
      }
    }
  }), [enableColorZones, enableEdgeLabels, enableMultiNodes, enableCanvasLogger, editorState, log]);
  
  // Миграция данных модулей при инициализации
  useEffect(() => {
    const initializeWithMigration = async () => {
      if (legacyModuleData) {
        console.log('SimplifiedEditor: Обнаружены данные для миграции, начинаем миграцию...');
        
        try {
          // Мигрируем данные модулей
          const migratedModuleData = await migrateData(legacyModuleData, initialNodes, initialEdges);
          
          // Обновляем состояние с мигрированными данными
          setEditorState(prev => ({
            ...prev,
            nodes: initialNodes,
            edges: initialEdges,
            colorZones: migratedModuleData.colorZones,
            edgeLabels: migratedModuleData.edgeLabels,
            expandedNodes: migratedModuleData.expandedNodes,
            buttonLayouts: migratedModuleData.buttonLayouts
          }));

          // Уведомляем родительский компонент о завершении миграции
          if (onMigrationComplete) {
            onMigrationComplete({
              moduleData: migratedModuleData,
              stats: migrationState.stats
            });
          }

          console.log('SimplifiedEditor: Миграция данных модулей завершена успешно');
        } catch (error) {
          console.error('SimplifiedEditor: Ошибка миграции данных модулей:', error);
        }
      } else {
        // Обычная инициализация без миграции
        setEditorState(prev => ({
          ...prev,
          nodes: initialNodes,
          edges: initialEdges
        }));
      }

      // Устанавливаем узлы и стрелки в ReactFlow
      if (initialNodes.length > 0 || initialEdges.length > 0) {
        setNodes(initialNodes);
        setEdges(initialEdges);
        console.log(`SimplifiedEditor: Загружены ${initialNodes.length} узлов и ${initialEdges.length} стрелок`);
      }
    };

    initializeWithMigration();
  }, [initialNodes, initialEdges, legacyModuleData, migrateData, onMigrationComplete, migrationState.stats, setNodes, setEdges]);

  // Синхронизация с внешними обработчиками при изменении узлов
  useEffect(() => {
    onNodesChange?.(nodes);
    setEditorState(prev => ({ ...prev, nodes }));
  }, [nodes, onNodesChange]);

  // Синхронизация с внешними обработчиками при изменении стрелок
  useEffect(() => {
    onEdgesChange?.(edges);
    setEditorState(prev => ({ ...prev, edges }));
  }, [edges, onEdgesChange]);

  // Синхронизация цветных зон
  useEffect(() => {
    if (enableColorZones && zones) {
      setEditorState(prev => ({ ...prev, colorZones: zones }));
    }
  }, [zones, enableColorZones]);

  // Обработчики изменений узлов
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChangeInternal(changes);
    
    // Обновляем позиции цветовых зон при перемещении узлов
    const hasPositionChanges = changes.some(change => 
      change.type === 'position' && change.dragging === false
    );
    
    if (hasPositionChanges && enableColorZones) {
      // Обновляем позиции зон с небольшой задержкой для лучшей производительности
      setTimeout(() => {
        setEditorState(prev => ({
          ...prev,
          colorZones: prev.colorZones.map(zone => {
            const zoneNodes = nodes.filter(node => zone.nodeIds.includes(node.id));
            if (zoneNodes.length === 0) return zone;
            
            // Вычисляем новые границы зоны
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            
            zoneNodes.forEach(node => {
              const nodeWidth = node.width || 150;
              const nodeHeight = node.height || 40;
              
              minX = Math.min(minX, node.position.x);
              minY = Math.min(minY, node.position.y);
              maxX = Math.max(maxX, node.position.x + nodeWidth);
              maxY = Math.max(maxY, node.position.y + nodeHeight);
            });
            
            const padding = 20;
            
            return {
              ...zone,
              position: {
                x: minX - padding,
                y: minY - padding
              },
              size: {
                width: maxX - minX + padding * 2,
                height: maxY - minY + padding * 2
              },
              updated: new Date()
            };
          })
        }));
      }, 100);
    }
    
    // Логирование изменений
    changes.forEach(change => {
      if (change.type === 'add') {
        moduleFunctions.log('NODE_ADD', `Узел добавлен: ${change.item.id}`, { nodeId: change.item.id });
      } else if (change.type === 'remove') {
        moduleFunctions.log('NODE_DELETE', `Узел удален: ${change.id}`, { nodeId: change.id });
      } else if (change.type === 'position' && change.dragging === false) {
        moduleFunctions.log('NODE_MOVE', `Узел перемещен: ${change.id}`, { nodeId: change.id });
      }
    });
  }, [onNodesChangeInternal, moduleFunctions, enableColorZones, nodes]);

  // Обработчики изменений стрелок
  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    onEdgesChangeInternal(changes);
    
    // Логирование изменений
    changes.forEach(change => {
      if (change.type === 'add') {
        moduleFunctions.log('CONNECTION_CREATE', `Стрелка добавлена: ${change.item.id}`, { metadata: { edgeId: change.item.id } });
      } else if (change.type === 'remove') {
        moduleFunctions.log('CONNECTION_DELETE', `Стрелка удалена: ${change.id}`, { metadata: { edgeId: change.id } });
      }
    });
  }, [onEdgesChangeInternal, moduleFunctions]);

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
    moduleFunctions.log('CONNECTION_CREATE', `Стрелка соединена: ${connection.source} -> ${connection.target}`, { 
      sourceNodeId: connection.source || undefined, 
      targetNodeId: connection.target || undefined 
    });
  }, [setEdges, moduleFunctions]);

  // Обработчик изменения метки стрелки
  const handleEdgeLabelChange = useCallback((edgeId: string, label: string) => {
    moduleFunctions.setEdgeLabel(edgeId, label);
    
    // Обновляем стрелку в ReactFlow
    setEdges((eds) =>
      eds.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...edge.data, label } }
          : edge
      )
    );
  }, [moduleFunctions, setEdges]);

  // Обработчик добавления узла
  const handleAddNode = useCallback((nodeType: string, position?: { x: number; y: number }) => {
    const newNode: Node = {
      id: `${nodeType}-${Date.now()}`,
      type: nodeType === 'multi-node' ? 'multiNode' : 'default',
      position: position || { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
      data: {
        label: nodeType === 'multi-node' ? 'Мульти-узел' : `${nodeType} узел`,
        nodeType: nodeType,
        isExpanded: true,
        onDataChange: (newData: any) => {
          setNodes((nds) => nds.map(n => n.id === newNode.id ? { ...n, data: newData } : n));
        }
      }
    };
    
    setNodes((nds) => [...nds, newNode]);
    moduleFunctions.log('NODE_ADD', `Узел добавлен: ${newNode.id}`, { nodeId: newNode.id });
  }, [setNodes, moduleFunctions]);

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
      moduleFunctions.log('DROP_FAILED', 'Неверные данные перетаскивания', { metadata: { dragData } });
      return;
    }

    let nodeType: string;
    try {
      // Пытаемся парсить JSON данные
      const parsedData = JSON.parse(dragData);
      nodeType = parsedData.type;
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
      moduleFunctions.log('DROP_SUCCESS', `Узел перетащен: ${nodeType}`, { metadata: { nodeType, position } });
    }
  }, [reactFlowInstance, handleAddNode, moduleFunctions]);

  // Обработчик выбора узлов
  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    // Закрываем контекстное меню при обычном клике
    hideMenu();
    
    // Открываем модальное окно свойств
    setSelectedNodeForModal(node);
    setIsPropertyModalOpen(true);
    
    moduleFunctions.log('NODE_SELECT', `Узел выбран: ${node.id}`, { nodeId: node.id });
  }, [moduleFunctions, hideMenu]);

  // Обработчик правого клика по узлам
  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
    handleContextMenu(event, node.id, 'node');
    moduleFunctions.log('NODE_CONTEXT_MENU', `Контекстное меню узла: ${node.id}`, { nodeId: node.id });
  }, [handleContextMenu, moduleFunctions]);

  // Обработчик выбора стрелок
  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    // Закрываем контекстное меню при обычном клике
    hideMenu();
    
    moduleFunctions.log('EDGE_SELECT', `Стрелка выбрана: ${edge.id}`, { metadata: { edgeId: edge.id } });
  }, [moduleFunctions, hideMenu]);

  // Обработчик двойного клика по стрелкам для инлайн редактирования
  const onEdgeDoubleClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.stopPropagation();
    
    // Активируем режим редактирования подписи стрелки
    // Это будет обработано в EditableEdgeLabel компоненте
    moduleFunctions.log('EDGE_DOUBLE_CLICK', `Двойной клик по стрелке для редактирования: ${edge.id}`, { 
      metadata: { edgeId: edge.id } 
    });
  }, [moduleFunctions]);

  // Обработчик правого клика по стрелкам
  const onEdgeContextMenu = useCallback((event: React.MouseEvent, edge: Edge) => {
    handleContextMenu(event, edge.id, 'edge');
    moduleFunctions.log('EDGE_CONTEXT_MENU', `Контекстное меню стрелки: ${edge.id}`, { metadata: { edgeId: edge.id } });
  }, [handleContextMenu, moduleFunctions]);

  // Обработчик клика по панели (сброс выделения)
  const onPaneClick = useCallback(() => {
    // Закрываем модальное окно при клике на пустую область
    setIsPropertyModalOpen(false);
    setSelectedNodeForModal(null);
    
    // Закрываем контекстное меню
    hideMenu();
  }, [hideMenu]);

  // Обработчик обновления узла
  const handleNodeUpdate = useCallback((nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      )
    );
    moduleFunctions.log('NODE_UPDATE', `Узел обновлен: ${nodeId}`, { nodeId, metadata: { data } });
  }, [setNodes, moduleFunctions]);

  // Обработчики модального окна свойств
  const handlePropertyModalClose = useCallback(() => {
    setIsPropertyModalOpen(false);
    setSelectedNodeForModal(null);
  }, []);

  const handlePropertyModalSave = useCallback((nodeId: string, data: any) => {
    handleNodeUpdate(nodeId, data);
  }, [handleNodeUpdate]);

  // Обработчики контекстного меню
  const handleAddToColorZone = useCallback((nodeId: string, color: string, zoneName?: string) => {
    if (!enableColorZones) return;
    
    // Создаем новую зону или добавляем в существующую
    const existingZone = zones.find(zone => zone.color === color);
    if (existingZone) {
      // Добавляем узел в существующую зону
      updateZone(existingZone.id, {
        nodeIds: [...existingZone.nodeIds, nodeId]
      });
    } else {
      // Создаем новую зону
      createZone([nodeId], color, zoneName);
    }
    
    moduleFunctions.log('COLOR_ZONE_ADD_NODE', `Узел ${nodeId} добавлен в цветовую зону`, { 
      nodeId, 
      metadata: { color, zoneName } 
    });
  }, [enableColorZones, zones, updateZone, createZone, moduleFunctions]);

  const handleRemoveFromColorZone = useCallback((nodeId: string) => {
    if (!enableColorZones) return;
    
    // Находим зону с этим узлом и удаляем узел из неё
    const zone = zones.find(zone => zone.nodeIds.includes(nodeId));
    if (zone) {
      const newNodeIds = zone.nodeIds.filter(id => id !== nodeId);
      if (newNodeIds.length === 0) {
        // Удаляем зону, если в ней не осталось узлов
        deleteZone(zone.id);
      } else {
        // Обновляем зону без этого узла
        updateZone(zone.id, { nodeIds: newNodeIds });
      }
    }
    
    moduleFunctions.log('COLOR_ZONE_REMOVE_NODE', `Узел ${nodeId} удален из цветовой зоны`, { 
      nodeId 
    });
  }, [enableColorZones, zones, updateZone, deleteZone, moduleFunctions]);

  const handleCopyNode = useCallback((node: Node) => {
    // Копируем узел в буфер обмена (упрощенная реализация)
    const nodeData = JSON.stringify({
      type: node.type,
      data: node.data,
      position: node.position
    });
    
    navigator.clipboard.writeText(nodeData).then(() => {
      moduleFunctions.log('NODE_COPY', `Узел скопирован: ${node.id}`, { nodeId: node.id });
    }).catch(() => {
      console.warn('Не удалось скопировать узел в буфер обмена');
    });
  }, [moduleFunctions]);

  const handleDeleteNode = useCallback((nodeId: string) => {
    // Удаляем узел из состояния
    setNodes((nds) => nds.filter(node => node.id !== nodeId));
    
    // Удаляем все связанные стрелки
    setEdges((eds) => eds.filter(edge => 
      edge.source !== nodeId && edge.target !== nodeId
    ));
    
    // Удаляем узел из всех цветовых зон
    handleRemoveFromColorZone(nodeId);
    
    moduleFunctions.log('NODE_DELETE', `Узел удален: ${nodeId}`, { nodeId });
  }, [setNodes, setEdges, handleRemoveFromColorZone, moduleFunctions]);

  const handleDuplicateNode = useCallback((node: Node) => {
    const newNode: Node = {
      ...node,
      id: `${node.type}-${Date.now()}`,
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50
      },
      data: {
        ...node.data,
        label: `${node.data?.label || node.type} (копия)`
      }
    };
    
    setNodes((nds) => [...nds, newNode]);
    moduleFunctions.log('NODE_DUPLICATE', `Узел дублирован: ${node.id} -> ${newNode.id}`, { 
      nodeId: node.id,
      metadata: { newNodeId: newNode.id }
    });
  }, [setNodes, moduleFunctions]);

  // Обработчики контекстного меню для стрелок
  const handleAddEdgeLabel = useCallback((edgeId: string, label: string) => {
    if (!enableEdgeLabels) return;
    
    moduleFunctions.setEdgeLabel(edgeId, label);
    
    // Обновляем стрелку в ReactFlow
    setEdges((eds) =>
      eds.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...edge.data, label } }
          : edge
      )
    );
    
    moduleFunctions.log('EDGE_LABEL_ADD', `Добавлена подпись стрелки: ${edgeId}`, { 
      metadata: { edgeId, label } 
    });
  }, [enableEdgeLabels, moduleFunctions, setEdges]);

  const handleEditEdgeLabel = useCallback((edgeId: string) => {
    // Для редактирования подписи можно использовать двойной клик или отдельный режим
    // Пока просто логируем действие
    moduleFunctions.log('EDGE_LABEL_EDIT', `Редактирование подписи стрелки: ${edgeId}`, { 
      metadata: { edgeId } 
    });
  }, [moduleFunctions]);

  const handleRemoveEdgeLabel = useCallback((edgeId: string) => {
    if (!enableEdgeLabels) return;
    
    moduleFunctions.setEdgeLabel(edgeId, '');
    
    // Обновляем стрелку в ReactFlow
    setEdges((eds) =>
      eds.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...edge.data, label: '' } }
          : edge
      )
    );
    
    moduleFunctions.log('EDGE_LABEL_REMOVE', `Удалена подпись стрелки: ${edgeId}`, { 
      metadata: { edgeId } 
    });
  }, [enableEdgeLabels, moduleFunctions, setEdges]);

  const handleChangeEdgeType = useCallback((edgeId: string, edgeType: string) => {
    // Обновляем тип стрелки в ReactFlow
    setEdges((eds) =>
      eds.map((edge) =>
        edge.id === edgeId
          ? { ...edge, type: edgeType, data: { ...edge.data, edgeType } }
          : edge
      )
    );
    
    moduleFunctions.log('EDGE_TYPE_CHANGE', `Изменен тип стрелки: ${edgeId}`, { 
      metadata: { edgeId, edgeType } 
    });
  }, [setEdges, moduleFunctions]);

  const handleDeleteEdge = useCallback((edgeId: string) => {
    // Удаляем стрелку из состояния
    setEdges((eds) => eds.filter(edge => edge.id !== edgeId));
    
    moduleFunctions.log('EDGE_DELETE', `Стрелка удалена: ${edgeId}`, { 
      metadata: { edgeId } 
    });
  }, [setEdges, moduleFunctions]);

  const handleDuplicateEdge = useCallback((edge: Edge) => {
    const newEdge: Edge = {
      ...edge,
      id: `edge-${Date.now()}`,
      data: {
        ...edge.data,
        label: edge.data?.label ? `${edge.data.label} (копия)` : ''
      }
    };
    
    setEdges((eds) => [...eds, newEdge]);
    moduleFunctions.log('EDGE_DUPLICATE', `Стрелка дублирована: ${edge.id} -> ${newEdge.id}`, { 
      metadata: { edgeId: edge.id, newEdgeId: newEdge.id }
    });
  }, [setEdges, moduleFunctions]);

  // Обработчики мульти-узлов
  const handleToggleMultiNode = useCallback((nodeId: string) => {
    if (!enableMultiNodes) return;
    
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    
    const isCurrentlyMultiNode = node.type === 'multiNode' || node.data?.isMultiNode;
    
    if (isCurrentlyMultiNode) {
      // Превращаем мульти-узел в обычный
      const updatedData = {
        ...node.data,
        isMultiNode: false,
        enableMultiNode: false
      };
      delete updatedData.multiNodeData;
      delete updatedData.children;
      delete updatedData.buttonLayout;
      
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId 
            ? { ...n, type: 'default', data: updatedData }
            : n
        )
      );
      
      moduleFunctions.log('MULTI_NODE_CONVERT_TO_NORMAL', `Мульти-узел превращен в обычный: ${nodeId}`, { 
        nodeId 
      });
    } else {
      // Превращаем обычный узел в мульти-узел
      const updatedData = {
        ...node.data,
        isMultiNode: true,
        enableMultiNode: true,
        multiNodeData: {
          id: nodeId,
          label: node.data?.label || node.type,
          isExpanded: true,
          children: [],
          buttonLayout: 'bottom'
        }
      };
      
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId 
            ? { ...n, type: 'multiNode', data: updatedData }
            : n
        )
      );
      
      moduleFunctions.log('MULTI_NODE_CONVERT_FROM_NORMAL', `Обычный узел превращен в мульти-узел: ${nodeId}`, { 
        nodeId 
      });
    }
  }, [enableMultiNodes, nodes, setNodes, moduleFunctions]);

  const handleConfigureMultiNode = useCallback((nodeId: string) => {
    // Открываем PropertyModal для настройки мульти-узла
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setSelectedNodeForModal(node);
      setIsPropertyModalOpen(true);
      
      moduleFunctions.log('MULTI_NODE_CONFIGURE', `Открыта настройка мульти-узла: ${nodeId}`, { 
        nodeId 
      });
    }
  }, [nodes, moduleFunctions]);

  // Типы узлов с интеграцией всех модулей
  const nodeTypesConfig = useMemo(() => ({
    default: (props: any) => (
      <div className={`${styles.node} ${props.selected ? styles.selected : ''}`} style={{ position: 'relative' }}>
        <div className={styles.nodeHeader}>{props.data?.label || props.type}</div>
        <div className={styles.nodeContent}>
          {props.data?.description || 'Узел редактора'}
        </div>
        
        {/* Кнопка "+" для превращения в мульти-узел */}
        {enableMultiNodes && !props.data?.isMultiNode && (
          <button
            className={styles.multiNodeExpander}
            onClick={(e) => {
              e.stopPropagation();
              // Превращаем узел в мульти-узел
              const updatedData = {
                ...props.data,
                isMultiNode: true,
                enableMultiNode: true,
                multiNodeData: {
                  id: props.id,
                  label: props.data?.label || props.type,
                  isExpanded: true,
                  children: [],
                  buttonLayout: 'bottom'
                }
              };
              
              // Обновляем узел
              setNodes((nds) =>
                nds.map((node) =>
                  node.id === props.id 
                    ? { ...node, type: 'multiNode', data: updatedData }
                    : node
                )
              );
              
              moduleFunctions.log('MULTI_NODE_CONVERT', `Узел превращен в мульти-узел: ${props.id}`, { 
                nodeId: props.id 
              });
            }}
            title="Превратить в мульти-узел"
            aria-label="Превратить в мульти-узел"
          >
            +
          </button>
        )}
      </div>
    ),
    multiNode: (props: any) => (
      <MultiNode
        {...props}
        data={{
          ...props.data,
          isExpanded: moduleFunctions.isNodeExpanded(props.id),
          buttonLayout: moduleFunctions.getNodeButtonLayout(props.id)
        }}
        onDataChange={(newData: any) => {
          // Обновляем данные мульти-узла
          setNodes((nds) =>
            nds.map((node) =>
              node.id === props.id ? { ...node, data: newData } : node
            )
          );
        }}
      />
    )
  }), [moduleFunctions, enableMultiNodes, setNodes]);

  // Типы стрелок с интеграцией
  const edgeTypesConfig = useMemo(() => ({
    default: (props: any) => (
      <BidirectionalEdge
        {...props}
        data={{
          ...props.data,
          edgeType: props.data?.edgeType || 'normal',
          label: moduleFunctions.getEdgeLabel(props.id)
        }}
        onLabelChange={(edgeId: string, newLabel: string) => handleEdgeLabelChange(edgeId, newLabel)}
      />
    ),
    bidirectional: (props: any) => (
      <BidirectionalEdge
        {...props}
        data={{
          ...props.data,
          edgeType: props.data?.edgeType || 'bidirectional',
          label: moduleFunctions.getEdgeLabel(props.id)
        }}
        onLabelChange={(edgeId: string, newLabel: string) => handleEdgeLabelChange(edgeId, newLabel)}
      />
    )
  }), [moduleFunctions, handleEdgeLabelChange]);

  return (
    <div className={`${styles.editor} ${className || ''}`}>
      {/* Компонент статуса миграции данных */}
      <MigrationStatus
        isLoading={migrationState.isLoading}
        isCompleted={migrationState.isCompleted}
        hasError={migrationState.hasError}
        error={migrationState.error}
        stats={migrationState.stats}
        onReset={resetMigrationState}
        onHide={resetMigrationState}
      />

      {/* Упрощенная панель узлов (без поиска и сворачивания) */}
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
            onNodeContextMenu={onNodeContextMenu}
            onEdgeClick={onEdgeClick}
            onEdgeDoubleClick={onEdgeDoubleClick}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onInit={(instance) => {
              setReactFlowInstance(instance);
              console.log('ReactFlow инициализирован в SimplifiedEditor');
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

      {/* Визуальные индикаторы цветовых зон на канвасе */}
      {enableColorZones && zones.length > 0 && (
        <div className={styles.colorZonesOverlay}>
          {zones.map((zone) => (
            <div
              key={zone.id}
              className={styles.colorZoneIndicator}
              style={{
                position: 'absolute',
                left: zone.position.x,
                top: zone.position.y,
                width: zone.size.width,
                height: zone.size.height,
                backgroundColor: zone.backgroundColor,
                border: `2px solid ${zone.color}`,
                borderRadius: '8px',
                pointerEvents: 'none',
                zIndex: 0
              }}
            >
              <div className={styles.zoneLabel}>
                {zone.name}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модальное окно свойств узла (расширенное) */}
      <PropertyModal
        isOpen={isPropertyModalOpen}
        nodeId={selectedNodeForModal?.id || null}
        node={selectedNodeForModal}
        onClose={handlePropertyModalClose}
        onSave={handlePropertyModalSave}
        onNodeUpdate={handleNodeUpdate}
      />

      {/* Контекстное меню для узлов */}
      {contextMenuState.isVisible && contextMenuState.targetType === 'node' && (
        <NodeContextMenu
          node={nodes.find(n => n.id === contextMenuState.targetId)!}
          position={contextMenuState.position}
          isVisible={contextMenuState.isVisible}
          onClose={hideMenu}
          onAddToColorZone={handleAddToColorZone}
          onRemoveFromColorZone={handleRemoveFromColorZone}
          onCopyNode={handleCopyNode}
          onDeleteNode={handleDeleteNode}
          onDuplicateNode={handleDuplicateNode}
          onToggleMultiNode={handleToggleMultiNode}
          onConfigureMultiNode={handleConfigureMultiNode}
          existingZones={zones}
        />
      )}

      {/* Контекстное меню для стрелок */}
      {contextMenuState.isVisible && contextMenuState.targetType === 'edge' && (
        <EdgeContextMenu
          edge={edges.find(e => e.id === contextMenuState.targetId)!}
          position={contextMenuState.position}
          isVisible={contextMenuState.isVisible}
          onClose={hideMenu}
          onAddLabel={handleAddEdgeLabel}
          onEditLabel={handleEditEdgeLabel}
          onRemoveLabel={handleRemoveEdgeLabel}
          onChangeEdgeType={handleChangeEdgeType}
          onDeleteEdge={handleDeleteEdge}
          onDuplicateEdge={handleDuplicateEdge}
        />
      )}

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
          <span>Упрощенный редактор v2.0</span>
          <span>•</span>
          <span>Готов к работе</span>
        </div>
      </div>
    </div>
  );
};

export default SimplifiedEditor;