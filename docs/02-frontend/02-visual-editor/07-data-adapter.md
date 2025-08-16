# DataAdapter - Адаптер данных для совместимости

**Индекс:** 02.03.12.01  
**Статус:** ✅ Реализовано  
**Версия:** 1.0  
**Автор:** Kiro AI Assistant  
**Последнее обновление:** 08.01.2025  

## 02.03.12.01.01 - Обзор

DataAdapter - это сервис для конвертации данных между форматом приложения Bot Constructor и форматом IntegratedEditor (ReactFlow). Обеспечивает полную совместимость с существующими ботами и поддержку новых модульных функций.

**Связанные файлы:**
- `frontend/src/components/Editor/ModuleIntegration/DataAdapter.ts` (`@fileindex 02.03.12.01`)

## 02.03.12.01.02 - Архитектура

### Форматы данных

#### Формат приложения (существующий)
```typescript
interface BotConfiguration {
  nodes: BotNodeData[];        // Узлы с config
  connections: BotConnectionData[]; // Соединения с sourceOutput/targetInput
  variables?: Record<string, any>;
  settings?: Record<string, any>;
}
```

#### Формат IntegratedEditor (ReactFlow)
```typescript
interface IntegratedEditorData {
  nodes: Node[];    // ReactFlow узлы с data
  edges: Edge[];    // ReactFlow стрелки с source/target
}
```

#### Расширенный формат с модулями
```typescript
interface ExtendedBotConfiguration extends BotConfiguration {
  moduleData?: {
    colorZones?: ColorZone[];
    buttonLayouts?: Record<string, ButtonLayoutType>;
    edgeTypes?: Record<string, EdgeType>;
    multiNodeStates?: Record<string, boolean>;
    edgeLabels?: Record<string, string>;
  };
}
```

## 02.03.12.01.03 - Основные методы

### 02.03.12.01.03.01 - convertToIntegratedFormat()
**Индекс:** `@index 02.03.12.01.03.01`

Конвертирует данные из формата приложения в формат IntegratedEditor.

```typescript
static convertToIntegratedFormat(botData: BotConfiguration): IntegratedEditorData
```

**Алгоритм:**
1. Конвертация узлов: `BotNodeData` → `ReactFlow Node`
2. Конвертация соединений: `BotConnectionData` → `ReactFlow Edge`
3. Добавление служебных полей (label, width, height)

### 02.03.12.01.03.02 - convertFromIntegratedFormat()
**Индекс:** `@index 02.03.12.01.03.02`

Конвертирует данные из формата IntegratedEditor обратно в формат приложения.

```typescript
static convertFromIntegratedFormat(
  nodes: Node[], 
  edges: Edge[], 
  moduleData?: any
): ExtendedBotConfiguration
```

**Алгоритм:**
1. Конвертация узлов: `ReactFlow Node` → `BotNodeData`
2. Конвертация стрелок: `ReactFlow Edge` → `BotConnectionData`
3. Сохранение данных модулей в отдельной секции

### 02.03.12.01.03.03 - applyModuleData()
**Индекс:** `@index 02.03.12.01.03.03`

Применяет данные модулей к узлам и стрелкам.

```typescript
static applyModuleData(
  nodes: Node[], 
  edges: Edge[], 
  moduleData: ExtendedBotConfiguration['moduleData']
): { nodes: Node[], edges: Edge[] }
```

**Поддерживаемые модульные данные:**
- `buttonLayouts` - расположение кнопок узлов
- `edgeTypes` - типы стрелок
- `multiNodeStates` - состояния разворачивания узлов
- `edgeLabels` - подписи на стрелках

### 02.03.12.01.03.04 - extractModuleData()
**Индекс:** `@index 02.03.12.01.03.04`

Извлекает данные модулей из узлов и стрелок.

```typescript
static extractModuleData(
  nodes: Node[], 
  edges: Edge[], 
  colorZones: ColorZone[] = []
): ExtendedBotConfiguration['moduleData']
```

## 02.03.12.01.04 - Обратная совместимость

### 02.03.12.01.04.01 - repairBotData()
**Индекс:** `@index 02.03.12.01.04.01`

Исправляет поврежденные данные бота.

```typescript
static repairBotData(botData: any): { 
  repairedData: BotConfiguration; 
  repairs: string[] 
}
```

