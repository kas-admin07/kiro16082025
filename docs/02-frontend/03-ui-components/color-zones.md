# ColorZones - Система цветных зон

*Статус: ✅ Активно используется*
*Модуль: Визуальный редактор*

## 📋 Описание

ColorZones - система цветного выделения областей в визуальном редакторе для группировки узлов, выделения логических блоков и улучшения визуального восприятия схемы бота.

## 🎯 Основная функциональность

### Возможности
- **Создание цветных зон** - выделение областей разными цветами
- **Группировка узлов** - логическое объединение связанных узлов
- **Визуальная навигация** - быстрое понимание структуры схемы
- **Категоризация** - разделение функциональных блоков

### Типы зон
- **Функциональные** - группировка по назначению (приветствие, меню, обработка)
- **Статусные** - выделение по состоянию (готово, в работе, требует внимания)
- **Приоритетные** - важность блоков (критично, важно, обычно)
- **Пользовательские** - произвольные категории

## 🔧 API компонента

### Основные компоненты
```typescript
// ColorZone.tsx - основной компонент зоны
interface ColorZoneProps {
  id: string;                    // Уникальный ID зоны
  bounds: ZoneBounds;            // Границы зоны
  color: string;                 // Цвет зоны
  opacity?: number;              // Прозрачность (0-1)
  label?: string;                // Подпись зоны
  nodes: string[];               // ID узлов в зоне
  isSelected?: boolean;          // Выбрана ли зона
  onSelect?: (id: string) => void;     // Обработчик выбора
  onResize?: (id: string, bounds: ZoneBounds) => void;  // Изменение размера
  onMove?: (id: string, bounds: ZoneBounds) => void;    // Перемещение
}

// ZoneBounds - границы зоны
interface ZoneBounds {
  x: number;        // Позиция X
  y: number;        // Позиция Y
  width: number;    // Ширина
  height: number;   // Высота
}
```

### Методы управления
```typescript
// Создание зоны
const createZone = (bounds: ZoneBounds, color: string, label?: string) => {
  const zone: ColorZone = {
    id: generateId(),
    bounds,
    color,
    label,
    nodes: [],
    opacity: 0.3
  };
  return zone;
};

// Добавление узла в зону
const addNodeToZone = (zoneId: string, nodeId: string) => {
  setZones(zones => 
    zones.map(zone => 
      zone.id === zoneId 
        ? { ...zone, nodes: [...zone.nodes, nodeId] }
        : zone
    )
  );
};

// Удаление зоны
const removeZone = (zoneId: string) => {
  setZones(zones => zones.filter(zone => zone.id !== zoneId));
};
```

## 💡 Примеры использования

### Базовое создание зоны
```typescript
import { ColorZone } from './ColorZones';

function ZoneEditor() {
  const [zones, setZones] = useState<ColorZone[]>([]);
  
  const handleCreateZone = (bounds: ZoneBounds) => {
    const newZone = {
      id: `zone-${Date.now()}`,
      bounds,
      color: '#3b82f6',
      opacity: 0.2,
      label: 'Новая зона',
      nodes: []
    };
    
    setZones([...zones, newZone]);
  };
  
  return (
    <div className="zone-editor">
      {zones.map(zone => (
        <ColorZone
          key={zone.id}
          {...zone}
          onSelect={handleZoneSelect}
          onResize={handleZoneResize}
          onMove={handleZoneMove}
        />
      ))}
    </div>
  );
}
```

### Интеграция с редактором
```typescript
// В IntegratedEditor
const [colorZones, setColorZones] = useState<ColorZone[]>([]);
const [selectedZone, setSelectedZone] = useState<string | null>(null);

// Создание зоны выделением
const handleSelectionEnd = (bounds: ZoneBounds) => {
  if (isCreatingZone) {
    const zone = createZone(bounds, selectedColor, 'Новая зона');
    setColorZones([...colorZones, zone]);
    setIsCreatingZone(false);
  }
};

// Автоматическое добавление узлов в зону
const updateZoneNodes = (zoneId: string) => {
  const zone = colorZones.find(z => z.id === zoneId);
  if (!zone) return;
  
  const nodesInZone = nodes.filter(node => 
    isNodeInBounds(node, zone.bounds)
  );
  
  setColorZones(zones => 
    zones.map(z => 
      z.id === zoneId 
        ? { ...z, nodes: nodesInZone.map(n => n.id) }
        : z
    )
  );
};
```

