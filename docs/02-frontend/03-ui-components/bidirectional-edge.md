# BidirectionalEdge - Двунаправленные связи

*Статус: ✅ Активно используется*
*Зависимости: CanvasLogger*

## 📋 Описание

BidirectionalEdge - система двунаправленных стрелок с типами и метками для создания сложных логических связей между узлами в визуальном редакторе ботов.

## 🎯 Основная функциональность

### Возможности
- **Двунаправленные связи** - стрелки в обе стороны
- **Типизация связей** - различные типы отношений
- **Метки и подписи** - описание связей
- **Условная логика** - связи с условиями
- **Визуальная дифференциация** - разные стили для разных типов

### Типы связей
- **Conditional** - условные переходы (if/else)
- **Loop** - циклические связи (while/for)
- **Callback** - обратные вызовы
- **Parallel** - параллельные процессы
- **Sync** - синхронизация
- **Custom** - пользовательские типы

## 🔧 API компонента

### Основные интерфейсы
```typescript
// BidirectionalEdge - основной интерфейс
interface BidirectionalEdge {
  id: string;                    // Уникальный ID связи
  source: string;                // ID исходного узла
  target: string;                // ID целевого узла
  type: EdgeType;                // Тип связи
  label?: string;                // Подпись связи
  sourceLabel?: string;          // Подпись на исходной стороне
  targetLabel?: string;          // Подпись на целевой стороне
  condition?: EdgeCondition;     // Условие для связи
  style?: EdgeStyle;             // Стили отображения
  data?: Record<string, any>;    // Дополнительные данные
}

// EdgeType - типы связей
type EdgeType = 
  | 'conditional' 
  | 'loop' 
  | 'callback' 
  | 'parallel' 
  | 'sync' 
  | 'custom';

// EdgeCondition - условия для связей
interface EdgeCondition {
  type: 'expression' | 'variable' | 'function';
  value: string;
  operator?: 'equals' | 'not_equals' | 'greater' | 'less';
  compareValue?: any;
}

// EdgeStyle - стили связи
interface EdgeStyle {
  stroke?: string;               // Цвет линии
  strokeWidth?: number;          // Толщина линии
  strokeDasharray?: string;      // Пунктирная линия
  markerStart?: string;          // Маркер начала
  markerEnd?: string;            // Маркер конца
  animated?: boolean;            // Анимация
}
```

### Методы управления
```typescript
// Создание двунаправленной связи
const createBidirectionalEdge = (
  source: string, 
  target: string, 
  type: EdgeType = 'conditional'
): BidirectionalEdge => {
  return {
    id: `edge-${source}-${target}-${Date.now()}`,
    source,
    target,
    type,
    style: getDefaultStyleForType(type)
  };
};

// Установка типа связи
const setEdgeType = (edgeId: string, type: EdgeType) => {
  setEdges(edges => 
    edges.map(edge => 
      edge.id === edgeId 
        ? { 
            ...edge, 
            type, 
            style: { ...edge.style, ...getDefaultStyleForType(type) }
          }
        : edge
    )
  );
  
  // Логирование изменения
  canvasLogger.log({
    type: 'edge',
    action: 'setType',
    edgeId,
    newType: type,
    timestamp: Date.now()
  });
};

// Установка метки связи
const setEdgeLabel = (edgeId: string, label: string) => {
  setEdges(edges => 
    edges.map(edge => 
      edge.id === edgeId 
        ? { ...edge, label }
        : edge
    )
  );
};

// Установка условия
const setEdgeCondition = (edgeId: string, condition: EdgeCondition) => {
  setEdges(edges => 
    edges.map(edge => 
      edge.id === edgeId 
        ? { ...edge, condition }
        : edge
    )
  );
};
```

## 💡 Примеры использования

