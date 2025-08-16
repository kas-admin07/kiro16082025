# Интеграция модулей визуального редактора

⚠️ **ВНИМАНИЕ:** Этот документ описывает УСТАРЕВШУЮ архитектуру. Актуальная информация в [09-simplified-architecture.md](09-simplified-architecture.md)

## Обзор

~~Система интеграции модулей обеспечивает централизованное управление всеми компонентами визуального редактора, автоматическую синхронизацию состояния и проверку совместимости между модулями.~~

**ОБНОВЛЕНИЕ:** Архитектура была упрощена в январе 2025. Сложный `ModuleManager` заменен на простые функции в `SimpleModuleManager`.

## Архитектура

### Центральный менеджер (ModuleManager)

`ModuleManager` - это основной класс, который координирует работу всех модулей:

```typescript
class ModuleManager {
  private state: ModuleState;
  private config: ModuleConfig;
  private listeners: Set<(state: ModuleState) => void>;

  // Методы управления состоянием
  getState(): ModuleState
  updateConfig(config: Partial<ModuleConfig>): void
  subscribe(listener: (state: ModuleState) => void): () => void

  // Методы синхронизации
  syncWithNodes(nodes: Node[]): void
  syncWithEdges(edges: Edge[]): void
  
  // Методы интеграции
  getIntegratedData(): IntegratedData
  restoreFromData(data: IntegratedData): void
  validateModuleCompatibility(): ValidationResult
}
```

### Состояние модулей (ModuleState)

Централизованное состояние всех модулей:

```typescript
interface ModuleState {
  // ButtonLayout модуль
  buttonLayouts: Record<string, ButtonLayoutType>;
  
  // BidirectionalEdge модуль
  edgeTypes: Record<string, EdgeType>;
  edgeLabels: Record<string, string>;
  
  // ColorZones модуль
  colorZones: ColorZone[];
  selectedZoneId: string | null;
  
  // MultiNode модуль
  expandedNodes: Set<string>;
  
  // NodeRegistry модуль
  registeredNodeTypes: string[];
  
  // CanvasLogger модуль
  loggingEnabled: boolean;
}
```

### Конфигурация модулей (ModuleConfig)

Настройки включения/отключения модулей:

```typescript
interface ModuleConfig {
  enableButtonLayouts: boolean;
  enableBidirectionalEdges: boolean;
  enableColorZones: boolean;
  enableMultiNodes: boolean;
  enableNodeRegistry: boolean; // ⚠️ УСТАРЕЛ - будет удален
  enableCanvasLogger: boolean;
  // enableDebugTools: boolean; // ❌ УДАЛЕНО в январе 2025
}
```

## Компоненты интеграции

### 1. useModuleManager Hook

React хук для работы с менеджером модулей:

```typescript
const {
  moduleState,
  isInitialized,
  updateConfig,
  syncWithNodes,
  syncWithEdges,
  // Методы для каждого модуля
  setNodeButtonLayout,
  setEdgeType,
  setColorZones,
  expandNode,
  registerNodeType
} = useModuleManager(initialConfig);
```

### 2. Панель модулей редактора (ModuleStatusPanel)

Панель мониторинга состояния модулей редактора с русской локализацией:

```typescript
<ModuleStatusPanel
  onConfigChange={(config) => handleConfigChange(config)}
  className="status-panel"
/>
```

**Возможности:**
- Визуальные индикаторы состояния модулей
- Переключатели включения/отключения
- Детальная информация о каждом модуле
- Сброс состояния

### 3. IntegratedEditor

Основной компонент интегрированного редактора:

```typescript
<IntegratedEditor
  initialNodes={nodes}
  initialEdges={edges}
  onNodesChange={handleNodesChange}
  onEdgesChange={handleEdgesChange}
  onSave={handleSave}
/>
```

## Интегрированные модули

### Макет кнопок (ButtonLayout)
- **Назначение:** Управление расположением кнопок в узлах
- **API:** `setNodeButtonLayout(nodeId, layout)`, `getNodeButtonLayout(nodeId)`
- **Состояние:** `buttonLayouts: Record<string, ButtonLayoutType>`

### Двунаправленные связи (BidirectionalEdge)
- **Назначение:** Двунаправленные стрелки с типами и метками
- **API:** `setEdgeType(edgeId, type)`, `setEdgeLabel(edgeId, label)`
- **Состояние:** `edgeTypes`, `edgeLabels`
- **Зависимости:** CanvasLogger