### Предустановленные цветовые схемы
```typescript
const COLOR_SCHEMES = {
  functional: {
    welcome: '#10b981',      // Зеленый - приветствие
    menu: '#3b82f6',        // Синий - меню
    processing: '#f59e0b',  // Желтый - обработка
    error: '#ef4444'        // Красный - ошибки
  },
  status: {
    ready: '#10b981',       // Готово
    inProgress: '#f59e0b',  // В работе
    needsAttention: '#ef4444' // Требует внимания
  },
  priority: {
    critical: '#dc2626',    // Критично
    important: '#f59e0b',   // Важно
    normal: '#6b7280'       // Обычно
  }
};
```

## 🎨 Стилизация

### CSS классы
```css
.colorZone - Основной контейнер зоны
.zoneBackground - Фоновая область зоны
.zoneLabel - Подпись зоны
.zoneBorder - Граница зоны
.zoneHandle - Маркеры изменения размера
.zoneSelected - Выбранная зона
.zoneCreating - Зона в процессе создания
.zoneToolbar - Панель инструментов зоны
```

### Основные стили
```css
.colorZone {
  position: absolute;
  pointer-events: none;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.zoneBackground {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  opacity: var(--zone-opacity, 0.2);
  background-color: var(--zone-color);
}

.zoneLabel {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(255, 255, 255, 0.9);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  pointer-events: auto;
}

.zoneSelected {
  border: 2px dashed var(--zone-color);
  opacity: 0.4;
}

.zoneHandle {
  position: absolute;
  width: 8px;
  height: 8px;
  background: var(--zone-color);
  border: 2px solid white;
  border-radius: 50%;
  pointer-events: auto;
  cursor: resize;
}
```

## 🔗 Интеграция с модулями

### ModuleManager
```typescript
// Состояние в ModuleManager
interface ModuleState {
  colorZones: {
    zones: ColorZone[];
    selectedZone: string | null;
    isCreating: boolean;
    activeColor: string;
  };
}

// Конфигурация модуля
interface ModuleConfig {
  enableColorZones: boolean;
  defaultColors: string[];
  maxZones: number;
  allowOverlapping: boolean;
}
```

### CanvasLogger
```typescript
// Логирование действий с зонами
const logZoneAction = (action: string, zoneId: string, details?: any) => {
  canvasLogger.log({
    type: 'zone',
    action,
    zoneId,
    timestamp: Date.now(),
    details
  });
};

// Примеры логов
logZoneAction('create', zone.id, { bounds, color });
logZoneAction('resize', zone.id, { oldBounds, newBounds });
logZoneAction('delete', zone.id);
```

## 🛠️ Инструменты управления

