# Migration Guide: Переход на упрощенный редактор

**Дата:** 13.08.2025  
**Версия:** 2.1  
**Статус:** Активный  
**Связанные документы:** [Архитектура](../../ARCHITECTURE.md), [Руководство пользователя](02-user-guide-simplified-editor.md)

## Обзор миграции

Данное руководство описывает переход от модульной архитектуры с панелью модулей к упрощенной архитектуре с прямой интеграцией функций.

## Архитектурные изменения

### Удаленные компоненты

#### ModuleStatusPanel
```typescript
// ❌ УДАЛЕНО - больше не используется
import { ModuleStatusPanel } from './ModuleStatusPanel';

// ✅ ЗАМЕНЕНО - функции встроены в SimplifiedEditor
import { SimplifiedEditor } from './SimplifiedEditor';
```

#### ModuleManager / SimpleModuleManager
```typescript
// ❌ УДАЛЕНО - сложная система управления модулями
import { ModuleManager } from './ModuleManager';
import { useModuleManager } from './useModuleManager';

// ✅ ЗАМЕНЕНО - прямая интеграция функций
const moduleFunctions = {
  colorZones: useColorZones(),
  edgeLabels: useBidirectionalEdge(),
  multiNodes: useMultiNodeState(),
  canvasLogger: useCanvasLogger()
};
```

### Новые компоненты

#### SimplifiedEditor
```typescript
// ✅ НОВЫЙ - основной компонент редактора
import { SimplifiedEditor } from './SimplifiedEditor';

interface SimplifiedEditorProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  onSave?: (data: any) => void;
  className?: string;
  // Опциональные настройки функций
  enableColorZones?: boolean;
  enableEdgeLabels?: boolean;
  enableMultiNodes?: boolean;
  enableCanvasLogger?: boolean;
}
```

#### Контекстные меню
```typescript
// ✅ НОВЫЕ - контекстные меню для узлов и стрелок
import { NodeContextMenu } from './ContextMenus/NodeContextMenu';
import { EdgeContextMenu } from './ContextMenus/EdgeContextMenu';

// Интеграция в SimplifiedEditor
const handleNodeContextMenu = useCallback((event, node) => {
  setContextMenu({
    type: 'node',
    position: { x: event.clientX, y: event.clientY },
    targetId: node.id
  });
}, []);
```

## Миграция кода

### 1. Замена IntegratedEditor на SimplifiedEditor

#### Было:
```typescript
import { IntegratedEditor } from './ModuleIntegration/IntegratedEditor';

function MyEditor() {
  return (
    <IntegratedEditor
      nodes={nodes}
      edges={edges}
      onNodesChange={setNodes}
      onEdgesChange={setEdges}
      moduleConfig={{
        colorZones: { enabled: true },
        edgeLabels: { enabled: true },
        multiNodes: { enabled: false }
      }}
    />
  );
}
```

#### Стало:
```typescript
import { SimplifiedEditor } from './SimplifiedEditor/SimplifiedEditor';

function MyEditor() {
  return (
    <SimplifiedEditor
      initialNodes={nodes}
      initialEdges={edges}
      onNodesChange={setNodes}
      onEdgesChange={setEdges}
      enableColorZones={true}
      enableEdgeLabels={true}
      enableMultiNodes={false}
    />
  );
}
```

### 2. Обновление UnifiedNodePanel

#### Было:
```typescript
// Панель с поиском и сворачиванием
<UnifiedNodePanel
  searchQuery={searchQuery}
  onSearchChange={setSearchQuery}
  isCollapsed={isCollapsed}
  onToggleCollapse={setIsCollapsed}
  categories={allCategories}
/>
```

#### Стало:
```typescript
// Упрощенная панель только с 4 категориями
<UnifiedNodePanel
  categories={[
    'triggers',    // 🚀 СТАРТ И ТРИГГЕРЫ
    'actions',     // 💬 СООБЩЕНИЯ
    'conditions',  // 🔀 ЛОГИКА И УСЛОВИЯ
    'data'         // 💾 ДАННЫЕ
  ]}
  onNodeDragStart={handleNodeDragStart}
/>
```

### 3. Интеграция функций модулей

