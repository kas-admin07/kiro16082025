# Оптимизация производительности и инструменты отладки

## Обзор

Система оптимизации производительности обеспечивает эффективную работу визуального редактора на схемах любого размера и предоставляет инструменты для мониторинга и отладки.

## Архитектура оптимизации

### Основные принципы
1. **Виртуализация** - рендеринг только видимых элементов
2. **Ленивая загрузка** - загрузка компонентов по требованию
3. **Мемоизация** - предотвращение лишних перерендеров
4. **Мониторинг** - отслеживание производительности в реальном времени

### Автоматическая адаптация
Система автоматически выбирает оптимальную стратегию на основе:
- Размера схемы (количество узлов и стрелок)
- Производительности устройства пользователя
- Доступной памяти

## Инструменты отладки

### 1. LogViewer - Просмотрщик логов

**Расположение:** `frontend/src/components/Editor/DebugTools/LogViewer.tsx`

**Возможности:**
- Просмотр логов канваса в реальном времени
- Фильтрация по уровню (debug, info, warn, error)
- Текстовый поиск по содержимому логов
- Экспорт логов в JSON формат
- Детальный просмотр каждой записи с данными и контекстом
- Автоскролл к новым записям
- Статистика по типам логов

**Использование:**
```typescript
import { LogViewer } from '@/components/Editor/DebugTools';

<LogViewer 
  maxEntries={1000}
  autoScroll={true}
  className="debug-logs"
/>
```

**Конфигурация:**
```typescript
interface LogViewerProps {
  className?: string;
  maxEntries?: number;     // Максимум записей (по умолчанию 1000)
  autoScroll?: boolean;    // Автоскролл (по умолчанию true)
}
```

### 2. PerformanceMonitor - Монитор производительности

**Расположение:** `frontend/src/components/Editor/DebugTools/PerformanceMonitor.tsx`

**Метрики:**
- **Время рендеринга** - измерение в миллисекундах
- **FPS** - кадры в секунду в реальном времени
- **Использование памяти** - потребление RAM в мегабайтах
- **Количество элементов** - узлы и стрелки на канвасе
- **История производительности** - график за последние 60 секунд

**Использование:**
```typescript
import { PerformanceMonitor } from '@/components/Editor/DebugTools';

<PerformanceMonitor 
  nodes={nodes}
  edges={edges}
  className="performance-monitor"
/>
```

**Пороговые значения:**
```typescript
const performanceThresholds = {
  renderTime: 16,    // ms (60 FPS)
  fps: 30,           // минимальный FPS
  memoryUsage: 100   // MB предупреждение
};
```

### 3. LazyComponentLoader - Ленивая загрузка

**Расположение:** `frontend/src/components/Editor/DebugTools/LazyComponentLoader.tsx`

**Возможности:**
- Динамическая загрузка компонентов по требованию
- Обработка ошибок с повторными попытками
- Кастомные fallback компоненты
- Предзагрузка компонентов в фоне
- Индикаторы загрузки с настраиваемой задержкой

**Создание lazy компонента:**
```typescript
import { createLazyComponent } from '@/components/Editor/DebugTools';

const LazyNodeLibrary = createLazyComponent(
  'NodeLibrary',
  () => import('./NodeLibrary'),
  {
    fallback: <div>Загрузка библиотеки узлов...</div>,
    loadingDelay: 200,
    retryCount: 3
  }
);
```

**Предзагрузка компонентов:**
```typescript
import { useLazyPreload, PreloadStatus } from '@/components/Editor/DebugTools';

const { preloadedCount, totalCount, isPreloading } = useLazyPreload([
  () => import('./NodeLibrary'),
  () => import('./PropertyPanel'),
  () => import('./ValidationPanel')
]);

return (
  <PreloadStatus 
    preloadedCount={preloadedCount}
    totalCount={totalCount}
    isPreloading={isPreloading}
  />
);
```

### 4. OptimizedMultiNode - Оптимизированный рендеринг

**Расположение:** `frontend/src/components/Editor/DebugTools/OptimizedMultiNode.tsx`

**Оптимизации:**
- **Виртуализация списков** с `@tanstack/react-virtual`
- **Мемоизация компонентов** с `React.memo`
- **Intersection Observer** для определения видимости
- **Contain CSS** для изоляции стилей
- **Автоматическое переключение** между режимами рендеринга

**Использование:**
```typescript
import { OptimizedMultiNode } from '@/components/Editor/DebugTools';

const nodeData = {
  label: "Большой узел",
  items: largeItemsList,
  isExpanded: true,
  maxVisibleItems: 10,
  enableVirtualization: items.length > 50
};

<OptimizedMultiNode data={nodeData} />
```

**HOC для оптимизации:**
```typescript
import { withPerformanceOptimization } from '@/components/Editor/DebugTools';

const OptimizedComponent = withPerformanceOptimization(MyComponent);
```

## Стратегии оптимизации

### Для малых схем (<50 узлов)
```typescript
const smallSchemaConfig = {
  enableVirtualization: false,
  enableLazyLoading: false,
  enableMemoization: true,
  enablePerformanceMonitoring: true
};
```

### Для средних схем (50-100 узлов)
```typescript
const mediumSchemaConfig = {
  enableVirtualization: true,
  enableLazyLoading: true,
  enableMemoization: true,
  enablePerformanceMonitoring: true,
  virtualizationThreshold: 50
};
```