**Типы исправлений:**
- Добавление отсутствующих ID узлов и соединений
- Установка позиций по умолчанию для узлов
- Удаление соединений с несуществующими узлами
- Создание пустых объектов для переменных и настроек

### 02.03.12.01.04.02 - migrateBotData()
**Индекс:** `@index 02.03.12.01.04.02`

Мигрирует данные бота из старых форматов в новый.

```typescript
static migrateBotData(botData: any, fromVersion: string = 'unknown'): { 
  migratedData: BotConfiguration; 
  migrations: string[] 
}
```

**Поддерживаемые миграции:**
- Версия 1.0 → 2.0 (старый формат команд)
- Добавление категорий для узлов
- Добавление портов для соединений

### 02.03.12.01.04.03 - validateRuntimeCompatibility()
**Индекс:** `@index 02.03.12.01.04.03`

Проверяет совместимость данных с системой выполнения.

```typescript
static validateRuntimeCompatibility(botData: BotConfiguration): {
  isCompatible: boolean;
  issues: string[];
  recommendations: string[];
}
```

**Проверки:**
- Наличие точек входа (entry-point, command, trigger-command)
- Наличие узлов действий (send-message, interactive-menu)
- Обнаружение изолированных узлов

## 02.03.12.01.05 - Валидация данных

### 02.03.12.01.05.01 - validateBotData()
**Индекс:** `@index 02.03.12.01.05.01`

Валидирует корректность данных бота.

```typescript
static validateBotData(botData: BotConfiguration): { 
  isValid: boolean; 
  errors: string[] 
}
```

**Проверки:**
- Наличие обязательных полей (nodes, connections)
- Корректность структуры узлов (id, type, position)
- Валидность соединений (существование узлов)

## 02.03.12.01.06 - Утилиты

### 02.03.12.01.06.01 - createBackup()
**Индекс:** `@index 02.03.12.01.06.01`

Создает резервную копию данных перед миграцией.

### 02.03.12.01.06.02 - cloneBotConfiguration()
**Индекс:** `@index 02.03.12.01.06.02`

Выполняет глубокое клонирование конфигурации бота.

### 02.03.12.01.06.03 - createEmptyBotConfiguration()
**Индекс:** `@index 02.03.12.01.06.03`

Создает пустую конфигурацию бота.

## 02.03.12.01.07 - Тестирование

### Созданные тесты
- `test/data-adapter-test.js` - полный набор тестов всех функций
- `test/simple-data-adapter-test.js` - быстрый тест основной функциональности
- `test/backward-compatibility-test.js` - тест обратной совместимости
- `test/data-repair-test.js` - тест исправления поврежденных данных

### Покрытие тестами
- ✅ Конвертация туда-обратно без потери данных
- ✅ Применение и извлечение данных модулей
- ✅ Валидация корректных и некорректных данных
- ✅ Исправление поврежденных данных
- ✅ Миграция между версиями
- ✅ Проверка совместимости с системой выполнения

## 02.03.12.01.08 - Использование

### Базовое использование
```typescript
import DataAdapter from './DataAdapter';

// Загрузка существующего бота
const botData = loadBotFromFile('bot.json');

// Конвертация в формат IntegratedEditor
const integratedData = DataAdapter.convertToIntegratedFormat(botData);

// Работа в IntegratedEditor...

// Конвертация обратно
const updatedBotData = DataAdapter.convertFromIntegratedFormat(
  integratedData.nodes,
  integratedData.edges,
  moduleData
);
```

### Исправление поврежденных данных
```typescript
// Исправление поврежденных данных
const { repairedData, repairs } = DataAdapter.repairBotData(corruptedData);
console.log('Выполнено исправлений:', repairs.length);

// Проверка совместимости
const compatibility = DataAdapter.validateRuntimeCompatibility(repairedData);
if (!compatibility.isCompatible) {
  console.log('Проблемы:', compatibility.issues);
  console.log('Рекомендации:', compatibility.recommendations);
}
```

## 02.03.12.01.09 - Связанная документация

- [ModuleIntegration](05-module-integration.md) - Система интеграции модулей
- [IntegratedEditor](../IntegratedEditor/README.md) - Интегрированный редактор
- [Testing Guide](../../99-reference/05-testing-guide.md) - Руководство по тестированию

---

**Статус:** ✅ Полностью реализовано и протестировано  
**Версия:** 1.0  
**Последнее обновление:** 08.01.2025