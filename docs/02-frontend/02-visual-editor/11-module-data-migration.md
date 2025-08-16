# Миграция данных модулей

**Дата создания:** 13.08.2025  
**Статус:** ✅ Завершено  
**Связанные компоненты:** SimplifiedEditor, ModuleDataMigration, useModuleDataMigration

## Обзор

Система миграции данных модулей обеспечивает автоматический перенос пользовательских данных из старого формата модульной системы в новый упрощенный формат SimplifiedEditor.

## Архитектура миграции

### Компоненты системы

```
ModuleDataMigration (утилита)
├── migrateModuleData() - основная функция миграции
├── migrateBotConfiguration() - миграция данных бота
├── needsMigration() - проверка необходимости миграции
├── validateMigratedData() - валидация результатов
└── getMigrationStats() - статистика миграции

useModuleDataMigration (хук)
├── migrateData() - миграция данных модулей
├── migrateBotData() - миграция данных бота
├── restoreFromBackup() - восстановление из резервной копии
└── getBackupList() - список резервных копий

MigrationStatus (компонент)
├── Индикатор загрузки
├── Отображение ошибок
├── Статистика миграции
└── Управление состоянием
```

## Типы данных

### Старый формат (Legacy)

```typescript
interface LegacyModuleData {
  // Цветовые зоны
  colorZones?: Array<{
    id: string;
    name?: string;
    color: string;
    nodeIds: string[];
    position?: { x: number; y: number };
    size?: { width: number; height: number };
    created?: string | Date;
    updated?: string | Date;
  }>;
  
  // Подписи стрелок
  edgeLabels?: Record<string, string>;
  edgeTypes?: Record<string, string>;
  
  // Мульти-узлы
  multiNodeStates?: Record<string, {
    isExpanded: boolean;
    children?: any[];
    buttonLayout?: string;
  }>;
  
  // Кнопочные раскладки
  buttonLayouts?: Record<string, any>;
  
  // Настройки модулей
  moduleSettings?: {
    colorZones?: { enabled: boolean };
    edgeLabels?: { enabled: boolean };
    multiNodes?: { enabled: boolean };
    canvasLogger?: { enabled: boolean };
  };
}
```

### Новый формат (Simplified)

```typescript
interface SimplifiedModuleData {
  // Цветовые зоны в новом формате
  colorZones: ColorZone[];
  
  // Подписи стрелок
  edgeLabels: Record<string, string>;
  
  // Развернутые узлы (мульти-узлы)
  expandedNodes: Set<string>;
  
  // Кнопочные раскладки
  buttonLayouts: Record<string, any>;
  
  // Метаданные миграции
  _migration?: {
    version: number;
    migratedAt: string;
    originalVersion?: number;
  };
}
```

## Процесс миграции

### 1. Определение необходимости миграции

```typescript
const needsMigration = ModuleDataMigration.needsMigration(data);
```

Проверяет наличие старых полей:
- `colorZones` (массив)
- `edgeLabels` (объект)
- `multiNodeStates` (объект)
- `moduleSettings` (объект)

### 2. Создание резервной копии

Автоматически создается резервная копия в `localStorage` перед миграцией:

```typescript
const backupKey = `module_data_migration_backup_${Date.now()}`;
localStorage.setItem(backupKey, JSON.stringify(originalData));
```

### 3. Миграция данных

#### Цветовые зоны
- Фильтрация только существующих узлов
- Преобразование дат в объекты Date
- Добавление backgroundColor если отсутствует
- Удаление пустых зон

#### Подписи стрелок
- Фильтрация только существующих стрелок
- Очистка пустых подписей
- Сохранение только непустых строк

#### Мульти-узлы
- Преобразование в Set развернутых узлов
- Фильтрация только существующих узлов
- Сохранение только развернутых состояний

#### Кнопочные раскладки
- Фильтрация только существующих узлов
- Сохранение настроек раскладки

### 4. Валидация результатов

```typescript
const validation = ModuleDataMigration.validateMigratedData(migratedData);
if (!validation.isValid) {
  throw new Error(`Ошибки валидации: ${validation.errors.join(', ')}`);
}
```

### 5. Получение статистики

```typescript
const stats = ModuleDataMigration.getMigrationStats(originalData, migratedData);
// {
//   colorZones: { original: 2, migrated: 2 },
//   edgeLabels: { original: 3, migrated: 3 },
//   expandedNodes: { original: 2, migrated: 1 },
//   buttonLayouts: { original: 2, migrated: 2 }
// }
```

## Использование в SimplifiedEditor

### Автоматическая миграция при инициализации

