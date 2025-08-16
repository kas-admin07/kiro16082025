# Адаптер данных узлов (NodeDataAdapter)

## Обзор

NodeDataAdapter - это утилита для преобразования данных узлов из старого формата в новый формат ImprovedNode, обеспечивая современное отображение с превью содержимого.

## Назначение

Адаптер решает задачу обратной совместимости, позволяя существующим ботам автоматически отображаться в новом улучшенном стиле без изменения их исходных данных.

## Архитектура

### Основные функции

```typescript
interface NodeDataAdapter {
  adaptNodeData(nodeType: string, originalData: any): ImprovedNodeData;
  getCategory(type: string): 'trigger' | 'action' | 'condition' | 'data';
  getIcon(type: string): string;
  getLabel(type: string, data: any): string;
  getPreviewContent(type: string, data: any): ContentPreview;
}
```

### Типы данных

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

## Поддерживаемые типы узлов

### Триггеры (trigger)
- **trigger-command** - Команды бота (/start, /help)
- **webhook-trigger** - Webhook триггеры
- **start-node** - Стартовые узлы

### Действия (action)
- **send_message** - Отправка сообщений
- **send_photo** - Отправка изображений
- **interactive-menu** - Интерактивные меню
- **http-request** - HTTP запросы

### Условия (condition)
- **text-condition** - Проверка текста
- **user-condition** - Проверка пользователя
- **switch-condition** - Условные переходы

### Данные (data)
- **random_number** - Генерация случайных чисел
- **load-data** - Загрузка данных
- **save-data** - Сохранение данных

## Цветовая схема

Каждая категория имеет свою цветовую кодировку:

```css
/* Триггеры - зеленый */
.trigger { border-left: 4px solid #10b981; }

/* Действия - синий */
.action { border-left: 4px solid #3b82f6; }

/* Условия - оранжевый */
.condition { border-left: 4px solid #f59e0b; }

/* Данные - фиолетовый */
.data { border-left: 4px solid #8b5cf6; }
```

## Примеры адаптации

### Команда триггер
```javascript
// Исходные данные
const originalData = {
  type: "trigger-command",
  command: "/start",
  description: "Начать работу с ботом"
};

// Адаптированные данные
const adaptedData = {
  label: "Команда /start",
  icon: "⚡",
  category: "trigger",
  content: {
    text: "Команда: /start"
  },
  isEntryPoint: true
};
```

### Отправка сообщения
```javascript
// Исходные данные
const originalData = {
  type: "send_message",
  text: "Добро пожаловать в наш бот!",
  parse_mode: "HTML"
};

// Адаптированные данные
const adaptedData = {
  label: "Отправить сообщение",
  icon: "💬",
  category: "action",
  content: {
    text: "Добро пожаловать в наш бот!"
  }
};
```

### Интерактивное меню
```javascript
// Исходные данные
const originalData = {
  type: "interactive-menu",
  text: "Выберите действие:",
  buttons: [
    { text: "Каталог", callback_data: "catalog" },
    { text: "Поддержка", callback_data: "support" }
  ]
};

// Адаптированные данные
const adaptedData = {
  label: "Интерактивное меню",
  icon: "📋",
  category: "action",
  content: {
    text: "Выберите действие:",
    buttons: [
      { text: "Каталог", primary: true },
      { text: "Поддержка" }
    ]
  }
};
```

## Использование

### В компоненте ImprovedNode

```typescript
import { NodeDataAdapter } from '../../../utils/NodeDataAdapter';

const ImprovedNode = ({ data, ...props }) => {
  // Адаптация данных при необходимости
  const adaptedData = data.type ? 
    NodeDataAdapter.adaptNodeData(data.type, data) : 
    data;

  return (
    <div className={`improved-node ${adaptedData.category}`}>
      <div className="node-header">
        <span className="node-icon">{adaptedData.icon}</span>
        <span className="node-label">{adaptedData.label}</span>
      </div>
      
      {adaptedData.content && (
        <div className="node-content">
          {adaptedData.content.text && (
            <div className="content-text">{adaptedData.content.text}</div>
          )}
          
          {adaptedData.content.buttons && (
            <div className="content-buttons">
              {adaptedData.content.buttons.map((button, index) => (
                <span 
                  key={index} 
                  className={`button-preview ${button.primary ? 'primary' : ''}`}
                >
                  {button.text}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
```