### Для больших схем (>100 узлов)
```typescript
const largeSchemaConfig = {
  enableVirtualization: true,
  enableLazyLoading: true,
  enableMemoization: true,
  enablePerformanceMonitoring: true,
  enableIntersectionObserver: true,
  virtualizationThreshold: 20,
  maxConcurrentRenders: 5
};
```

## Утилиты производительности

### performanceUtils

**Debounce функция:**
```typescript
import { performanceUtils } from '@/components/Editor/DebugTools';

const debouncedSave = performanceUtils.debounce(saveFunction, 300);
```

**Throttle функция:**
```typescript
const throttledUpdate = performanceUtils.throttle(updateFunction, 100);
```

**Измерение времени выполнения:**
```typescript
const { result, time } = await performanceUtils.measureTime(
  'Heavy Operation',
  async () => {
    // Тяжелая операция
    return await processLargeData();
  }
);
```

**Информация о памяти:**
```typescript
const memoryInfo = performanceUtils.getMemoryInfo();
// { used: 45, total: 128 } в MB
```

**Определение производительности устройства:**
```typescript
const devicePerformance = performanceUtils.getDevicePerformance();
// 'high' | 'medium' | 'low'
```

### Хук оптимизации

```typescript
import { usePerformanceOptimization } from '@/components/Editor/DebugTools';

const {
  devicePerformance,
  shouldUseVirtualization,
  shouldUseLazyLoading,
  maxConcurrentOperations
} = usePerformanceOptimization();
```

## Константы производительности

```typescript
import { PERFORMANCE_CONSTANTS } from '@/components/Editor/DebugTools';

const {
  VIRTUALIZATION_THRESHOLD,    // 50 элементов
  LAZY_LOADING_THRESHOLD,      // 20 компонентов
  DEBOUNCE_DELAY,              // 300ms
  THROTTLE_DELAY,              // 100ms
  MAX_RENDER_TIME,             // 16ms (60 FPS)
  MEMORY_WARNING_THRESHOLD,    // 100MB
  FPS_WARNING_THRESHOLD        // 30 FPS
} = PERFORMANCE_CONSTANTS;
```

## Мониторинг производительности

### Автоматические проверки

Система автоматически отслеживает:
- Время рендеринга каждого компонента
- Использование памяти в реальном времени
- FPS и плавность анимаций
- Количество активных элементов на канвасе

### Предупреждения

**Медленный рендеринг (>16ms):**
```
⚠️ Время рендеринга: 25ms
Рекомендация: Включить виртуализацию
```

**Высокое потребление памяти (>100MB):**
```
⚠️ Память: 150MB
Рекомендация: Использовать lazy loading
```

**Низкий FPS (<30):**
```
⚠️ FPS: 25
Рекомендация: Оптимизировать анимации
```

## Тестирование производительности

### Автоматические тесты

**Файл:** `test/performance-test.js`

**Тестовые сценарии:**
- Малая схема (10 узлов, 15 стрелок)
- Средняя схема (50 узлов, 75 стрелок)
- Большая схема (100 узлов, 150 стрелок)
- Очень большая схема (200 узлов, 300 стрелок)
- Экстремальная схема (500 узлов, 750 стрелок)

**Запуск тестов:**
```bash
node test/performance-test.js
```

### Ручное тестирование

1. **Создайте большую схему** (>100 узлов)
2. **Откройте PerformanceMonitor**
3. **Наблюдайте за метриками** в реальном времени
4. **Проверьте работу виртуализации** в OptimizedMultiNode
5. **Протестируйте lazy loading** компонентов

## Рекомендации по оптимизации

### Разработчикам

1. **Используйте React.memo** для дорогих компонентов
2. **Мемоизируйте вычисления** с useMemo
3. **Стабилизируйте функции** с useCallback
4. **Избегайте создания объектов** в render методах
5. **Используйте виртуализацию** для больших списков

### Пользователям

1. **Включите оптимизации** в настройках
2. **Ограничьте размер схем** до разумных пределов
3. **Закрывайте неиспользуемые панели**
4. **Используйте фильтрацию** для больших данных
5. **Регулярно очищайте логи**

## Интеграция с основным редактором

### Подключение инструментов отладки

```typescript
import { 
  LogViewer, 
  PerformanceMonitor,
  usePerformanceOptimization 
} from '@/components/Editor/DebugTools';

function Editor() {
  const { shouldUseVirtualization } = usePerformanceOptimization();
  
  return (
    <div className="editor">
      {/* Основной редактор */}
      <ReactFlow {...props} />
      
      {/* Инструменты отладки (только в dev режиме) */}
      {process.env.NODE_ENV === 'development' && (
        <>
          <PerformanceMonitor nodes={nodes} edges={edges} />
          <LogViewer maxEntries={500} />
        </>
      )}
    </div>
  );
}
```

### Конфигурация по умолчанию

```typescript
import { defaultDebugConfig } from '@/components/Editor/DebugTools';

const editorConfig = {
  ...defaultDebugConfig,
  enableLogViewer: process.env.NODE_ENV === 'development',
  enablePerformanceMonitor: true,
  enableLazyLoading: true,
  enableOptimizedRendering: true
};
```

## Заключение

Система оптимизации производительности обеспечивает:

- ✅ **Автоматическую адаптацию** к размеру схемы
- ✅ **Полный набор инструментов отладки**
- ✅ **Мониторинг в реальном времени**
- ✅ **Оптимизацию для всех типов устройств**
- ✅ **Простую интеграцию** с существующим кодом

Все инструменты готовы к использованию в production с автоматическим отключением debug функций в релизной сборке.