### Цветовые зоны (ColorZones)
- **Назначение:** Цветные зоны для группировки узлов
- **API:** `setColorZones(zones)`, `selectColorZone(zoneId)`
- **Состояние:** `colorZones`, `selectedZoneId`
- **Зависимости:** CanvasLogger

### Мульти-узлы (MultiNode)
- **Назначение:** Многоуровневые узлы с возможностью сворачивания
- **API:** `expandNode(nodeId)`, `collapseNode(nodeId)`, `isNodeExpanded(nodeId)`
- **Состояние:** `expandedNodes: Set<string>`

### Реестр узлов (NodeRegistry)
- **Назначение:** Реестр типов узлов с единым рендерингом
- **API:** `registerNodeType(type)`, `getRegisteredNodeTypes()`
- **Состояние:** `registeredNodeTypes: string[]`
- **Статус:** ⚠️ **УСТАРЕЛ** - заменен на useNodeDictionary

### Журнал канваса (CanvasLogger)
- **Назначение:** Логирование всех действий на канвасе
- **API:** Автоматическое логирование через другие модули
- **Состояние:** `loggingEnabled: boolean`

### ~~Инструменты отладки (DebugTools)~~ ❌ **УДАЛЕНО**
- **Статус:** Удалено в январе 2025 как неиспользуемое
- **Причина:** Модуль не использовался в коде и создавал избыточную сложность
- **Альтернатива:** Используйте React DevTools для отладки

## Синхронизация с ReactFlow

### Автоматическая синхронизация узлов

```typescript
// При изменении узлов в ReactFlow
useEffect(() => {
  syncWithNodes(nodes);
}, [nodes]);

// Регистрация типов узлов
nodes.forEach(node => {
  if (node.type) {
    registerNodeType(node.type);
  }
});

// Синхронизация расположения кнопок
nodes.forEach(node => {
  if (node.data?.buttonLayout) {
    setNodeButtonLayout(node.id, node.data.buttonLayout);
  }
});
```

### Автоматическая синхронизация стрелок

```typescript
// При изменении стрелок в ReactFlow
useEffect(() => {
  syncWithEdges(edges);
}, [edges]);

// Синхронизация типов и меток стрелок
edges.forEach(edge => {
  if (edge.data?.edgeType) {
    setEdgeType(edge.id, edge.data.edgeType);
  }
  if (edge.data?.label) {
    setEdgeLabel(edge.id, edge.data.label);
  }
});
```

## Проверка совместимости

Система автоматически проверяет совместимость модулей:

```typescript
const validation = validateModuleCompatibility();

if (!validation.isValid) {
  console.warn('Проблемы совместимости:', validation.issues);
  // Пример проблем:
  // - "ColorZones модуль требует включенного CanvasLogger"
  // - "Обнаружены данные ColorZones, но модуль отключен"
}
```

### Зависимости между модулями

- **ColorZones** → **CanvasLogger** (обязательная)
- **BidirectionalEdge** → **CanvasLogger** (обязательная)
- **MultiNode** + **ButtonLayout** (рекомендуемая)

## Сохранение и восстановление состояния

### Сохранение

```typescript
const integratedData = getIntegratedData();
// Содержит:
// - moduleState: текущее состояние всех модулей
// - moduleConfig: конфигурация модулей
// - timestamp: время сохранения

localStorage.setItem('editorState', JSON.stringify(integratedData));
```

### Восстановление

```typescript
const savedData = JSON.parse(localStorage.getItem('editorState'));
restoreFromData(savedData);
```

## Логирование действий

Все действия пользователя автоматически логируются:

```typescript
// Примеры логируемых действий
logCanvasAction('node_added', { nodeId, nodeType });
logCanvasAction('edge_connected', { source, target });
logCanvasAction('button_layout_changed', { nodeId, layout });
logCanvasAction('node_toggled', { nodeId, expanded });
logCanvasAction('color_zone_created', { zoneId, color });
```

## Производительность

### Оптимизации

1. **Мемоизация вычислений:**
```typescript
const nodeTypes = useMemo(() => ({
  default: (props) => <UnifiedNodeRenderer {...props} />,
  multiNode: (props) => <MultiNode {...props} />
}), [dependencies]);
```

2. **Эффективная система подписок:**
```typescript
// Подписка только на необходимые изменения
const unsubscribe = moduleManager.subscribe((state) => {
  // Обновление только при реальных изменениях
  if (state !== prevState) {
    setModuleState(state);
  }
});
```

