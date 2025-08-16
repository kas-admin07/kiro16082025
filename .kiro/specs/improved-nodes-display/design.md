# Дизайн улучшения отображения узлов

## Обзор

Система будет использовать адаптер данных для преобразования существующих узлов в формат ImprovedNode, обеспечивая современное отображение с сохранением всей функциональности.

## Архитектура

### Компоненты системы

1. **NodeDataAdapter** - адаптер для преобразования данных узлов
2. **ImprovedNode** - улучшенный компонент узла с превью
3. **IntegratedEditor** - обновленный редактор с поддержкой новых узлов
4. **BuildProcess** - автоматизированный процесс сборки

### Схема работы

```
Загрузка бота → NodeDataAdapter → ImprovedNode → Отображение
     ↓              ↓                ↓            ↓
Старые данные → Адаптация → Новый стиль → Превью содержимого
```

## Компоненты и интерфейсы

### NodeDataAdapter

```typescript
interface NodeDataAdapter {
  adaptNodeData(nodeType: string, originalData: any): ImprovedNodeData;
  getCategory(type: string): 'trigger' | 'action' | 'condition' | 'data';
  getIcon(type: string): string;
  getLabel(type: string, data: any): string;
  getPreviewContent(type: string, data: any): ContentPreview;
}
```

### ImprovedNode

```typescript
interface ImprovedNodeData {
  label: string;
  description?: string;
  icon?: string;
  category: 'trigger' | 'action' | 'condition' | 'data';
  content?: ContentPreview;
  isEntryPoint?: boolean;
}

interface ContentPreview {
  text?: string;
  buttons?: Array<{ text: string; primary?: boolean }>;
  status?: 'success' | 'error' | 'warning';
}
```

### BuildProcess

```typescript
interface BuildProcess {
  watchFiles(): void;
  buildFrontend(): Promise<BuildResult>;
  notifyCompletion(result: BuildResult): void;
  checkServerStatus(): ServerStatus;
}
```

## Модели данных

### Маппинг типов узлов

| Тип узла | Категория | Иконка | Превью |
|----------|-----------|--------|--------|
| trigger-command | trigger | ⚡ | Команда (/start) |
| send_message | action | 💬 | Текст сообщения |
| random_number | data | 📊 | Диапазон (1-100) |
| interactive-menu | action | 📋 | Кнопки меню |

### Цветовая схема

- **Триггеры**: зеленая левая граница (#10b981)
- **Действия**: синяя левая граница (#3b82f6)  
- **Условия**: оранжевая левая граница (#f59e0b)
- **Данные**: фиолетовая левая граница (#8b5cf6)

## Обработка ошибок

### Стратегии fallback

1. **Неизвестный тип узла** → использовать базовый стиль с техническим названием
2. **Отсутствие данных** → показать заглушку "Нажмите для настройки"
3. **Ошибка адаптации** → логировать ошибку, использовать исходные данные

### Логирование

```typescript
interface AdapterLogger {
  logAdaptation(nodeType: string, success: boolean): void;
  logError(nodeId: string, error: Error): void;
  logPerformance(adaptationTime: number): void;
}
```

## Стратегия тестирования

### Модульные тесты

1. **NodeDataAdapter** - тестирование всех типов узлов
2. **ImprovedNode** - рендеринг с различными данными
3. **BuildProcess** - автоматизация сборки

### Интеграционные тесты

1. **Загрузка существующих ботов** - проверка адаптации
2. **Сохранение данных** - проверка обратной совместимости
3. **Производительность** - время адаптации узлов

### E2E тесты

1. **Полный цикл редактирования** - от загрузки до сохранения
2. **Различные типы узлов** - проверка всех поддерживаемых типов
3. **Процесс разработки** - сборка и перезапуск сервера