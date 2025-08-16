# Дизайн переосмысления модульной системы

**Дата:** 10.08.2025  
**Статус:** Завершено  
**Связанные документы:** `requirements.md`, `ARCHITECTURE.md`

## Обзор

Документ описывает архитектурное решение для переосмысления модульной системы Bot Constructor с акцентом на четкое разделение ответственности и кроссплатформенную поддержку.

## Архитектурные принципы

### Принцип единственной ответственности
Каждый модуль отвечает за одну конкретную область функциональности:

```
ButtonLayout     → Управление инлайн-кнопками (все платформы)
BidirectionalEdge → Двунаправленные связи между узлами
ColorZones       → Цветовое зонирование канваса
MultiNode        → Составные и расширяемые узлы
NodeRegistry     → Централизованный реестр узлов
CanvasLogger     → Логирование действий пользователя
```

### Принцип минимальной связанности
- Модули взаимодействуют через четко определенные интерфейсы
- Отсутствие прямых зависимостей между модулями
- Использование событийной модели для коммуникации

### Принцип открытости/закрытости
- Модули открыты для расширения через конфигурацию
- Закрыты для модификации базовой функциональности
- Поддержка плагинной архитектуры

## Детальный дизайн модулей

### 1. ButtonLayout - Управление инлайн-кнопками

#### Назначение
Универсальное управление расположением и отображением инлайн-кнопок для различных платформ мессенджеров и веб-интерфейсов.

#### Архитектура
```typescript
interface PlatformConstraints {
  maxButtonsPerRow: number;
  maxTotalButtons: number;
  maxButtonTextLength: number;
  supportedButtonTypes: ButtonType[];
}

interface ButtonLayoutConfig {
  platform: 'telegram' | 'discord' | 'slack' | 'whatsapp' | 'web' | 'universal';
  layout: 'horizontal' | 'vertical' | 'grid' | 'adaptive';
  constraints: PlatformConstraints;
}

class ButtonLayoutManager {
  // Адаптация кнопок под ограничения платформы
  adaptButtonsForPlatform(buttons: Button[], platform: string): AdaptedButton[];
  
  // Валидация макета кнопок
  validateLayout(layout: ButtonLayout, platform: string): ValidationResult;
  
  // Генерация оптимального макета
  generateOptimalLayout(buttons: Button[], constraints: PlatformConstraints): ButtonLayout;
}
```

#### Поддерживаемые платформы
1. **Telegram Bot API**
   - До 8 кнопок в ряду
   - До 100 кнопок всего
   - InlineKeyboard и ReplyKeyboard

2. **Discord Bot API**
   - До 5 кнопок в ряду
   - До 25 компонентов всего
   - Button и SelectMenu компоненты

3. **Slack Bot API**
   - Блочные элементы
   - Различные типы кнопок (primary, danger)
   - Ограничения по тексту

4. **WhatsApp Business API**
   - Быстрые ответы (до 3)
   - Кнопки действий (до 3)
   - Интерактивные сообщения

5. **Универсальный веб-интерфейс**
   - Гибкие CSS Grid/Flexbox макеты
   - Адаптивный дизайн
   - Accessibility поддержка

### 2. BidirectionalEdge - Двунаправленные связи

#### Назначение
Визуализация и управление двусторонними связями между узлами в схеме бота.

#### Архитектура
```typescript
interface BidirectionalEdgeConfig {
  showDirection: boolean;
  allowNavigation: boolean;
  edgeStyle: 'solid' | 'dashed' | 'dotted';
  arrowStyle: 'single' | 'double' | 'bidirectional';
}

class BidirectionalEdgeManager {
  // Создание двунаправленной связи
  createBidirectionalEdge(sourceId: string, targetId: string): BidirectionalEdge;
  
  // Навигация по связи
  navigateAlongEdge(edgeId: string, direction: 'forward' | 'backward'): void;
  
  // Обновление стиля связи
  updateEdgeStyle(edgeId: string, style: EdgeStyle): void;
}
```

### 3. ColorZones - Цветовое зонирование

#### Назначение
Организация узлов на канвасе с помощью цветовых зон для лучшей визуальной группировки.

#### Архитектура
```typescript
interface ColorZoneConfig {
  zoneId: string;
  color: string;
  opacity: number;
  borderStyle: 'solid' | 'dashed' | 'none';
  label?: string;
}

class ColorZoneManager {
  // Создание цветовой зоны
  createZone(config: ColorZoneConfig, bounds: Rectangle): ColorZone;
  
  // Добавление узлов в зону
  addNodesToZone(zoneId: string, nodeIds: string[]): void;
  
  // Автоматическая группировка
  autoGroupNodesByFunction(): ColorZone[];
}
```

