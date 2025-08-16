# Дизайн критических UX исправлений редактора

## Обзор

Данный документ описывает архитектурное решение для исправления критических проблем UX в визуальном редакторе ботов. Основа решения - переход на архитектуру "словарь узлов + ключи" для обеспечения связи между визуальной схемой и исполняемым кодом.

## Архитектура

### Компоненты системы

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Левая панель  │    │  Словарь узлов   │    │  Схема бота     │
│   (UI)          │◄──►│  (Dictionary)    │◄──►│  (Keys + Params)│
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ Группировка     │    │ Исполняемый код  │    │ Генератор кода  │
│ узлов           │    │ блоков           │    │ (Runtime)       │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Структуры данных

### 1. Словарь узлов (data/node-dictionary.json)

```json
{
  "version": "2.0",
  "lastUpdated": "2025-01-15T10:00:00Z",
  "nodes": {
    "START": {
      "name": "Точка запуска",
      "description": "Начальная точка выполнения бота",
      "category": "triggers",
      "icon": "🚀",
      "version": "1.0",
      "code": "// Инициализация бота\nconst context = { chatId, userId, messageId };\nlogger.info('Bot started', context);",
      "parameters": [],
      "outputs": ["next"],
      "immutable": true,
      "usageCount": 1547,
      "tags": ["start", "entry", "init"]
    },
    "SEND_MESSAGE": {
      "name": "Отправить сообщение", 
      "description": "Отправка текстового сообщения пользователю",
      "category": "messages",
      "icon": "📤",
      "version": "1.3",
      "code": "await bot.sendMessage(context.chatId, params.text, {\n  parse_mode: params.parseMode || 'HTML',\n  reply_markup: params.keyboard\n});",
      "parameters": [
        {
          "name": "text",
          "type": "string",
          "required": true,
          "description": "Текст сообщения"
        },
        {
          "name": "parseMode", 
          "type": "enum",
          "values": ["HTML", "Markdown", "none"],
          "default": "HTML",
          "description": "Режим форматирования"
        },
        {
          "name": "keyboard",
          "type": "object",
          "required": false,
          "description": "Клавиатура (опционально)"
        }
      ],
      "outputs": ["success", "error"],
      "immutable": true,
      "usageCount": 2341,
      "tags": ["message", "send", "text"]
    },
    "INLINE_KEYBOARD": {
      "name": "Инлайн клавиатура",
      "description": "Создание инлайн клавиатуры с кнопками",
      "category": "messages", 
      "icon": "⌨️",
      "version": "1.1",
      "code": "const keyboard = {\n  inline_keyboard: params.buttons.map(row => \n    row.map(btn => ({\n      text: btn.text,\n      callback_data: btn.callback\n    }))\n  )\n};\nreturn keyboard;",
      "parameters": [
        {
          "name": "buttons",
          "type": "array",
          "required": true,
          "description": "Массив рядов кнопок"
        }
      ],
      "outputs": ["keyboard"],
      "immutable": true,
      "usageCount": 892,
      "tags": ["keyboard", "inline", "buttons"]
    }
  },
  "categories": {
    "triggers": {
      "name": "СТАРТ И ТРИГГЕРЫ",
      "icon": "🚀",
      "description": "Узлы для запуска и обработки событий",
      "order": 1
    },
    "messages": {
      "name": "СООБЩЕНИЯ И ИНТЕРФЕЙС", 
      "icon": "💬",
      "description": "Узлы для отправки сообщений и создания интерфейса",
      "order": 2
    },
    "conditions": {
      "name": "ЛОГИКА И УСЛОВИЯ",
      "icon": "🔀", 
      "description": "Узлы для проверки условий и ветвления логики",
      "order": 3
    },
    "data": {
      "name": "ДАННЫЕ И ИНТЕГРАЦИИ",
      "icon": "💾",
      "description": "Узлы для работы с данными и внешними сервисами", 
      "order": 4
    }
  }
}
```

### 2. Схема бота (data/bots/bot-example.json)