### В IntegratedEditor

```typescript
import { NodeDataAdapter } from '../../../utils/NodeDataAdapter';

const nodeTypesConfig = {
  'trigger-command': (props) => (
    <ImprovedNode 
      {...props} 
      data={NodeDataAdapter.adaptNodeData('trigger-command', props.data)}
    />
  ),
  'send_message': (props) => (
    <ImprovedNode 
      {...props} 
      data={NodeDataAdapter.adaptNodeData('send_message', props.data)}
    />
  ),
  // ... другие типы
};
```

## Обработка ошибок

### Fallback для неизвестных типов

```typescript
const adaptNodeData = (nodeType: string, originalData: any): ImprovedNodeData => {
  try {
    // Попытка адаптации
    return performAdaptation(nodeType, originalData);
  } catch (error) {
    console.warn(`Не удалось адаптировать узел типа ${nodeType}:`, error);
    
    // Fallback - базовое отображение
    return {
      label: originalData.label || nodeType,
      icon: "⚙️",
      category: "data",
      content: {
        text: "Нажмите для настройки",
        status: "warning"
      }
    };
  }
};
```

### Логирование

```typescript
const logAdaptation = (nodeType: string, success: boolean, data?: any) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`NodeDataAdapter: ${nodeType} - ${success ? 'SUCCESS' : 'FAILED'}`, data);
  }
};
```

## Производительность

### Кэширование результатов

```typescript
const adaptationCache = new Map<string, ImprovedNodeData>();

const adaptNodeDataCached = (nodeType: string, originalData: any): ImprovedNodeData => {
  const cacheKey = `${nodeType}_${JSON.stringify(originalData)}`;
  
  if (adaptationCache.has(cacheKey)) {
    return adaptationCache.get(cacheKey)!;
  }
  
  const result = adaptNodeData(nodeType, originalData);
  adaptationCache.set(cacheKey, result);
  
  return result;
};
```

### Метрики

- **Время адаптации:** ~1-2ms на узел
- **Использование памяти:** Минимальное (только кэш)
- **Поддерживаемые типы:** 15+ типов узлов

## Тестирование

### Модульные тесты

```typescript
describe('NodeDataAdapter', () => {
  test('адаптирует команду триггер', () => {
    const result = NodeDataAdapter.adaptNodeData('trigger-command', {
      command: '/start',
      description: 'Начать'
    });
    
    expect(result.label).toBe('Команда /start');
    expect(result.category).toBe('trigger');
    expect(result.icon).toBe('⚡');
  });
  
  test('обрабатывает неизвестный тип', () => {
    const result = NodeDataAdapter.adaptNodeData('unknown-type', {});
    
    expect(result.label).toBe('unknown-type');
    expect(result.category).toBe('data');
    expect(result.content?.status).toBe('warning');
  });
});
```

## Расширение

### Добавление нового типа узла

1. Добавьте маппинг в `getCategory()`:
```typescript
case 'new-node-type':
  return 'action';
```

2. Добавьте иконку в `getIcon()`:
```typescript
case 'new-node-type':
  return '🆕';
```

3. Добавьте логику превью в `getPreviewContent()`:
```typescript
case 'new-node-type':
  return {
    text: data.customText || 'Новый узел',
    status: 'success'
  };
```

## Связанные файлы

- **Реализация:** `frontend/src/utils/NodeDataAdapter.ts`
- **Тесты:** `test/node-data-adapter-test.js`
- **Компонент:** `frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx`
- **Интеграция:** `frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx`

## Миграция

При обновлении существующих ботов адаптер автоматически преобразует данные без изменения исходных файлов. Это обеспечивает:

- ✅ Обратную совместимость
- ✅ Современное отображение
- ✅ Сохранение данных в исходном формате
- ✅ Плавный переход на новый интерфейс