### Панель инструментов
```typescript
function ZoneToolbar({ onColorChange, onCreateZone, selectedColor }) {
  return (
    <div className="zone-toolbar">
      {/* Выбор цвета */}
      <div className="color-picker">
        {PRESET_COLORS.map(color => (
          <button
            key={color}
            className={`color-button ${selectedColor === color ? 'active' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => onColorChange(color)}
          />
        ))}
      </div>
      
      {/* Кнопки действий */}
      <button onClick={onCreateZone} className="create-zone-btn">
        Создать зону
      </button>
      
      <button onClick={onClearZones} className="clear-zones-btn">
        Очистить все
      </button>
    </div>
  );
}
```

### Контекстное меню
```typescript
function ZoneContextMenu({ zone, onEdit, onDelete, onDuplicate }) {
  return (
    <div className="zone-context-menu">
      <button onClick={() => onEdit(zone.id)}>
        ✏️ Редактировать
      </button>
      <button onClick={() => onDuplicate(zone.id)}>
        📋 Дублировать
      </button>
      <button onClick={() => onDelete(zone.id)}>
        🗑️ Удалить
      </button>
    </div>
  );
}
```

## 📊 Аналитика и метрики

### Статистика использования
```typescript
const getZoneStatistics = (zones: ColorZone[], nodes: Node[]) => {
  return {
    totalZones: zones.length,
    nodesInZones: zones.reduce((sum, zone) => sum + zone.nodes.length, 0),
    uncoveredNodes: nodes.filter(node => 
      !zones.some(zone => zone.nodes.includes(node.id))
    ).length,
    averageNodesPerZone: zones.length > 0 
      ? zones.reduce((sum, zone) => sum + zone.nodes.length, 0) / zones.length 
      : 0,
    colorDistribution: zones.reduce((dist, zone) => {
      dist[zone.color] = (dist[zone.color] || 0) + 1;
      return dist;
    }, {} as Record<string, number>)
  };
};
```

## 🧪 Тестирование

### Unit тесты
```typescript
describe('ColorZone', () => {
  test('создается с правильными параметрами', () => {
    const zone = {
      id: 'test-zone',
      bounds: { x: 0, y: 0, width: 100, height: 100 },
      color: '#3b82f6',
      nodes: []
    };
    
    render(<ColorZone {...zone} />);
    expect(screen.getByTestId('color-zone')).toBeInTheDocument();
  });
  
  test('обрабатывает изменение размера', () => {
    const onResize = jest.fn();
    const zone = createTestZone();
    
    render(<ColorZone {...zone} onResize={onResize} />);
    
    // Симуляция изменения размера
    fireEvent.mouseDown(screen.getByTestId('resize-handle'));
    fireEvent.mouseMove(document, { clientX: 150, clientY: 150 });
    fireEvent.mouseUp(document);
    
    expect(onResize).toHaveBeenCalled();
  });
});
```

### E2E тесты
```typescript
test('создание и редактирование зоны', async () => {
  // Активация режима создания зоны
  await page.click('[data-testid="create-zone-button"]');
  
  // Выделение области
  await page.mouse.move(100, 100);
  await page.mouse.down();
  await page.mouse.move(300, 200);
  await page.mouse.up();
  
  // Проверка создания зоны
  expect(await page.locator('.colorZone').count()).toBe(1);
  
  // Редактирование подписи
  await page.dblclick('.zoneLabel');
  await page.fill('[data-testid="zone-label-input"]', 'Тестовая зона');
  await page.press('[data-testid="zone-label-input"]', 'Enter');
  
  expect(await page.textContent('.zoneLabel')).toBe('Тестовая зона');
});
```

## 🚀 Планы развития

### Ближайшие улучшения
- **Умное позиционирование** - автоматическое выравнивание зон
- **Шаблоны зон** - предустановленные конфигурации
- **Экспорт/импорт** - сохранение конфигураций зон
- **Анимации** - плавные переходы при изменениях

### Долгосрочные планы
- **3D зоны** - объемное представление
- **Интерактивные зоны** - зоны с логикой
- **Коллаборация** - совместное редактирование зон
- **AI помощник** - автоматическое создание зон

## 📝 Лучшие практики

### Рекомендации по использованию
1. **Логическая группировка** - объединяйте связанные узлы
2. **Цветовая схема** - используйте последовательные цвета
3. **Подписи** - добавляйте понятные названия зон
4. **Размер** - не делайте зоны слишком маленькими
5. **Перекрытие** - избегайте ненужных пересечений

### Производительность
- Ограничивайте количество зон (рекомендуется до 20)
- Используйте виртуализацию для больших схем
- Оптимизируйте перерисовку при изменениях
- Кэшируйте вычисления пересечений