```json
{
  "id": "example-bot",
  "name": "Пример бота",
  "version": "2.0",
  "schemaVersion": "2.0",
  "token": "encrypted_token_here",
  "flow": [
    {
      "id": "node_1",
      "key": "START",
      "position": { "x": 100, "y": 100 },
      "parameters": {},
      "next": ["node_2"]
    },
    {
      "id": "node_2", 
      "key": "SEND_MESSAGE",
      "position": { "x": 300, "y": 100 },
      "parameters": {
        "text": "Добро пожаловать! Выберите действие:",
        "parseMode": "HTML"
      },
      "next": ["node_3"]
    },
    {
      "id": "node_3",
      "key": "INLINE_KEYBOARD", 
      "position": { "x": 500, "y": 100 },
      "parameters": {
        "buttons": [
          [
            { "text": "Помощь", "callback": "help" },
            { "text": "Настройки", "callback": "settings" }
          ]
        ]
      },
      "next": []
    }
  ],
  "edges": [
    { "id": "e1", "source": "node_1", "target": "node_2" },
    { "id": "e2", "source": "node_2", "target": "node_3" }
  ],
  "metadata": {
    "createdAt": "2025-01-15T10:00:00Z",
    "updatedAt": "2025-01-15T12:00:00Z",
    "migratedFrom": "1.0"
  }
}
```

## Компоненты и интерфейсы

### 1. NodeDictionary (Словарь узлов)

```typescript
interface NodeDictionary {
  version: string;
  lastUpdated: string;
  nodes: Record<string, NodeDefinition>;
  categories: Record<string, CategoryDefinition>;
}

interface NodeDefinition {
  name: string;
  description: string;
  category: string;
  icon: string;
  version: string;
  code: string;
  parameters: ParameterDefinition[];
  outputs: string[];
  immutable: boolean;
  usageCount: number;
  tags: string[];
}

interface ParameterDefinition {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'enum';
  required: boolean;
  description: string;
  default?: any;
  values?: string[]; // для enum
}
```

### 2. BotSchema (Схема бота)

```typescript
interface BotSchema {
  id: string;
  name: string;
  version: string;
  schemaVersion: string;
  token: string;
  flow: FlowNode[];
  edges: FlowEdge[];
  metadata: BotMetadata;
}

interface FlowNode {
  id: string;
  key: string; // Ключ из словаря
  position: { x: number; y: number };
  parameters: Record<string, any>;
  next: string[]; // ID следующих узлов
}

interface FlowEdge {
  id: string;
  source: string;
  target: string;
  condition?: string; // Условие перехода
}
```

### 3. NodePanelManager (Менеджер левой панели)

```typescript
class NodePanelManager {
  private dictionary: NodeDictionary;
  private categories: CategoryDefinition[];

  constructor(dictionary: NodeDictionary) {
    this.dictionary = dictionary;
    this.categories = this.buildCategories();
  }

  getNodesByCategory(categoryId: string): NodeDefinition[] {
    return Object.values(this.dictionary.nodes)
      .filter(node => node.category === categoryId)
      .sort((a, b) => b.usageCount - a.usageCount); // По популярности
  }

  searchNodes(query: string): NodeDefinition[] {
    const lowerQuery = query.toLowerCase();
    return Object.values(this.dictionary.nodes)
      .filter(node => 
        node.name.toLowerCase().includes(lowerQuery) ||
        node.description.toLowerCase().includes(lowerQuery) ||
        node.tags.some(tag => tag.includes(lowerQuery))
      );
  }

  private buildCategories(): CategoryDefinition[] {
    return Object.entries(this.dictionary.categories)
      .map(([id, category]) => ({ id, ...category }))
      .sort((a, b) => a.order - b.order);
  }
}
```

### 4. CodeGenerator (Генератор кода)