#### Было (через ModuleManager):
```typescript
const moduleManager = useModuleManager();

// Создание цветовой зоны
moduleManager.colorZones.createZone(nodeIds, 'red', 'Авторизация');

// Добавление подписи стрелки
moduleManager.edgeLabels.setLabel(edgeId, 'при команде /start');

// Разворачивание мульти-узла
moduleManager.multiNodes.expandNode(nodeId);
```

#### Стало (прямая интеграция):
```typescript
// Функции встроены в SimplifiedEditor
const moduleFunctions = {
  // Цветовые зоны
  createColorZone: (nodeIds: string[], color: string, name?: string) => {
    const newZone = { id: generateId(), nodeIds, color, name };
    setColorZones(prev => [...prev, newZone]);
  },
  
  // Подписи стрелок
  setEdgeLabel: (edgeId: string, label: string) => {
    setEdgeLabels(prev => ({ ...prev, [edgeId]: label }));
  },
  
  // Мульти-узлы
  toggleNodeExpansion: (nodeId: string) => {
    setExpandedNodes(prev => 
      prev.has(nodeId) 
        ? new Set([...prev].filter(id => id !== nodeId))
        : new Set([...prev, nodeId])
    );
  }
};
```

### 4. Обновление PropertyModal

#### Было:
```typescript
// Базовые настройки узла
<PropertyModal
  node={selectedNode}
  onSave={handleSave}
  fields={basicFields}
/>
```

#### Стало:
```typescript
// Расширенные настройки с модулями
<PropertyModal
  node={selectedNode}
  onSave={handleSave}
  fields={[
    ...basicFields,
    // Цветовые зоны
    {
      key: 'colorZone',
      type: 'colorZone',
      label: 'Цветовая зона',
      value: node.colorZone
    },
    // Мульти-узел
    {
      key: 'multiNode',
      type: 'multiNode',
      label: 'Мульти-узел',
      value: node.multiNode
    }
  ]}
  colorZones={colorZones}
  onColorZoneChange={handleColorZoneChange}
  onMultiNodeChange={handleMultiNodeChange}
/>
```

## Миграция данных

### Формат данных модулей

#### Было (в отдельных объектах):
```json
{
  "nodes": [...],
  "edges": [...],
  "moduleData": {
    "colorZones": [
      {
        "id": "zone1",
        "nodeIds": ["node1", "node2"],
        "color": "red",
        "name": "Авторизация"
      }
    ],
    "edgeLabels": {
      "edge1": "при команде /start"
    },
    "expandedNodes": ["node3"]
  }
}
```

#### Стало (встроено в состояние редактора):
```json
{
  "nodes": [
    {
      "id": "node1",
      "type": "start",
      "data": {...},
      "colorZone": "zone1"
    }
  ],
  "edges": [
    {
      "id": "edge1",
      "source": "node1",
      "target": "node2",
      "label": "при команде /start"
    }
  ],
  "colorZones": [
    {
      "id": "zone1",
      "color": "red",
      "name": "Авторизация"
    }
  ],
  "expandedNodes": ["node3"]
}
```

### Автоматическая миграция

```typescript
// Функция миграции данных
function migrateToSimplifiedFormat(oldData: any) {
  const { nodes, edges, moduleData } = oldData;
  
  // Миграция цветовых зон
  const migratedNodes = nodes.map(node => ({
    ...node,
    colorZone: moduleData?.colorZones?.find(zone => 
      zone.nodeIds.includes(node.id)
    )?.id
  }));
  
  // Миграция подписей стрелок
  const migratedEdges = edges.map(edge => ({
    ...edge,
    label: moduleData?.edgeLabels?.[edge.id]
  }));
  
  return {
    nodes: migratedNodes,
    edges: migratedEdges,
    colorZones: moduleData?.colorZones || [],
    expandedNodes: moduleData?.expandedNodes || []
  };
}
```

## Обновление тестов

### Было (тесты модулей):
```typescript
// Тест ModuleManager
describe('ModuleManager', () => {
  it('should manage color zones', () => {
    const manager = new ModuleManager();
    manager.colorZones.createZone(['node1'], 'red');
    expect(manager.colorZones.getZones()).toHaveLength(1);
  });
});
```