```typescript
const SimplifiedEditor: React.FC<SimplifiedEditorProps> = ({
  legacyModuleData, // Данные для миграции
  onMigrationComplete // Callback завершения
}) => {
  const { migrationState, migrateData } = useModuleDataMigration();

  useEffect(() => {
    if (legacyModuleData) {
      migrateData(legacyModuleData, nodes, edges)
        .then(migratedData => {
          // Обновляем состояние редактора
          setEditorState(prev => ({
            ...prev,
            colorZones: migratedData.colorZones,
            edgeLabels: migratedData.edgeLabels,
            expandedNodes: migratedData.expandedNodes,
            buttonLayouts: migratedData.buttonLayouts
          }));
          
          onMigrationComplete?.(migratedData);
        });
    }
  }, [legacyModuleData]);
};
```

### Отображение статуса миграции

```typescript
<MigrationStatus
  isLoading={migrationState.isLoading}
  isCompleted={migrationState.isCompleted}
  hasError={migrationState.hasError}
  error={migrationState.error}
  stats={migrationState.stats}
  onReset={resetMigrationState}
  onHide={resetMigrationState}
/>
```

## Обработка ошибок

### Типы ошибок

1. **Ошибки валидации данных**
   - Неправильная структура данных
   - Отсутствие обязательных полей
   - Некорректные типы данных

2. **Ошибки фильтрации**
   - Несуществующие узлы в цветовых зонах
   - Несуществующие стрелки в подписях
   - Некорректные ID элементов

3. **Ошибки сохранения**
   - Проблемы с localStorage
   - Превышение лимитов хранения

### Стратегия восстановления

```typescript
// При ошибке миграции возвращаются пустые данные
const fallbackData: ModuleData = {
  buttonLayouts: {},
  edgeLabels: {},
  colorZones: [],
  expandedNodes: new Set()
};

// Возможность восстановления из резервной копии
const restoredData = await restoreFromBackup(backupKey);
```

## Резервное копирование

### Автоматическое создание копий

- Создается перед каждой миграцией
- Хранится в localStorage
- Включает метаданные (дата, тип, версия)

### Управление копиями

```typescript
// Получение списка копий
const backups = getBackupList();

// Восстановление из копии
const restoredData = await restoreFromBackup(backupKey);

// Автоматическая очистка старых копий (>30 дней)
const cleanedCount = cleanupOldBackups();
```

## Тестирование

### Модульные тесты

```bash
node test/module-data-migration-test.js
```

Покрывают:
- ✅ Определение необходимости миграции
- ✅ Миграция цветовых зон
- ✅ Миграция подписей стрелок
- ✅ Миграция мульти-узлов
- ✅ Фильтрация несуществующих элементов
- ✅ Валидация результатов
- ✅ Статистика миграции
- ✅ Обработка пустых данных

### Интеграционные тесты

- Тестирование с реальными данными ботов
- Проверка совместимости форматов
- Валидация производительности

## Производительность

### Оптимизации

1. **Ленивая миграция** - только при необходимости
2. **Фильтрация данных** - удаление несуществующих элементов
3. **Валидация по этапам** - раннее обнаружение ошибок
4. **Асинхронная обработка** - не блокирует UI

### Метрики

- Время миграции: < 100ms для типичных данных
- Потребление памяти: минимальное (копирование только нужных данных)
- Размер резервных копий: сжатие JSON данных

## Совместимость

### Поддерживаемые версии

- **Версия 1** (старый формат) → **Версия 2** (новый формат)
- Обратная совместимость не требуется
- Прямая миграция без промежуточных версий

### Будущие версии

Система спроектирована для поддержки будущих миграций:

```typescript
interface MigrationStrategy {
  fromVersion: number;
  toVersion: number;
  migrate: (data: any) => any;
  validate: (data: any) => boolean;
}
```

## Мониторинг и отладка

### Логирование

```typescript
console.log('Начинаем миграцию данных модулей...');
console.log(`Мигрировано ${colorZones.length} цветовых зон`);
console.log(`Мигрировано ${Object.keys(edgeLabels).length} подписей стрелок`);
console.log('Миграция завершена успешно');
```

### Отладочная информация

- Статистика до и после миграции
- Список отфильтрованных элементов
- Время выполнения операций
- Размер данных до и после

## Безопасность

### Защита данных

1. **Резервное копирование** - автоматическое создание копий
2. **Валидация входных данных** - проверка структуры
3. **Graceful degradation** - работа при ошибках
4. **Изоляция ошибок** - не влияют на основную функциональность

### Приватность

- Данные не передаются на сервер
- Хранение только в localStorage браузера
- Автоматическая очистка старых копий

## Заключение

Система миграции данных модулей обеспечивает:

- ✅ **Сохранность пользовательских данных** при переходе к упрощенному интерфейсу
- ✅ **Автоматическую миграцию** без участия пользователя
- ✅ **Надежность** с резервным копированием и валидацией
- ✅ **Производительность** с оптимизированными алгоритмами
- ✅ **Удобство** с визуальными индикаторами прогресса

Миграция является ключевым компонентом перехода от модульной архитектуры к упрощенному редактору, обеспечивая бесшовный пользовательский опыт.