```typescript
class CodeGenerator {
  private dictionary: NodeDictionary;

  constructor(dictionary: NodeDictionary) {
    this.dictionary = dictionary;
  }

  generateBotCode(schema: BotSchema): string {
    const codeBlocks: string[] = [];
    
    // Генерируем код для каждого узла
    for (const node of schema.flow) {
      const nodeDefinition = this.dictionary.nodes[node.key];
      if (!nodeDefinition) {
        throw new Error(`Node ${node.key} not found in dictionary`);
      }

      const code = this.interpolateCode(nodeDefinition.code, node.parameters);
      codeBlocks.push(`// Node: ${node.id} (${nodeDefinition.name})\n${code}`);
    }

    return this.wrapInBotStructure(codeBlocks);
  }

  private interpolateCode(template: string, params: Record<string, any>): string {
    return template.replace(/params\.(\w+)/g, (match, paramName) => {
      const value = params[paramName];
      return typeof value === 'string' ? `"${value}"` : JSON.stringify(value);
    });
  }

  private wrapInBotStructure(codeBlocks: string[]): string {
    return `
// Автоматически сгенерированный код бота
const bot = new TelegramBot(token);

async function executeBot(context) {
  try {
    ${codeBlocks.join('\n\n    ')}
  } catch (error) {
    logger.error('Bot execution error:', error);
    throw error;
  }
}

module.exports = { executeBot };
    `.trim();
  }
}
```

### 5. MigrationManager (Менеджер миграции)

```typescript
class MigrationManager {
  private legacyTypeMapping = {
    'send_message': 'SEND_MESSAGE',
    'trigger-command': 'COMMAND_TRIGGER',
    'condition-text-contains': 'TEXT_CONDITION'
  };

  async migrateBotSchema(legacyBot: any): Promise<BotSchema> {
    // Создаем резервную копию
    await this.createBackup(legacyBot);

    const migratedFlow: FlowNode[] = [];
    const migratedEdges: FlowEdge[] = [];

    // Конвертируем узлы
    for (const node of legacyBot.configuration?.nodes || []) {
      const newKey = this.legacyTypeMapping[node.type] || node.type.toUpperCase();
      
      migratedFlow.push({
        id: node.id,
        key: newKey,
        position: node.position || { x: 0, y: 0 },
        parameters: this.convertParameters(node.config || node.data || {}),
        next: [] // Будет заполнено при обработке связей
      });
    }

    // Конвертируем связи
    for (const edge of legacyBot.configuration?.edges || []) {
      migratedEdges.push({
        id: edge.id || `edge_${edge.source}_${edge.target}`,
        source: edge.source,
        target: edge.target,
        condition: edge.condition
      });

      // Обновляем next в узлах
      const sourceNode = migratedFlow.find(n => n.id === edge.source);
      if (sourceNode) {
        sourceNode.next.push(edge.target);
      }
    }

    return {
      id: legacyBot.id,
      name: legacyBot.name,
      version: "2.0",
      schemaVersion: "2.0", 
      token: legacyBot.token,
      flow: migratedFlow,
      edges: migratedEdges,
      metadata: {
        createdAt: legacyBot.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        migratedFrom: "1.0"
      }
    };
  }

  private async createBackup(legacyBot: any): Promise<void> {
    const backupPath = `data/backups/bot_${legacyBot.id}_${Date.now()}.json`;
    await fs.writeFile(backupPath, JSON.stringify(legacyBot, null, 2));
    console.log(`Backup created: ${backupPath}`);
  }

  private convertParameters(config: any): Record<string, any> {
    // Конвертируем старые параметры в новый формат
    const converted: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(config)) {
      // Маппинг старых названий параметров на новые
      const newKey = this.mapParameterName(key);
      converted[newKey] = value;
    }

    return converted;
  }

  private mapParameterName(oldName: string): string {
    const mapping: Record<string, string> = {
      'message': 'text',
      'command': 'command',
      'pattern': 'contains'
    };
    
    return mapping[oldName] || oldName;
  }
}
```

## Обработка ошибок

### Валидация схемы

```typescript
class SchemaValidator {
  private dictionary: NodeDictionary;

  constructor(dictionary: NodeDictionary) {
    this.dictionary = dictionary;
  }