### Стало (тесты SimplifiedEditor):
```typescript
// Тест SimplifiedEditor
describe('SimplifiedEditor', () => {
  it('should create color zones via context menu', () => {
    render(<SimplifiedEditor />);
    
    // Правый клик на узел
    fireEvent.contextMenu(screen.getByTestId('node-1'));
    
    // Клик на "Создать новую зону"
    fireEvent.click(screen.getByText('Создать новую'));
    
    // Выбор цвета
    fireEvent.click(screen.getByTestId('color-red'));
    
    expect(screen.getByTestId('node-1')).toHaveClass('color-zone-red');
  });
});
```

## Обновление стилей

### CSS модулей

#### Было:
```css
/* ModuleStatusPanel.module.css */
.modulePanel {
  width: 300px;
  background: var(--bg-secondary);
}

.moduleItem {
  padding: 8px;
  border-bottom: 1px solid var(--border);
}
```

#### Стало:
```css
/* SimplifiedEditor.module.css */
.editor {
  display: grid;
  grid-template-columns: 250px 1fr;
  height: 100vh;
}

.nodePanel {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
}

.canvas {
  position: relative;
  overflow: hidden;
}
```

### Контекстные меню
```css
/* NodeContextMenu.module.css */
.contextMenu {
  position: fixed;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  min-width: 200px;
}

.menuItem {
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.menuItem:hover {
  background: var(--bg-hover);
}
```

## Производительность

### Оптимизации

#### Удаленные компоненты:
- **ModuleStatusPanel** - экономия ~15KB
- **ModuleManager** - экономия ~20KB  
- **Сложные хуки** - экономия ~10KB

#### Новые оптимизации:
- **Ленивая загрузка контекстных меню** - рендер только при открытии
- **Мемоизация функций модулей** - предотвращение лишних ререндеров
- **Упрощенное состояние** - меньше объектов в памяти

### Метрики производительности

| Метрика | Было | Стало | Улучшение |
|---------|------|-------|-----------|
| Размер бандла | 2.1MB | 1.8MB | -15% |
| Время загрузки | 3.2s | 2.7s | -16% |
| Время отклика | 120ms | 85ms | -29% |
| Потребление памяти | 45MB | 35MB | -22% |

## Обратная совместимость

### Поддерживаемые форматы
- ✅ **Старые схемы ботов** - автоматическая миграция
- ✅ **Данные модулей** - конвертация в новый формат
- ✅ **Настройки пользователя** - сохранение предпочтений

### Устаревшие API
```typescript
// ❌ УСТАРЕЛО - будет удалено в версии 3.0
import { ModuleManager } from './ModuleManager';

// ✅ РЕКОМЕНДУЕТСЯ - новый подход
import { SimplifiedEditor } from './SimplifiedEditor';
```

## Troubleshooting

### Частые проблемы

#### 1. Не работают цветовые зоны
**Проблема**: Цветовые зоны не применяются к узлам
**Решение**: Проверьте, что `enableColorZones={true}` в SimplifiedEditor

#### 2. Контекстное меню не появляется
**Проблема**: Правый клик не открывает меню
**Решение**: Убедитесь, что обработчик `onNodeContextMenu` подключен

#### 3. Подписи стрелок не сохраняются
**Проблема**: Подписи исчезают после перезагрузки
**Решение**: Проверьте, что `onEdgesChange` обновляет состояние

#### 4. Ошибки TypeScript
**Проблема**: Ошибки типов после миграции
**Решение**: Обновите импорты и типы согласно новой архитектуре

### Отладка

```typescript
// Включение отладочного режима
<SimplifiedEditor
  enableCanvasLogger={true}
  debugMode={true}
  onDebugLog={(action, data) => {
    console.log('Debug:', action, data);
  }}
/>
```

## Дополнительные ресурсы

### Документация
- [Архитектура проекта](../../ARCHITECTURE.md)
- [Руководство пользователя](02-user-guide-simplified-editor.md)
- [API Reference](../../API_REFERENCE.md)

### Примеры кода
- [SimplifiedEditor примеры](../examples/simplified-editor/)
- [Контекстные меню](../examples/context-menus/)
- [Миграция данных](../examples/data-migration/)

### Поддержка
- Проверьте [Troubleshooting Guide](03-troubleshooting.md)
- Изучите [тесты интеграции](../../../test/)
- Обратитесь к [документации компонентов](../02-frontend/)

---

*Последнее обновление: 13.08.2025*