### Базовое создание связи
```typescript
import { BidirectionalEdge } from './BidirectionalEdge';

function EdgeEditor() {
  const [edges, setEdges] = useState<BidirectionalEdge[]>([]);
  
  const handleCreateEdge = (source: string, target: string) => {
    const newEdge = createBidirectionalEdge(source, target, 'conditional');
    setEdges([...edges, newEdge]);
  };
  
  const handleEdgeTypeChange = (edgeId: string, type: EdgeType) => {
    setEdgeType(edgeId, type);
  };
  
  return (
    <ReactFlow
      edges={edges}
      onConnect={({ source, target }) => handleCreateEdge(source, target)}
      edgeTypes={{
        bidirectional: BidirectionalEdgeComponent
      }}
    />
  );
}
```

### Условные связи
```typescript
// Создание условной связи
const createConditionalEdge = (source: string, target: string, condition: string) => {
  const edge: BidirectionalEdge = {
    id: generateEdgeId(),
    source,
    target,
    type: 'conditional',
    label: condition,
    condition: {
      type: 'expression',
      value: condition
    },
    style: {
      stroke: '#f59e0b',
      strokeWidth: 2,
      markerEnd: 'arrowclosed',
      markerStart: 'arrowclosed'
    }
  };
  
  return edge;
};

// Пример использования
const yesEdge = createConditionalEdge('question1', 'action1', 'Да');
const noEdge = createConditionalEdge('question1', 'action2', 'Нет');
```

### Циклические связи
```typescript
// Создание цикла
const createLoopEdge = (source: string, target: string, loopCondition: string) => {
  const edge: BidirectionalEdge = {
    id: generateEdgeId(),
    source,
    target,
    type: 'loop',
    label: `Повторить: ${loopCondition}`,
    condition: {
      type: 'expression',
      value: loopCondition
    },
    style: {
      stroke: '#8b5cf6',
      strokeWidth: 2,
      strokeDasharray: '5,5',
      animated: true,
      markerEnd: 'arrowclosed',
      markerStart: 'circle'
    }
  };
  
  return edge;
};
```

### Параллельные процессы
```typescript
// Создание параллельных связей
const createParallelEdges = (source: string, targets: string[]) => {
  return targets.map(target => ({
    id: `parallel-${source}-${target}`,
    source,
    target,
    type: 'parallel' as EdgeType,
    label: 'Параллельно',
    style: {
      stroke: '#10b981',
      strokeWidth: 3,
      markerEnd: 'arrowclosed'
    }
  }));
};
```

## 🎨 Стилизация

### Предустановленные стили
```typescript
const EDGE_STYLES: Record<EdgeType, EdgeStyle> = {
  conditional: {
    stroke: '#f59e0b',
    strokeWidth: 2,
    markerEnd: 'arrowclosed',
    markerStart: 'arrowclosed'
  },
  loop: {
    stroke: '#8b5cf6',
    strokeWidth: 2,
    strokeDasharray: '5,5',
    animated: true,
    markerEnd: 'arrowclosed',
    markerStart: 'circle'
  },
  callback: {
    stroke: '#ef4444',
    strokeWidth: 2,
    strokeDasharray: '10,5',
    markerEnd: 'arrowclosed',
    markerStart: 'arrowopen'
  },
  parallel: {
    stroke: '#10b981',
    strokeWidth: 3,
    markerEnd: 'arrowclosed'
  },
  sync: {
    stroke: '#3b82f6',
    strokeWidth: 2,
    markerEnd: 'arrowclosed',
    markerStart: 'arrowclosed'
  },
  custom: {
    stroke: '#6b7280',
    strokeWidth: 2,
    markerEnd: 'arrowclosed'
  }
};
```

### CSS классы
```css
.bidirectional-edge {
  cursor: pointer;
  transition: all 0.2s ease;
}

.bidirectional-edge:hover {
  stroke-width: 3;
  filter: brightness(1.2);
}

.bidirectional-edge.selected {
  stroke-width: 4;
  filter: drop-shadow(0 0 6px currentColor);
}

.edge-label {
  font-size: 12px;
  font-weight: 500;
  fill: #374151;
  text-anchor: middle;
  dominant-baseline: middle;
  pointer-events: none;
}

.edge-label.conditional {
  fill: #f59e0b;
}

.edge-label.loop {
  fill: #8b5cf6;
}

.edge-label.callback {
  fill: #ef4444;
}

.edge-label.parallel {
  fill: #10b981;
}

.edge-label.sync {
  fill: #3b82f6;
}
```

