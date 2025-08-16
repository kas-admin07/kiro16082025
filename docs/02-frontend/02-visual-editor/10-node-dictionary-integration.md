# Интеграция словаря узлов с визуальным редактором

**Дата создания:** 10.08.2025  
**Статус:** ✅ Завершено  
**Связанные задачи:** Задача 25

## 📋 Обзор

Интеграция словаря узлов (`data/node-dictionary/`) с визуальным редактором обеспечивает динамическое создание узлов на основе централизованного словаря. Это позволяет легко добавлять новые типы узлов без изменения кода фронтенда.

## 🏗️ Архитектура интеграции

### Компоненты системы

```
┌─────────────────────────────────────────────────────────────┐
│                    Визуальный редактор                      │
├─────────────────────────────────────────────────────────────┤
│  UnifiedNodePanel                                           │
│  ├── NodeDictionaryService ──────────────────────────────┐  │
│  ├── Статические категории (nodeCategories.ts)          │  │
│  └── Объединенная логика отображения                     │  │
├─────────────────────────────────────────────────────────────┤
│                         API                                 │
│  /api/node-dictionary ──────────────────────────────────────┤
│  ├── GET / - полный словарь                              │  │
│  ├── GET /node/:key - конкретный узел                    │  │
│  ├── GET /category/:category - узлы по категории         │  │
│  └── GET /stats - статистика словаря                     │  │
├─────────────────────────────────────────────────────────────┤
│                    Словарь узлов                            │
│  data/node-dictionary/                                      │
│  ├── index.js - главный класс NodeDictionary             │  │
│  ├── BaseNodeCategory.js - базовый класс категории       │  │
│  ├── triggers.js - триггеры                              │  │
│  ├── actions.js - действия                               │  │
│  ├── conditions.js - условия                             │  │
│  └── data.js - узлы данных                               │  │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 NodeDictionaryService

### Основные методы

```typescript
class NodeDictionaryService {
  // Singleton паттерн
  static getInstance(): NodeDictionaryService
  
  // Инициализация с загрузкой данных из API
  async initialize(): Promise<void>
  
  // Получение категорий
  getCategories(): string[]
  
  // Получение узлов по категории
  getNodesByCategory(category: string): any[]
  
  // Получение всех узлов
  getAllNodes(): any[]
  
  // Поиск узлов
  searchNodes(query: string): any[]
  
  // Создание узла из словаря
  createNodeFromDictionary(nodeType: string, position: Position): Node
  
  // Проверка инициализации
  isInitialized(): boolean
}
```

### Пример использования

```typescript
// Инициализация сервиса
const service = NodeDictionaryService.getInstance();
await service.initialize();

// Получение категорий
const categories = service.getCategories();
// ['triggers', 'actions', 'conditions', 'data']

// Получение узлов категории
const triggers = service.getNodesByCategory('triggers');

// Поиск узлов
const searchResults = service.searchNodes('сообщение');

// Создание узла
const newNode = service.createNodeFromDictionary('send_message', { x: 100, y: 200 });
```

## 🎨 Интеграция с UnifiedNodePanel

### Единый источник данных через useNodeDictionary

**ОБНОВЛЕНО 11.08.2025:** UnifiedNodePanel теперь использует только один источник узлов - useNodeDictionary (NodeTypesService).

Статические определения NODE_DEFINITIONS и система NodeRegistry удалены для упрощения архитектуры.

```typescript
// Используется только данные из NodeTypesService
const { 
  configurations, 
  loading: isLoading, 
  error,
  isReady,
  getConfigurationsByCategory
} = useNodeTypes();

const getNodesForCategory = (category: string) => {
  // Только узлы из словаря через API
  return isReady && !isLoading && configurations.length > 0
    ? getConfigurationsByCategory(category)
    : [];
};
```

### Состояние загрузки

```typescript
const [isLoading, setIsLoading] = useState<boolean>(true);
const [dictionaryNodes, setDictionaryNodes] = useState<any[]>([]);

useEffect(() => {
  const initializeDictionary = async () => {
    try {
      const service = NodeDictionaryService.getInstance();
      if (!service.isInitialized()) {
        await service.initialize();
      }
      
      const nodes = service.getAllNodes();
      setDictionaryNodes(nodes);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load dictionary nodes:', error);
      setIsLoading(false);
    }
  };
  
  initializeDictionary();
}, []);
```

## 🌐 API Endpoints

### GET /api/node-dictionary

Возвращает полный словарь узлов, организованный по категориям.

**Ответ:**
```json
{
  "triggers": [
    {
      "key": "message_trigger",
      "name": "Триггер сообщения",
      "description": "Запускается при получении сообщения",
      "category": "triggers",
      "type": "message_trigger",
      "defaultData": {
        "messageType": "text",
        "pattern": ""
      }
    }
  ],
  "actions": [...],
  "conditions": [...],
  "data": [...]
}
```

### GET /api/node-dictionary/node/:key

Возвращает конкретный узел по ключу.

**Пример:** `/api/node-dictionary/node/send_message`

### GET /api/node-dictionary/category/:category

Возвращает все узлы указанной категории.

**Пример:** `/api/node-dictionary/category/triggers`

### GET /api/node-dictionary/stats

Возвращает статистику словаря.

**Ответ:**
```json
{
  "totalNodes": 15,
  "totalCategories": 4,
  "categoriesStats": {
    "triggers": 4,
    "actions": 6,
    "conditions": 3,
    "data": 2
  }
}
```

## 🧪 Тестирование

### Структура тестов

1. **NodeDictionaryService Tests** - тестирование основной логики сервиса
2. **Integration Tests** - тестирование интеграции с UnifiedNodePanel
3. **API Tests** - тестирование REST API endpoints

### Запуск тестов

```bash
# Все тесты интеграции словаря
node test/run-node-dictionary-tests.js