### 4. MultiNode - Составные узлы

#### Назначение
Создание иерархических составных узлов с возможностью расширения и сворачивания.

#### Архитектура
```typescript
interface MultiNodeConfig {
  allowExpansion: boolean;
  defaultExpanded: boolean;
  maxNestingLevel: number;
  childNodeTypes: string[];
}

class MultiNodeManager {
  // Создание составного узла
  createMultiNode(parentConfig: NodeConfig, children: NodeConfig[]): MultiNode;
  
  // Расширение/сворачивание
  toggleExpansion(nodeId: string): void;
  
  // Добавление дочернего узла
  addChildNode(parentId: string, childConfig: NodeConfig): void;
}
```

### 5. NodeRegistry - Реестр узлов

#### Назначение
Централизованное управление всеми типами узлов в системе.

#### Архитектура
```typescript
interface NodeDefinition {
  type: string;
  version: string;
  displayName: string;
  description: string;
  category: string;
  properties: PropertyDefinition[];
  compatiblePlatforms: string[];
}

class NodeRegistryManager {
  // Регистрация нового типа узла
  registerNodeType(definition: NodeDefinition): void;
  
  // Получение определения узла
  getNodeDefinition(type: string, version?: string): NodeDefinition;
  
  // Поиск узлов по категории
  getNodesByCategory(category: string): NodeDefinition[];
  
  // Проверка совместимости
  isCompatibleWithPlatform(nodeType: string, platform: string): boolean;
}
```

### 6. CanvasLogger - Система логирования

#### Назначение
Отслеживание и анализ действий пользователя на канвасе для улучшения UX.

#### Архитектура
```typescript
interface CanvasLogEntry {
  timestamp: Date;
  action: string;
  userId?: string;
  nodeId?: string;
  details: Record<string, any>;
}

class CanvasLoggerManager {
  // Логирование действия
  logAction(action: string, details: Record<string, any>): void;
  
  // Получение статистики
  getUsageStatistics(timeRange: TimeRange): UsageStats;
  
  // Экспорт логов
  exportLogs(format: 'json' | 'csv', filter?: LogFilter): string;
}
```

## Управление модулями

### SimpleModuleManager

```typescript
class SimpleModuleManager {
  private modules: Map<string, Module> = new Map();
  
  // Регистрация модуля
  registerModule(name: string, module: Module): void {
    this.modules.set(name, module);
    module.initialize();
  }
  
  // Получение модуля
  getModule<T extends Module>(name: string): T {
    return this.modules.get(name) as T;
  }
  
  // Инициализация всех модулей
  initializeAll(): void {
    for (const [name, module] of this.modules) {
      if (!module.isInitialized()) {
        module.initialize();
      }
    }
  }
  
  // Очистка ресурсов
  cleanup(): void {
    for (const module of this.modules.values()) {
      module.cleanup();
    }
  }
}
```

## Интеграция с существующей системой

### Точки интеграции
1. **IntegratedEditor** - основной компонент редактора
2. **React Flow** - библиотека для работы с канвасом
3. **NodeDictionary** - существующий словарь узлов
4. **BotSchema** - схема данных ботов

### Миграционная стратегия
1. Постепенная интеграция модулей без нарушения существующей функциональности
2. Обратная совместимость с существующими схемами ботов
3. Опциональное включение новых возможностей
4. Плавный переход пользователей на новую систему

## Тестирование

### Модульное тестирование
- Каждый модуль имеет собственный набор тестов
- Мокирование зависимостей между модулями
- Тестирование граничных случаев

### Интеграционное тестирование
- Тестирование взаимодействия модулей
- Проверка работы SimpleModuleManager
- Тестирование кроссплатформенной совместимости

### E2E тестирование
- Сценарии использования всей системы
- Тестирование пользовательских workflow
- Проверка производительности

## Мониторинг и аналитика

### Метрики производительности
- Время инициализации модулей
- Использование памяти
- Время отклика на действия пользователя

### Аналитика использования
- Популярность различных модулей
- Частота использования функций
- Паттерны поведения пользователей

## Связи

- **Зависит от:** React Flow, TypeScript, существующая архитектура
- **Влияет на:** Пользовательский опыт, производительность, масштабируемость
- **Связанные файлы:** `requirements.md`, `tasks.md`, все файлы модулей