  validateBotSchema(schema: BotSchema): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Проверяем существование всех узлов в словаре
    for (const node of schema.flow) {
      if (!this.dictionary.nodes[node.key]) {
        errors.push({
          type: 'MISSING_NODE',
          nodeId: node.id,
          message: `Узел '${node.key}' не найден в словаре`,
          suggestion: this.suggestSimilarNode(node.key)
        });
      } else {
        // Проверяем параметры узла
        const nodeDefinition = this.dictionary.nodes[node.key];
        const paramErrors = this.validateNodeParameters(node, nodeDefinition);
        errors.push(...paramErrors);
      }
    }

    // Проверяем связность графа
    const connectivityErrors = this.validateConnectivity(schema);
    errors.push(...connectivityErrors);

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  private suggestSimilarNode(missingKey: string): string | undefined {
    const allKeys = Object.keys(this.dictionary.nodes);
    // Простой алгоритм поиска похожих ключей
    const similar = allKeys.find(key => 
      key.toLowerCase().includes(missingKey.toLowerCase()) ||
      missingKey.toLowerCase().includes(key.toLowerCase())
    );
    
    return similar ? `Возможно, вы имели в виду '${similar}'?` : undefined;
  }

  private validateNodeParameters(node: FlowNode, definition: NodeDefinition): ValidationError[] {
    const errors: ValidationError[] = [];

    // Проверяем обязательные параметры
    for (const param of definition.parameters) {
      if (param.required && !(param.name in node.parameters)) {
        errors.push({
          type: 'MISSING_PARAMETER',
          nodeId: node.id,
          message: `Отсутствует обязательный параметр '${param.name}' в узле '${definition.name}'`
        });
      }
    }

    // Проверяем типы параметров
    for (const [paramName, paramValue] of Object.entries(node.parameters)) {
      const paramDef = definition.parameters.find(p => p.name === paramName);
      if (paramDef && !this.isValidParameterType(paramValue, paramDef)) {
        errors.push({
          type: 'INVALID_PARAMETER_TYPE',
          nodeId: node.id,
          message: `Неверный тип параметра '${paramName}'. Ожидается: ${paramDef.type}`
        });
      }
    }

    return errors;
  }

  private validateConnectivity(schema: BotSchema): ValidationError[] {
    const errors: ValidationError[] = [];
    const nodeIds = new Set(schema.flow.map(n => n.id));

    // Проверяем, что все ссылки в next существуют
    for (const node of schema.flow) {
      for (const nextId of node.next) {
        if (!nodeIds.has(nextId)) {
          errors.push({
            type: 'BROKEN_CONNECTION',
            nodeId: node.id,
            message: `Узел ссылается на несуществующий узел '${nextId}'`
          });
        }
      }
    }

    // Проверяем наличие стартового узла
    const hasStartNode = schema.flow.some(node => 
      this.dictionary.nodes[node.key]?.category === 'triggers'
    );
    
    if (!hasStartNode) {
      errors.push({
        type: 'NO_START_NODE',
        message: 'Бот должен содержать хотя бы один триггерный узел'
      });
    }

    return errors;
  }

  private isValidParameterType(value: any, paramDef: ParameterDefinition): boolean {
    switch (paramDef.type) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return typeof value === 'number';
      case 'boolean':
        return typeof value === 'boolean';
      case 'array':
        return Array.isArray(value);
      case 'object':
        return typeof value === 'object' && value !== null && !Array.isArray(value);
      case 'enum':
        return paramDef.values?.includes(value);
      default:
        return true;
    }
  }
}
```

## Стратегия тестирования

### Модульные тесты

1. **NodeDictionary** - загрузка, валидация структуры
2. **CodeGenerator** - генерация корректного кода
3. **MigrationManager** - конвертация старых схем
4. **SchemaValidator** - валидация схем и параметров

### Интеграционные тесты

1. **Полный цикл** - создание бота → сохранение → загрузка → выполнение
2. **Миграция** - конвертация реальных ботов из продакшена
3. **UI интеграция** - работа левой панели с новым словарем

### Тесты производительности

1. **Загрузка словаря** - время загрузки большого словаря
2. **Генерация кода** - скорость генерации для сложных ботов
3. **Поиск узлов** - производительность поиска в панели

Эта архитектура обеспечивает четкое разделение ответственности, масштабируемость и поддерживаемость системы.