# Конкретный набор тестов
node test/run-node-dictionary-tests.js service
node test/run-node-dictionary-tests.js integration
node test/run-node-dictionary-tests.js api

# Проверка готовности системы
node test/run-node-dictionary-tests.js --check
```

### Покрытие тестами

- ✅ Инициализация сервиса
- ✅ Singleton паттерн
- ✅ Загрузка данных из API
- ✅ Получение категорий и узлов
- ✅ Поиск узлов
- ✅ Создание узлов из словаря
- ✅ Объединение статических и динамических данных
- ✅ Фильтрация и поиск в панели
- ✅ API endpoints
- ✅ Обработка ошибок

## 🔄 Жизненный цикл узла

### 1. Определение в словаре

```javascript
// data/node-dictionary/actions.js
{
  key: 'send_message',
  name: 'Отправить сообщение',
  description: 'Отправляет сообщение пользователю',
  category: 'actions',
  type: 'send_message',
  defaultData: {
    text: 'Привет!',
    parseMode: 'HTML'
  },
  parameters: [
    {
      name: 'text',
      type: 'string',
      required: true,
      description: 'Текст сообщения'
    }
  ]
}
```

### 2. Загрузка через API

```typescript
// Автоматическая загрузка при инициализации
const service = NodeDictionaryService.getInstance();
await service.initialize(); // Загружает данные из /api/node-dictionary
```

### 3. Отображение в панели

```typescript
// UnifiedNodePanel объединяет статические и динамические узлы
const nodes = getNodesForCategory('actions');
// Содержит как статические узлы, так и узлы из словаря
```

### 4. Создание экземпляра

```typescript
// При drag-and-drop создается экземпляр узла
const newNode = service.createNodeFromDictionary('send_message', position);
// Результат: полноценный узел с уникальным ID и данными по умолчанию
```

## 🚀 Преимущества интеграции

### Для разработчиков

- **Централизованное управление** - все узлы в одном месте
- **Легкое добавление** - новые узлы без изменения фронтенда
- **Типизация** - четкая структура данных узлов
- **Тестируемость** - изолированная логика

### Для пользователей

- **Динамическое обновление** - новые узлы появляются автоматически
- **Быстрый поиск** - поиск по всем узлам одновременно
- **Категоризация** - логическая группировка узлов
- **Консистентность** - единообразное поведение узлов

## 🔧 Настройка и конфигурация

### Добавление нового типа узла

1. **Создать определение в словаре:**
```javascript
// data/node-dictionary/actions.js
{
  key: 'new_action',
  name: 'Новое действие',
  description: 'Описание нового действия',
  category: 'actions',
  type: 'new_action',
  defaultData: {
    parameter1: 'default_value'
  }
}
```

2. **Узел автоматически появится в панели** после перезагрузки страницы

3. **Добавить обработку в ExecutionEngine** (если нужно):
```javascript
// utils/ExecutionEngine.js
case 'new_action':
  // Логика выполнения нового действия
  break;
```

### Настройка поиска

Поиск работает по полям:
- `name` - название узла
- `description` - описание узла
- `category` - категория узла

Поиск не чувствителен к регистру и поддерживает частичные совпадения.

## 🐛 Устранение неполадок

### Узлы не загружаются

1. Проверить доступность API:
```bash
curl http://localhost:3002/api/node-dictionary
```

2. Проверить консоль браузера на ошибки

3. Убедиться, что сервер запущен и маршрут подключен

### Узлы не отображаются

**ОБНОВЛЕНО 11.08.2025:** Проверить инициализацию useNodeDictionary - все узлы теперь загружаются только из словаря через API.

### Ошибки инициализации

1. Проверить формат данных словаря
2. Убедиться, что все обязательные поля присутствуют
3. Проверить сетевое соединение

## 📈 Метрики и мониторинг

### Ключевые метрики

- Время загрузки словаря
- Количество узлов по категориям
- Частота использования поиска
- Ошибки инициализации

### Логирование

```typescript
// Включено логирование в NodeDictionaryService
console.log('NodeDictionaryService initialized with categories:', categories);
console.log('Dictionary nodes loaded:', nodes.length);
```

## 🔮 Планы развития

### Краткосрочные

- ✅ Базовая интеграция
- ✅ API endpoints
- ✅ Тестирование
- ⏳ Кэширование данных словаря
- ⏳ Оптимизация поиска

### Долгосрочные

- 🔄 Горячая перезагрузка словаря
- 🔄 Пользовательские узлы
- 🔄 Версионирование словаря
- 🔄 Валидация схем узлов
- 🔄 Экспорт/импорт словарей

## 📚 Связанные документы

- [Архитектура визуального редактора](./01-architecture.md)
- [Система узлов](./04-multi-node-system.md)
- [API Reference](../../05-api/README.md)
- [Словарь узлов](../../04-data/node-dictionary.md)
- [Тестирование](../../99-reference/05-testing-guide.md)

---

**Автор:** Kiro AI Assistant  
**Последнее обновление:** 10.08.2025