3. **Lazy loading:**
```typescript
// Компоненты загружаются только при необходимости
const ColorZonesManager = lazy(() => import('../ColorZones/ColorZonesManager'));
```

### Рекомендации по производительности

- Отключайте неиспользуемые модули
- Используйте `React.memo` для тяжелых компонентов
- Регулярно очищайте логи CanvasLogger
- Избегайте частых изменений конфигурации

## Расширение системы

### Добавление нового модуля

1. **Определите интерфейс состояния:**
```typescript
interface NewModuleState {
  data: NewModuleData[];
  settings: NewModuleSettings;
}
```

2. **Добавьте в ModuleState:**
```typescript
interface ModuleState {
  // ... существующие поля
  newModule: NewModuleState;
}
```

3. **Добавьте конфигурацию:**
```typescript
interface ModuleConfig {
  // ... существующие поля
  enableNewModule: boolean;
}
```

4. **Реализуйте методы в ModuleManager:**
```typescript
setNewModuleData(data: NewModuleData[]): void {
  if (!this.config.enableNewModule) return;
  this.state.newModule.data = data;
  this.notify();
}
```

5. **Обновите useModuleManager:**
```typescript
const setNewModuleData = useCallback((data) => {
  managerRef.current?.setNewModuleData(data);
}, []);
```

6. **Добавьте в ModuleStatusPanel:**
```typescript
<div className={styles.moduleItem}>
  <span className={styles.moduleName}>NewModule</span>
  <label className={styles.toggle}>
    <input
      type="checkbox"
      checked={config?.enableNewModule || false}
      onChange={() => handleConfigToggle('enableNewModule')}
    />
  </label>
</div>
```

## Тестирование

### Автоматические тесты

Файл: `test/module-integration-test.js`

Проверяет:
- Существование всех файлов интеграции
- Наличие необходимых методов и интерфейсов
- Правильность импортов и экспортов
- Конфигурацию модулей
- Методы синхронизации

### Ручное тестирование

1. **Проверка включения/отключения модулей:**
   - Откройте ModuleStatusPanel
   - Переключите различные модули
   - Убедитесь, что функциональность работает корректно

2. **Проверка синхронизации:**
   - Создайте узлы и стрелки
   - Измените их свойства
   - Проверьте обновление в ModuleStatusPanel

3. **Проверка совместимости:**
   - Отключите CanvasLogger
   - Включите ColorZones
   - Убедитесь, что появляется предупреждение

## Примеры использования

### Базовая интеграция

```typescript
import { IntegratedEditor } from '@/components/Editor/ModuleIntegration';

function VisualEditor() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  return (
    <IntegratedEditor
      initialNodes={nodes}
      initialEdges={edges}
      onNodesChange={setNodes}
      onEdgesChange={setEdges}
      onSave={(data) => console.log('Saved:', data)}
    />
  );
}
```

### Кастомная конфигурация

```typescript
import { useModuleManager, createIntegratedEditorConfig } from '@/components/Editor/ModuleIntegration';

function CustomEditor() {
  const config = createIntegratedEditorConfig({
    enableColorZones: false,
    enableBidirectionalEdges: true,
    enableMultiNodes: true
  });

  const { moduleState, updateConfig } = useModuleManager(config);

  return (
    <div>
      <button onClick={() => updateConfig({ enableColorZones: true })}>
        Включить цветные зоны
      </button>
      {/* Остальной интерфейс */}
    </div>
  );
}
```

### Мониторинг состояния

```typescript
import { ModuleStatusPanel } from '@/components/Editor/ModuleIntegration';

function EditorSidebar() {
  const handleConfigChange = (config) => {
    console.log('Конфигурация изменена:', config);
    // Сохранить в localStorage или отправить на сервер
  };

  return (
    <aside className="editor-sidebar">
      <ModuleStatusPanel onConfigChange={handleConfigChange} />
    </aside>
  );
}
```

## Заключение

Система интеграции модулей обеспечивает:

- ✅ **Централизованное управление** всеми модулями
- ✅ **Автоматическую синхронизацию** состояния
- ✅ **Проверку совместимости** модулей
- ✅ **Гибкую конфигурацию** системы
- ✅ **Удобный мониторинг** состояния
- ✅ **Высокую производительность**
- ✅ **Простое расширение** новыми модулями

Все модули теперь работают как единая интегрированная система с возможностью динамического управления и мониторинга.