## 🔗 Интеграция с модулями

### ModuleManager
```typescript
// Состояние в ModuleManager
interface ModuleState {
  bidirectionalEdges: {
    edges: BidirectionalEdge[];
    selectedEdge: string | null;
    edgeTypes: Record<string, EdgeType>;
    edgeLabels: Record<string, string>;
  };
}

// Конфигурация модуля
interface ModuleConfig {
  enableBidirectionalEdges: boolean;
  allowCustomTypes: boolean;
  maxEdgesPerNode: number;
  enableAnimations: boolean;
}
```

### CanvasLogger интеграция
```typescript
// Логирование действий с связями
const logEdgeAction = (action: string, edgeId: string, details?: any) => {
  canvasLogger.log({
    type: 'bidirectional-edge',
    action,
    edgeId,
    timestamp: Date.now(),
    details
  });
};

// Примеры логирования
logEdgeAction('create', edge.id, { source, target, type });
logEdgeAction('updateType', edge.id, { oldType, newType });
logEdgeAction('setCondition', edge.id, { condition });
logEdgeAction('delete', edge.id);
```

### Интеграция с ReactFlow
```typescript
// Кастомный компонент связи
const BidirectionalEdgeComponent = ({ 
  id, 
  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  data 
}: EdgeProps) => {
  const edge = data as BidirectionalEdge;
  
  return (
    <g className={`bidirectional-edge ${edge.type}`}>
      {/* Основная линия */}
      <path
        d={`M${sourceX},${sourceY} L${targetX},${targetY}`}
        stroke={edge.style?.stroke}
        strokeWidth={edge.style?.strokeWidth}
        strokeDasharray={edge.style?.strokeDasharray}
        markerEnd={`url(#${edge.style?.markerEnd})`}
        markerStart={`url(#${edge.style?.markerStart})`}
      />
      
      {/* Метка */}
      {edge.label && (
        <text
          x={(sourceX + targetX) / 2}
          y={(sourceY + targetY) / 2}
          className={`edge-label ${edge.type}`}
        >
          {edge.label}
        </text>
      )}
    </g>
  );
};
```

## 🛠️ Инструменты редактирования

### Панель свойств связи
```typescript
function EdgePropertiesPanel({ edge, onUpdate }: {
  edge: BidirectionalEdge;
  onUpdate: (updates: Partial<BidirectionalEdge>) => void;
}) {
  return (
    <div className="edge-properties">
      {/* Тип связи */}
      <div className="property-group">
        <label>Тип связи:</label>
        <select 
          value={edge.type} 
          onChange={(e) => onUpdate({ type: e.target.value as EdgeType })}
        >
          <option value="conditional">Условная</option>
          <option value="loop">Цикл</option>
          <option value="callback">Обратный вызов</option>
          <option value="parallel">Параллельная</option>
          <option value="sync">Синхронизация</option>
          <option value="custom">Пользовательская</option>
        </select>
      </div>
      
      {/* Метка */}
      <div className="property-group">
        <label>Метка:</label>
        <input 
          type="text" 
          value={edge.label || ''}
          onChange={(e) => onUpdate({ label: e.target.value })}
          placeholder="Описание связи"
        />
      </div>
      
      {/* Условие (для условных связей) */}
      {edge.type === 'conditional' && (
        <div className="property-group">
          <label>Условие:</label>
          <input 
            type="text" 
            value={edge.condition?.value || ''}
            onChange={(e) => onUpdate({ 
              condition: { 
                type: 'expression', 
                value: e.target.value 
              }
            })}
            placeholder="например: user.age > 18"
          />
        </div>
      )}
      
      {/* Стили */}
      <div className="property-group">
        <label>Цвет:</label>
        <input 
          type="color" 
          value={edge.style?.stroke || '#000000'}
          onChange={(e) => onUpdate({ 
            style: { ...edge.style, stroke: e.target.value }
          })}
        />
      </div>
    </div>
  );
}
```

### Контекстное меню
```typescript
function EdgeContextMenu({ edge, onEdit, onDelete, onDuplicate }: {
  edge: BidirectionalEdge;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}) {
  return (
    <div className="edge-context-menu">
      <button onClick={() => onEdit(edge.id)}>
        ✏️ Редактировать
      </button>
      <button onClick={() => onDuplicate(edge.id)}>
        📋 Дублировать
      </button>
      <hr />
      <button onClick={() => onDelete(edge.id)} className="danger">
        🗑️ Удалить
      </button>
    </div>
  );
}
```

## 📊 Валидация и анализ

### Проверка связей
```typescript
const validateEdges = (edges: BidirectionalEdge[], nodes: Node[]) => {
  const issues: string[] = [];
  
  edges.forEach(edge => {
    // Проверка существования узлов
    const sourceExists = nodes.some(n => n.id === edge.source);
    const targetExists = nodes.some(n => n.id === edge.target);
    
    if (!sourceExists) {
      issues.push(`Связь ${edge.id}: исходный узел ${edge.source} не найден`);
    }
    
    if (!targetExists) {
      issues.push(`Связь ${edge.id}: целевой узел ${edge.target} не найден`);
    }
    
    // Проверка циклических ссылок
    if (edge.source === edge.target) {
      issues.push(`Связь ${edge.id}: самозацикливание`);
    }
    
    // Проверка условий
    if (edge.type === 'conditional' && !edge.condition?.value) {
      issues.push(`Связь ${edge.id}: отсутствует условие для условной связи`);
    }
  });
  
  return {
    isValid: issues.length === 0,
    issues
  };
};
```

### Анализ потоков
```typescript
const analyzeFlows = (edges: BidirectionalEdge[]) => {
  const flows = {
    conditional: edges.filter(e => e.type === 'conditional').length,
    loops: edges.filter(e => e.type === 'loop').length,
    callbacks: edges.filter(e => e.type === 'callback').length,
    parallel: edges.filter(e => e.type === 'parallel').length,
    deadEnds: findDeadEnds(edges),
    cycles: findCycles(edges)
  };
  
  return flows;
};
```

## 🧪 Тестирование

### Unit тесты
```typescript
describe('BidirectionalEdge', () => {
  test('создает связь с правильными параметрами', () => {
    const edge = createBidirectionalEdge('node1', 'node2', 'conditional');
    
    expect(edge.source).toBe('node1');
    expect(edge.target).toBe('node2');
    expect(edge.type).toBe('conditional');
    expect(edge.id).toBeDefined();
  });
  
  test('устанавливает тип связи', () => {
    const edges = [createBidirectionalEdge('node1', 'node2')];
    const setEdges = jest.fn();
    
    setEdgeType('edge1', 'loop');
    
    expect(setEdges).toHaveBeenCalled();
  });
  
  test('валидирует связи', () => {
    const edges = [
      { id: 'edge1', source: 'node1', target: 'node2', type: 'conditional' }
    ];
    const nodes = [
      { id: 'node1' },
      { id: 'node2' }
    ];
    
    const validation = validateEdges(edges, nodes);
    expect(validation.isValid).toBe(true);
  });
});
```

## 🚀 Планы развития

### Ближайшие улучшения
- **Умные связи** - автоматическое определение типа
- **Групповые операции** - массовое редактирование
- **Шаблоны связей** - предустановленные конфигурации
- **Экспорт диаграмм** - сохранение в различных форматах

### Долгосрочные планы
- **3D связи** - объемное представление потоков
- **Анимированные потоки** - визуализация выполнения
- **AI анализ** - автоматическая оптимизация связей
- **Интерактивная отладка** - пошаговое выполнение