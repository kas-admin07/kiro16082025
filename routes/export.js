const express = require('express');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const router = express.Router();

// Импортируем ExecutionEngine и NodeDictionary для улучшенного экспорта
const ExecutionEngine = require('../utils/ExecutionEngine');
const NodeDictionary = require('../data/node-dictionary');

/**
 * Валидация схемы бота перед экспортом
 * @param {Object} botSchema - Схема бота для валидации
 * @returns {Object} Результат валидации с ошибками и предупреждениями
 */
function validateBotSchema(botSchema) {
  const errors = [];
  const warnings = [];
  
  // Проверка базовой структуры
  if (!botSchema) {
    errors.push('Схема бота не предоставлена');
    return { isValid: false, errors, warnings };
  }
  
  // Проверка обязательных полей верхнего уровня
  if (!botSchema.id) {
    errors.push('Отсутствует ID бота');
  }
  
  if (!botSchema.name) {
    warnings.push('Отсутствует название бота');
  }
  
  // Проверка токена
  if (!botSchema.token && !botSchema.tokenPlaceholder) {
    warnings.push('Отсутствует токен бота или плейсхолдер токена');
  }
  
  // Проверка конфигурации
  if (!botSchema.configuration) {
    errors.push('Отсутствует конфигурация бота');
    return { isValid: false, errors, warnings };
  }
  
  const config = botSchema.configuration;
  
  // Проверка узлов (nodes)
  if (!config.nodes || !Array.isArray(config.nodes)) {
    errors.push('Конфигурация должна содержать массив узлов (nodes)');
    return { isValid: false, errors, warnings };
  }
  
  if (config.nodes.length === 0) {
    errors.push('Схема должна содержать хотя бы один узел');
    return { isValid: false, errors, warnings };
  }
  
  // Проверка наличия стартового узла
  const hasStartNode = config.nodes.some(node => {
    return node.type === 'entry-point' || 
           node.type === 'trigger-command' ||
           node.type === 'start' ||
           (node.config && node.config.triggerType === 'start_command');
  });
  
  if (!hasStartNode) {
    errors.push('Схема должна содержать стартовый узел (entry-point, trigger-command или start)');
  }
  
  // Валидация каждого узла
  const nodeIds = new Set();
  const dictionary = new NodeDictionary();
  
  config.nodes.forEach((node, index) => {
    const nodePrefix = `Узел ${index + 1}`;
    
    // Проверка обязательных полей узла
    if (!node.id) {
      errors.push(`${nodePrefix}: отсутствует ID узла`);
    } else {
      // Проверка уникальности ID
      if (nodeIds.has(node.id)) {
        errors.push(`${nodePrefix}: дублирующийся ID узла "${node.id}"`);
      }
      nodeIds.add(node.id);
    }
    
    if (!node.type) {
      errors.push(`${nodePrefix}: отсутствует тип узла`);
    }
    
    // Проверка позиции
    if (!node.position || typeof node.position.x !== 'number' || typeof node.position.y !== 'number') {
      warnings.push(`${nodePrefix}: некорректная позиция узла`);
    }
    
    // Проверка существования узла в словаре (если есть ключ)
    if (node.key && !dictionary.hasNode(node.key)) {
      warnings.push(`${nodePrefix}: узел с ключом "${node.key}" не найден в словаре`);
    }
    
    // Проверка конфигурации узла
    if (!node.config && !node.data) {
      warnings.push(`${nodePrefix}: отсутствует конфигурация узла`);
    }
  });
  
  // Проверка связей (connections)
  if (config.connections && Array.isArray(config.connections)) {
    config.connections.forEach((connection, index) => {
      const connPrefix = `Связь ${index + 1}`;
      
      if (!connection.sourceNodeId) {
        errors.push(`${connPrefix}: отсутствует ID исходного узла`);
      } else if (!nodeIds.has(connection.sourceNodeId)) {
        errors.push(`${connPrefix}: исходный узел "${connection.sourceNodeId}" не существует`);
      }
      
      if (!connection.targetNodeId) {
        errors.push(`${connPrefix}: отсутствует ID целевого узла`);
      } else if (!nodeIds.has(connection.targetNodeId)) {
        errors.push(`${connPrefix}: целевой узел "${connection.targetNodeId}" не существует`);
      }
    });
  } else {
    warnings.push('Отсутствуют связи между узлами (connections)');
  }
  
  // Проверка изолированных узлов (кроме стартовых)
  if (config.connections && config.connections.length > 0) {
    const connectedNodes = new Set();
    config.connections.forEach(conn => {
      connectedNodes.add(conn.sourceNodeId);
      connectedNodes.add(conn.targetNodeId);
    });
    
    const isolatedNodes = config.nodes.filter(node => {
      const isStartNode = node.type === 'entry-point' || 
                         node.type === 'trigger-command' ||
                         node.type === 'start' ||
                         (node.config && node.config.triggerType === 'start_command');
      return !isStartNode && !connectedNodes.has(node.id);
    });
    
    if (isolatedNodes.length > 0) {
      warnings.push(`Найдены изолированные узлы: ${isolatedNodes.map(n => n.id).join(', ')}`);
    }
  }
  
  // Проверка циклических зависимостей (базовая)
  if (config.connections && config.connections.length > 0) {
    const graph = new Map();
    config.connections.forEach(conn => {
      if (!graph.has(conn.sourceNodeId)) {
        graph.set(conn.sourceNodeId, []);
      }
      graph.get(conn.sourceNodeId).push(conn.targetNodeId);
    });
    
    // Простая проверка на самозацикливание
    config.connections.forEach(conn => {
      if (conn.sourceNodeId === conn.targetNodeId) {
        warnings.push(`Обнаружено самозацикливание в узле "${conn.sourceNodeId}"`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      nodeCount: config.nodes ? config.nodes.length : 0,
      connectionCount: config.connections ? config.connections.length : 0,
      hasStartNode,
      nodeTypes: config.nodes ? [...new Set(config.nodes.map(n => n.type))] : []
    }
  };
}

/**
 * Генерация оптимизированного кода бота с использованием ExecutionEngine
 * @param {Object} botSchema - Схема бота
 * @param {Object} config - Конфигурация экспорта
 * @returns {string} Сгенерированный код бота
 */
function generateOptimizedBotCode(botSchema, config) {
  const dictionary = new NodeDictionary();
  
  // Создаем временный экземпляр ExecutionEngine для анализа схемы
  const mockBotInstance = {
    id: botSchema.id,
    config: botSchema.configuration,
    bot: null // Не нужен для анализа
  };
  
  const executionEngine = new ExecutionEngine(mockBotInstance);
  
  // Анализируем схему через ExecutionEngine
  const schemaAnalysis = analyzeSchemaWithExecutionEngine(botSchema, executionEngine, dictionary);
  
  // Генерируем импорты на основе анализа
  const imports = generateImports(botSchema, config, schemaAnalysis);
  
  // Генерируем класс бота с интеграцией ExecutionEngine
  const botClass = generateBotClass(botSchema, config, dictionary, schemaAnalysis);
  
  // Генерируем точку входа
  const entryPoint = generateEntryPoint(botSchema, config);
  
  return `${imports}\n\n${botClass}\n\n${entryPoint}`;
}

/**
 * Интерполяция параметров узла в шаблон кода
 * @param {string} codeTemplate - Шаблон кода узла
 * @param {Object} nodeData - Данные узла
 * @returns {string} Код с интерполированными параметрами
 */
function interpolateNodeParameters(codeTemplate, nodeData) {
  if (!codeTemplate || typeof codeTemplate !== 'string') {
    return null;
  }
  
  let interpolatedCode = codeTemplate;
  
  // Заменяем params.* на значения из nodeData
  Object.keys(nodeData).forEach(key => {
    const value = nodeData[key];
    const paramPattern = new RegExp(`params\\.${key}`, 'g');
    
    // Обрабатываем разные типы значений
    let replacement;
    if (typeof value === 'string') {
      replacement = `'${value.replace(/'/g, "\\'")}'`;
    } else if (typeof value === 'boolean') {
      replacement = value.toString();
    } else if (typeof value === 'number') {
      replacement = value.toString();
    } else if (value === null || value === undefined) {
      replacement = 'null';
    } else {
      replacement = JSON.stringify(value);
    }
    
    interpolatedCode = interpolatedCode.replace(paramPattern, replacement);
  });
  
  // Заменяем оставшиеся params.* на значения по умолчанию или null
  interpolatedCode = interpolatedCode.replace(/params\.(\w+)/g, (match, paramName) => {
    console.warn(`Параметр ${paramName} не найден в данных узла, используется null`);
    return 'null';
  });
  
  return interpolatedCode;
}

/**
 * Сопоставление типов узлов между визуальным редактором и NodeDictionary
 * @param {string} visualEditorType - Тип узла из визуального редактора
 * @returns {string} Соответствующий ключ в NodeDictionary
 */
function mapNodeTypeToNodeDictionary(visualEditorType) {
  const typeMapping = {
    // Триггеры и стартовые узлы
    'entry-point': 'START',
    'start': 'START',
    'trigger-command': 'COMMAND_TRIGGER',
    'command-trigger': 'COMMAND_TRIGGER',
    'message-trigger': 'MESSAGE_TRIGGER',
    'webhook-trigger': 'WEBHOOK_TRIGGER',
    
    // Сообщения
    'message': 'SEND_MESSAGE',
    'send-message': 'SEND_MESSAGE',
    'send-photo': 'SEND_PHOTO',
    'photo': 'SEND_PHOTO',
    'inline-keyboard': 'INLINE_KEYBOARD',
    'keyboard': 'REGULAR_KEYBOARD',
    'regular-keyboard': 'REGULAR_KEYBOARD',
    'edit-message': 'EDIT_MESSAGE',
    
    // Условия
    'text-condition': 'TEXT_CONDITION',
    'condition': 'TEXT_CONDITION',
    'user-condition': 'USER_CONDITION',
    'switch-condition': 'SWITCH_CONDITION',
    'switch': 'SWITCH_CONDITION',
    
    // Данные
    'save-data': 'SAVE_DATA',
    'load-data': 'LOAD_DATA',
    'http-request': 'HTTP_REQUEST',
    'api-request': 'HTTP_REQUEST',
    'database-query': 'DATABASE_QUERY',
    'db-query': 'DATABASE_QUERY'
  };
  
  // Возвращаем сопоставленный тип или исходный тип в верхнем регистре
  return typeMapping[visualEditorType] || visualEditorType.toUpperCase();
}

/**
 * Анализ схемы бота через ExecutionEngine
 * @param {Object} botSchema - Схема бота
 * @param {Object} executionEngine - Экземпляр ExecutionEngine
 * @param {Object} dictionary - Словарь узлов
 * @returns {Object} Результат анализа схемы
 */
function analyzeSchemaWithExecutionEngine(botSchema, executionEngine, dictionary) {
  const nodes = botSchema.configuration?.nodes || [];
  const connections = botSchema.configuration?.connections || [];
  
  const analysis = {
    nodeTypes: new Set(),
    requiredImports: new Set(),
    startNodes: [],
    nodeTemplates: new Map(),
    executionFlow: [],
    unknownNodes: [],
    typeMappings: new Map() // Добавляем информацию о сопоставлениях
  };
  
  // Анализируем каждый узел через NodeDictionary
  nodes.forEach(node => {
    analysis.nodeTypes.add(node.type);
    
    try {
      // Сопоставляем тип узла с ключом NodeDictionary
      const dictionaryKey = mapNodeTypeToNodeDictionary(node.type);
      analysis.typeMappings.set(node.id, { original: node.type, mapped: dictionaryKey });
      
      // Получаем шаблон узла из словаря
      const nodeTemplate = dictionary.getNode(dictionaryKey);
      if (nodeTemplate) {
        // Генерируем код на основе шаблона узла
        const generatedCode = nodeTemplate.code ? 
          interpolateNodeParameters(nodeTemplate.code, node.data || {}) : null;
          
        analysis.nodeTemplates.set(node.id, {
          template: nodeTemplate,
          node: node,
          dictionaryKey: dictionaryKey,
          generatedCode: generatedCode
        });
        
        // Определяем необходимые импорты
        if (nodeTemplate.requiredImports) {
          nodeTemplate.requiredImports.forEach(imp => analysis.requiredImports.add(imp));
        }
        
        console.log(`✅ Узел ${node.id} (${node.type} → ${dictionaryKey}) найден в словаре`);
      } else {
        analysis.unknownNodes.push(node);
        console.warn(`⚠️ Неизвестный тип узла: ${node.type} (сопоставлен как ${dictionaryKey})`);
      }
    } catch (error) {
      console.warn(`❌ Ошибка анализа узла ${node.id}:`, error.message);
      analysis.unknownNodes.push(node);
    }
  });
  
  // Находим стартовые узлы
  analysis.startNodes = nodes.filter(node => 
    node.type === 'START' || 
    node.type === 'COMMAND_TRIGGER' ||
    node.type === 'MESSAGE_TRIGGER' ||
    node.type === 'WEBHOOK_TRIGGER' ||
    !connections.some(conn => conn.target === node.id)
  );
  
  // Строим граф выполнения
  analysis.executionFlow = buildExecutionFlow(nodes, connections);
  
  return analysis;
}

/**
 * Построение графа выполнения узлов
 * @param {Array} nodes - Массив узлов
 * @param {Array} connections - Массив соединений
 * @returns {Array} Граф выполнения
 */
function buildExecutionFlow(nodes, connections) {
  const flow = [];
  const visited = new Set();
  
  // Находим стартовые узлы
  const startNodes = nodes.filter(node => 
    node.type === 'START' || 
    node.type === 'COMMAND_TRIGGER' ||
    !connections.some(conn => conn.target === node.id)
  );
  
  // Обходим граф от каждого стартового узла
  startNodes.forEach(startNode => {
    if (!visited.has(startNode.id)) {
      const path = traverseFlow(startNode, nodes, connections, visited);
      if (path.length > 0) {
        flow.push(path);
      }
    }
  });
  
  return flow;
}

/**
 * Обход графа выполнения
 * @param {Object} currentNode - Текущий узел
 * @param {Array} nodes - Все узлы
 * @param {Array} connections - Все соединения
 * @param {Set} visited - Посещенные узлы
 * @returns {Array} Путь выполнения
 */
function traverseFlow(currentNode, nodes, connections, visited) {
  if (visited.has(currentNode.id)) {
    return [];
  }
  
  visited.add(currentNode.id);
  const path = [currentNode];
  
  // Находим следующие узлы
  const nextConnections = connections.filter(conn => conn.source === currentNode.id);
  
  nextConnections.forEach(connection => {
    const nextNode = nodes.find(node => node.id === connection.target);
    if (nextNode && !visited.has(nextNode.id)) {
      const nextPath = traverseFlow(nextNode, nodes, connections, visited);
      path.push(...nextPath);
    }
  });
  
  return path;
}

/**
 * Генерация импортов на основе используемых узлов
 * @param {Object} botSchema - Схема бота
 * @param {Object} config - Конфигурация экспорта
 * @param {Object} schemaAnalysis - Результат анализа схемы
 * @returns {string} Код импортов
 */
function generateImports(botSchema, config, schemaAnalysis) {
  const imports = [
    "const TelegramBot = require('node-telegram-bot-api');",
    "const fs = require('fs');",
    "const path = require('path');"
  ];
  
  // Добавляем импорты на основе анализа ExecutionEngine
  if (schemaAnalysis && schemaAnalysis.requiredImports) {
    schemaAnalysis.requiredImports.forEach(importStatement => {
      if (!imports.includes(importStatement)) {
        imports.push(importStatement);
      }
    });
  }
  
  // Добавляем дополнительные импорты в зависимости от узлов (fallback)
  const nodeTypes = Array.from(schemaAnalysis?.nodeTypes || []);
  
  if (nodeTypes.includes('http_request') || nodeTypes.includes('webhook')) {
    const axiosImport = "const axios = require('axios');";
    if (!imports.includes(axiosImport)) {
      imports.push(axiosImport);
    }
  }
  
  if (nodeTypes.includes('database_query')) {
    const sqliteImport = "const sqlite3 = require('sqlite3');";
    if (!imports.includes(sqliteImport)) {
      imports.push(sqliteImport);
    }
  }
  
  if (nodeTypes.includes('schedule')) {
    const cronImport = "const cron = require('node-cron');";
    if (!imports.includes(cronImport)) {
      imports.push(cronImport);
    }
  }
  
  if (config.includeComments) {
    const analysisInfo = schemaAnalysis ? `
 * Анализ ExecutionEngine:
 * - Типов узлов: ${schemaAnalysis.nodeTypes.size}
 * - Стартовых узлов: ${schemaAnalysis.startNodes.length}
 * - Неизвестных узлов: ${schemaAnalysis.unknownNodes.length}` : '';
    
    return `/**
 * Автоматически сгенерированный бот
 * Создан: ${new Date().toISOString()}
 * Узлов: ${botSchema.configuration?.nodes?.length || 0}
 * Использует ExecutionEngine: ${config.useExecutionEngine}${analysisInfo}
 */
${imports.join('\n')}`;
  }
  
  return imports.join('\n');
}

/**
 * Генерация класса бота с интеграцией ExecutionEngine
 * @param {Object} botSchema - Схема бота
 * @param {Object} config - Конфигурация экспорта
 * @param {Object} dictionary - Словарь узлов
 * @param {Object} schemaAnalysis - Результат анализа схемы
 * @returns {string} Код класса бота
 */
function generateBotClass(botSchema, config, dictionary, schemaAnalysis) {
  const className = `${botSchema.name?.replace(/[^a-zA-Z0-9]/g, '') || 'Generated'}Bot`;
  
  return `class ${className} {
  constructor(token) {
    this.bot = new TelegramBot(token, { polling: true });
    this.context = new Map(); // Контекст пользователей
    this.logger = console;
    this.config = require('./config.json');
    this.setupEventHandlers();
    
    ${config.includeComments ? '// Инициализация завершена' : ''}
    this.logger.info('Бот ${botSchema.name || 'Generated'} запущен');
  }
  
  setupEventHandlers() {
    // Обработчик текстовых сообщений
    this.bot.on('message', async (message) => {
      try {
        await this.handleMessage(message);
      } catch (error) {
        this.logger.error('Ошибка обработки сообщения:', error);
      }
    });
    
    // Обработчик callback запросов
    this.bot.on('callback_query', async (callbackQuery) => {
      try {
        await this.handleCallbackQuery(callbackQuery);
      } catch (error) {
        this.logger.error('Ошибка обработки callback:', error);
      }
    });
  }
  
  async handleMessage(message) {
    const userId = message.from.id;
    const chatId = message.chat.id;
    
    // Создаем контекст выполнения
    const context = {
      message,
      chatId,
      userId,
      messageId: message.message_id,
      session: this.getUserSession(userId),
      variables: new Map()
    };
    
    // Выполняем схему бота
    await this.executeFlow(context);
  }
  
  async handleCallbackQuery(callbackQuery) {
    const message = callbackQuery.message;
    const userId = callbackQuery.from.id;
    const chatId = message.chat.id;
    
    const context = {
      message,
      callbackQuery,
      chatId,
      userId,
      messageId: message.message_id,
      session: this.getUserSession(userId),
      variables: new Map()
    };
    
    await this.executeFlow(context);
  }
  
  async executeFlow(context) {
    ${generateFlowExecution(botSchema, config, dictionary, schemaAnalysis)}
  }
  
  getUserSession(userId) {
    if (!this.context.has(userId)) {
      this.context.set(userId, {});
    }
    return this.context.get(userId);
  }
  
  saveUserSession(userId, session) {
    this.context.set(userId, session);
  }
  
  determineStartNode(context) {
    // Определяем стартовый узел на основе контекста
    if (context.message && context.message.text) {
      const text = context.message.text;
      
      // Проверяем команды
      if (text === '/start') return 'start_node';
      if (text.startsWith('/')) {
        // Ищем узел-триггер для команды
        const commandNodes = this.config.nodes?.filter(node => 
          node.type === 'trigger-command' && 
          node.config?.command === text
        ) || [];
        if (commandNodes.length > 0) return commandNodes[0].id;
      }
    }
    
    if (context.callbackQuery) {
      // Обработка callback данных
      const data = context.callbackQuery.data;
      // Можно добавить логику определения узла по callback данным
    }
    
    // По умолчанию возвращаем первый стартовый узел
    const startNodes = this.config.nodes?.filter(node => 
      node.type === 'START' || 
      node.type === 'COMMAND_TRIGGER' ||
      node.type === 'MESSAGE_TRIGGER' ||
      node.type === 'WEBHOOK_TRIGGER'
    ) || [];
    
    return startNodes.length > 0 ? startNodes[0].id : null;
  }
}`;
}

/**
 * Генерация логики выполнения потока на основе ExecutionEngine
 * @param {Object} botSchema - Схема бота
 * @param {Object} config - Конфигурация экспорта
 * @param {Object} dictionary - Словарь узлов
 * @param {Object} schemaAnalysis - Результат анализа схемы
 * @returns {string} Код логики выполнения
 */
function generateFlowExecution(botSchema, config, dictionary, schemaAnalysis) {
  const nodes = botSchema.configuration?.nodes || [];
  const connections = botSchema.configuration?.connections || [];
  
  if (nodes.length === 0) {
    return 'throw new Error("Схема бота не содержит узлов");';
  }
  
  // Создаем карту связей для быстрого поиска
  const connectionMap = buildConnectionMap(connections);
  
  // Создаем карту узлов для быстрого доступа
  const nodeMap = new Map();
  nodes.forEach(node => nodeMap.set(node.id, node));
  
  // Генерируем код для каждого узла с использованием ExecutionEngine анализа
  const nodeHandlers = generateNodeHandlers(nodes, connectionMap, schemaAnalysis, config, dictionary);
  
  // Генерируем основную логику выполнения потока
  const flowExecutionCode = `
    ${config.includeComments ? '// === ВЫПОЛНЕНИЕ СХЕМЫ БОТА (ExecutionEngine) ===' : ''}
    
    try {
      ${config.includeComments ? '// Определяем стартовый узел на основе контекста' : ''}
      let currentNodeId = this.determineStartNode(context);
      let executionDepth = 0;
      const maxExecutionDepth = 100; // Защита от бесконечных циклов
      
      ${config.includeComments ? '// Основной цикл выполнения узлов' : ''}
      while (currentNodeId && executionDepth < maxExecutionDepth) {
        executionDepth++;
        
        ${config.includeComments ? '// Логируем выполнение узла' : ''}
        this.logger.info('Выполнение узла', { 
          nodeId: currentNodeId, 
          depth: executionDepth,
          userId: context.userId 
        });
        
        ${config.includeComments ? '// Выполняем узел и получаем следующий' : ''}
        const result = await this.executeNode(currentNodeId, context);
        
        if (result.error) {
          this.logger.error('Ошибка выполнения узла', { 
            nodeId: currentNodeId, 
            error: result.error 
          });
          break;
        }
        
        ${config.includeComments ? '// Переходим к следующему узлу' : ''}
        currentNodeId = result.nextNodeId;
        
        ${config.includeComments ? '// Обновляем контекст если нужно' : ''}
        if (result.contextUpdates) {
          Object.assign(context, result.contextUpdates);
        }
      }
      
      if (executionDepth >= maxExecutionDepth) {
        this.logger.warn('Достигнута максимальная глубина выполнения', { 
          nodeId: currentNodeId,
          userId: context.userId 
        });
      }
      
    } catch (error) {
      this.logger.error('Критическая ошибка выполнения схемы', { 
        error: error.message,
        stack: error.stack,
        userId: context.userId 
      });
      throw error;
    }
  `;
  
  // Генерируем метод executeNode
  const executeNodeMethod = generateExecuteNodeMethod(nodeHandlers, config);
  
  return flowExecutionCode + '\\n\\n' + executeNodeMethod;
}

/**
 * Построение карты связей между узлами
 * @param {Array} connections - Массив соединений
 * @returns {Map} Карта связей
 */
function buildConnectionMap(connections) {
  const connectionMap = new Map();
  
  connections.forEach(conn => {
    if (!connectionMap.has(conn.sourceNodeId)) {
      connectionMap.set(conn.sourceNodeId, []);
    }
    connectionMap.get(conn.sourceNodeId).push({
      targetNodeId: conn.targetNodeId,
      sourceOutput: conn.sourceOutput || 'output',
      targetInput: conn.targetInput || 'input',
      condition: conn.condition || null
    });
  });
  
  return connectionMap;
}

/**
 * Генерация обработчиков узлов
 * @param {Array} nodes - Массив узлов
 * @param {Map} connectionMap - Карта связей
 * @param {Object} schemaAnalysis - Анализ схемы
 * @param {Object} config - Конфигурация
 * @param {Object} dictionary - Словарь узлов
 * @returns {Map} Карта обработчиков узлов
 */
function generateNodeHandlers(nodes, connectionMap, schemaAnalysis, config, dictionary) {
  const handlers = new Map();
  
  nodes.forEach(node => {
    const nextConnections = connectionMap.get(node.id) || [];
    let nodeHandler = '';
    
    // Используем анализ ExecutionEngine для генерации кода
    if (schemaAnalysis && schemaAnalysis.nodeTemplates.has(node.id)) {
      const templateInfo = schemaAnalysis.nodeTemplates.get(node.id);
      
      if (templateInfo.generatedCode) {
        // Используем интерполированный код из NodeDictionary
        nodeHandler = generateNodeHandlerFromTemplate(
          node, 
          templateInfo, 
          nextConnections, 
          config
        );
      } else {
        // Создаем заглушку для узла без шаблона
        nodeHandler = generateNodeStub(node, nextConnections, config);
      }
    } else {
      // Создаем заглушку для неизвестного узла
      nodeHandler = generateUnknownNodeStub(node, nextConnections, config);
    }
    
    handlers.set(node.id, nodeHandler);
  });
  
  return handlers;
}

/**
 * Генерация обработчика узла на основе шаблона NodeDictionary
 * @param {Object} node - Узел
 * @param {Object} templateInfo - Информация о шаблоне
 * @param {Array} nextConnections - Следующие соединения
 * @param {Object} config - Конфигурация
 * @returns {string} Код обработчика узла
 */
function generateNodeHandlerFromTemplate(node, templateInfo, nextConnections, config) {
  const nodeData = node.data || node.config || {};
  
  return `
    ${config.includeComments ? `// === УЗЕЛ: ${node.type.toUpperCase()} (${node.id}) ===` : ''}
    ${config.includeComments ? `// Тип словаря: ${templateInfo.dictionaryKey}` : ''}
    ${config.includeComments ? `// Параметры: ${JSON.stringify(nodeData, null, 2)}` : ''}
    
    try {
      ${config.includeComments ? '// Выполнение кода узла из NodeDictionary' : ''}
      ${templateInfo.generatedCode}
      
      ${config.includeComments ? '// Определение следующего узла' : ''}
      ${generateNextNodeLogic(nextConnections, config)}
      
    } catch (nodeError) {
      this.logger.error('Ошибка выполнения узла ${node.id}', { 
        nodeType: '${node.type}',
        error: nodeError.message,
        nodeData: ${JSON.stringify(nodeData)}
      });
      
      return { 
        error: nodeError.message, 
        nodeId: '${node.id}',
        nodeType: '${node.type}'
      };
    }
  `;
}

/**
 * Генерация заглушки для узла без шаблона
 * @param {Object} node - Узел
 * @param {Array} nextConnections - Следующие соединения
 * @param {Object} config - Конфигурация
 * @returns {string} Код заглушки
 */
function generateNodeStub(node, nextConnections, config) {
  return `
    ${config.includeComments ? `// === ЗАГЛУШКА УЗЛА: ${node.type.toUpperCase()} (${node.id}) ===` : ''}
    ${config.includeComments ? '// ВНИМАНИЕ: Для этого узла нет шаблона в NodeDictionary' : ''}
    
    this.logger.warn('Выполнение заглушки узла', { 
      nodeId: '${node.id}',
      nodeType: '${node.type}',
      message: 'Узел не имеет реализации в NodeDictionary'
    });
    
    ${config.includeComments ? '// Переход к следующему узлу' : ''}
    ${generateNextNodeLogic(nextConnections, config)}
  `;
}

/**
 * Генерация заглушки для неизвестного узла
 * @param {Object} node - Узел
 * @param {Array} nextConnections - Следующие соединения
 * @param {Object} config - Конфигурация
 * @returns {string} Код заглушки
 */
function generateUnknownNodeStub(node, nextConnections, config) {
  return `
    ${config.includeComments ? `// === НЕИЗВЕСТНЫЙ УЗЕЛ: ${node.type.toUpperCase()} (${node.id}) ===` : ''}
    ${config.includeComments ? '// ВНИМАНИЕ: Этот тип узла не найден в системе' : ''}
    
    this.logger.error('Попытка выполнения неизвестного узла', { 
      nodeId: '${node.id}',
      nodeType: '${node.type}',
      availableData: ${JSON.stringify(node.data || node.config || {})}
    });
    
    return { 
      error: 'Неизвестный тип узла: ${node.type}', 
      nodeId: '${node.id}',
      nodeType: '${node.type}'
    };
  `;
}

/**
 * Генерация логики определения следующего узла
 * @param {Array} nextConnections - Следующие соединения
 * @param {Object} config - Конфигурация
 * @returns {string} Код логики перехода
 */
function generateNextNodeLogic(nextConnections, config) {
  if (nextConnections.length === 0) {
    return `
    ${config.includeComments ? '// Конечный узел - завершаем выполнение' : ''}
    return { success: true, nextNodeId: null };
    `;
  }
  
  if (nextConnections.length === 1) {
    const conn = nextConnections[0];
    return `
    ${config.includeComments ? '// Переход к единственному следующему узлу' : ''}
    return { success: true, nextNodeId: '${conn.targetNodeId}' };
    `;
  }
  
  // Множественные соединения - условная логика
  return `
    ${config.includeComments ? '// Условная логика для множественных переходов' : ''}
    ${nextConnections.map((conn, index) => `
    ${index === 0 ? 'if' : 'else if'} (${generateConnectionCondition(conn, config)}) {
      return { success: true, nextNodeId: '${conn.targetNodeId}' };
    }`).join('')}
    else {
      ${config.includeComments ? '// Переход по умолчанию к первому узлу' : ''}
      return { success: true, nextNodeId: '${nextConnections[0].targetNodeId}' };
    }
  `;
}

/**
 * Генерация условия для соединения
 * @param {Object} connection - Соединение
 * @param {Object} config - Конфигурация
 * @returns {string} Условие
 */
function generateConnectionCondition(connection, config) {
  if (connection.condition) {
    return connection.condition;
  }
  
  // Условие по умолчанию на основе выходного порта
  switch (connection.sourceOutput) {
    case 'true':
    case 'yes':
    case 'success':
      return 'result && result.success === true';
    case 'false':
    case 'no':
    case 'error':
      return 'result && result.success === false';
    default:
      return 'true'; // Всегда выполняется
  }
}

/**
 * Генерация метода executeNode
 * @param {Map} nodeHandlers - Карта обработчиков узлов
 * @param {Object} config - Конфигурация
 * @returns {string} Код метода executeNode
 */
function generateExecuteNodeMethod(nodeHandlers, config) {
  const cases = Array.from(nodeHandlers.entries()).map(([nodeId, handler]) => `
    case '${nodeId}':
      ${handler}
      break;
  `).join('');
  
  return `
  ${config.includeComments ? '// === МЕТОД ВЫПОЛНЕНИЯ УЗЛА ===' : ''}
  async executeNode(nodeId, context) {
    ${config.includeComments ? '// Обновляем контекст выполнения' : ''}
    const { message, chatId, userId, bot, logger } = context;
    let result = null;
    
    switch (nodeId) {
      ${cases}
      
      default:
        this.logger.error('Попытка выполнения несуществующего узла', { nodeId });
        return { 
          error: \`Узел \${nodeId} не найден\`, 
          nodeId: nodeId 
        };
    }
    
    return result || { success: true, nextNodeId: null };
  }
  `;
}

/**
 * Генерация кода узла на основе шаблона NodeDictionary
 * @param {Object} node - Узел
 * @param {Object} template - Шаблон из NodeDictionary
 * @param {Array} nextNodes - Следующие узлы
 * @param {Object} config - Конфигурация
 * @returns {string} Код узла
 */
function generateNodeCodeFromTemplate(node, template, nextNodes, config) {
  const nodeConfig = node.config || node.data || {};
  
  try {
    // Интерполируем параметры узла в шаблон
    let templateCode = template.codeTemplate || '';
    
    // Заменяем плейсхолдеры параметрами узла
    Object.keys(nodeConfig).forEach(key => {
      const placeholder = `{{${key}}}`;
      const value = nodeConfig[key];
      templateCode = templateCode.replace(new RegExp(placeholder, 'g'), value);
    });
    
    return `
    // Узел ${node.type}: ${node.id} (шаблон NodeDictionary)
    ${config.includeComments ? `// Параметры: ${JSON.stringify(nodeConfig)}` : ''}
    ${templateCode}
    ${config.includeComments ? '// Переход к следующему узлу' : ''}
    ${generateNextNodeTransition(nextNodes)}`;
    
  } catch (error) {
    console.warn(`Ошибка генерации кода для узла ${node.id}:`, error.message);
    return generateNodeCodeFallback(node, nextNodes, config);
  }
}

/**
 * Fallback генерация кода узла
 * @param {Object} node - Узел
 * @param {Array} nextNodes - Следующие узлы
 * @param {Object} config - Конфигурация
 * @returns {string} Код узла
 */
function generateNodeCodeFallback(node, nextNodes, config) {
  const nodeConfig = node.config || node.data || {};
  let nodeCode;
  
  // Генерируем код в зависимости от типа узла (старая логика)
  switch (node.type) {
      case 'entry-point':
        nodeCode = `
        // Стартовый узел: ${node.id}
        if (context.message.text === '/start' || context.callbackQuery?.data === 'start') {
          ${config.includeComments ? '// Переходим к следующему узлу' : ''}
          ${generateNextNodeTransition(nextNodes)}
        }`;
        break;
        
      case 'trigger-command':
        const command = nodeConfig.command || '/start';
        nodeCode = `
        // Команда: ${command}
        if (context.message.text === '${command}') {
          this.logger.info('Обработка команды ${command}');
          ${generateNextNodeTransition(nextNodes)}
        }`;
        break;
        
      case 'send_message':
      case 'action-send-message':
        const messageText = nodeConfig.text || nodeConfig.message || 'Сообщение';
        const parseMode = nodeConfig.parse_mode || nodeConfig.parseMode || 'HTML';
        nodeCode = `
        // Отправка сообщения: ${node.id}
        await this.bot.sendMessage(context.chatId, \`${messageText}\`, {
          parse_mode: '${parseMode}'
        });
        this.logger.info('Отправлено сообщение: ${node.id}');
        ${generateNextNodeTransition(nextNodes)}`;
        break;
        
      case 'interactive-menu':
        const menuTitle = nodeConfig.title || 'Меню';
        const menuMessage = nodeConfig.message || 'Выберите действие:';
        const buttons = nodeConfig.buttons || [];
        
        const keyboardMarkup = generateInlineKeyboard(buttons, nextNodes, connectionMap);
        
        nodeCode = `
        // Интерактивное меню: ${menuTitle}
        const keyboard = ${keyboardMarkup};
        await this.bot.sendMessage(context.chatId, \`${menuMessage}\`, {
          parse_mode: '${nodeConfig.parse_mode || 'HTML'}',
          reply_markup: {
            inline_keyboard: keyboard
          }
        });
        this.logger.info('Отправлено меню: ${node.id}');
        
        // Обработка callback для кнопок меню
        ${generateCallbackHandlers(buttons, nextNodes)}`;
        break;
        
      default:
        // Для неизвестных типов узлов создаем заглушку
        nodeCode = `
        // Неизвестный тип узла: ${node.type}
        this.logger.warn('Неподдерживаемый тип узла: ${node.type}');
        ${generateNextNodeTransition(nextNodes)}`;
    }
    
    return nodeCode;
}

/**
 * Генерация обработчиков узлов
 */
function generateNodeHandlers(nodes, connectionMap, config) {
  const nodeHandlers = nodes.map(node => {
    const nextNodes = connectionMap[node.id] || [];
    const nodeCode = generateNodeCode(node, nextNodes, config);
    
    return `
      case '${node.id}':
        ${nodeCode.split('\n').map(line => '  ' + line).join('\n')}
        break;`;
  }).join('\n');
  
  return nodeHandlers;
}

/**
 * Генерация основного обработчика выполнения
 */
function generateMainExecutionHandler(nodes, connectionMap, config) {
  const startNodes = nodes.filter(node => node.type === 'entry-point' || node.type === 'trigger-command');
  const nodeHandlers = generateNodeHandlers(nodes, connectionMap, config);
  
  // Определяем стартовый узел
  const primaryStartNode = startNodes[0];
  
  return `
    let currentNodeId = '${primaryStartNode.id}';
    let executionCount = 0;
    const maxExecutions = 100;
    
    // Определяем стартовый узел на основе типа сообщения
    ${generateStartNodeDetection(startNodes)}
    
    while (currentNodeId && executionCount < maxExecutions) {
      executionCount++;
      
      switch (currentNodeId) {
        ${nodeHandlers}
        
        default:
          this.logger.warn('Неизвестный узел:', currentNodeId);
          return;
      }
      
      // Сброс currentNodeId для предотвращения бесконечного цикла
      currentNodeId = null;
    }
    
    if (executionCount >= maxExecutions) {
      this.logger.warn('Достигнут лимит выполнений');
    }`;
}

/**
 * Генерация кода перехода к следующему узлу (базовая версия)
 */
function generateNextNodeTransition(nextNodes) {
  if (nextNodes.length === 0) {
    return 'currentNodeId = null; // Конец потока';
  }
  
  if (nextNodes.length === 1) {
    return `currentNodeId = '${nextNodes[0].targetNodeId}';`;
  }
  
  // Если несколько следующих узлов, берем первый
  return `currentNodeId = '${nextNodes[0].targetNodeId}'; // Переход к первому из ${nextNodes.length} узлов`;
}

/**
 * Генерация улучшенного кода перехода с поддержкой условий
 * @param {Object} graphNode - Узел в графе выполнения
 * @param {Object} config - Конфигурация экспорта
 * @returns {string} Код перехода
 */
function generateAdvancedNodeTransition(graphNode, config) {
  const outgoingConnections = graphNode.outgoing || [];
  
  if (outgoingConnections.length === 0) {
    return `
      ${config.includeComments ? '// Конец потока - нет исходящих соединений' : ''}
      currentNodeId = null;`;
  }
  
  if (outgoingConnections.length === 1) {
    const connection = outgoingConnections[0];
    return `
      ${config.includeComments ? `// Переход к узлу: ${connection.targetNodeId}` : ''}
      currentNodeId = '${connection.targetNodeId}';`;
  }
  
  // Обработка условных переходов
  const conditionalOutputs = graphNode.conditionalOutputs || new Map();
  
  if (conditionalOutputs.size > 1) {
    // Генерируем условную логику для разных выходов
    let conditionalCode = `
      ${config.includeComments ? '// Условные переходы на основе результата узла' : ''}
      let nextNodeId = null;
      
      // Определяем следующий узел на основе результата выполнения`;
    
    // Обрабатываем каждый тип выхода
    conditionalOutputs.forEach((connections, outputType) => {
      if (outputType === 'true' || outputType === 'success') {
        conditionalCode += `
        if (result && result.success === true) {
          nextNodeId = '${connections[0].targetNodeId}';
        }`;
      } else if (outputType === 'false' || outputType === 'error') {
        conditionalCode += `
        else if (result && result.success === false) {
          nextNodeId = '${connections[0].targetNodeId}';
        }`;
      } else if (outputType !== 'output') {
        conditionalCode += `
        else if (result && result.output === '${outputType}') {
          nextNodeId = '${connections[0].targetNodeId}';
        }`;
      }
    });
    
    // Добавляем fallback
    const defaultConnection = conditionalOutputs.get('output') || conditionalOutputs.get('default');
    if (defaultConnection && defaultConnection.length > 0) {
      conditionalCode += `
        else {
          nextNodeId = '${defaultConnection[0].targetNodeId}'; // Переход по умолчанию
        }`;
    } else {
      conditionalCode += `
        else {
          nextNodeId = null; // Нет подходящего перехода
        }`;
    }
    
    conditionalCode += `
      
      currentNodeId = nextNodeId;`;
    
    return conditionalCode;
  }
  
  // Простой случай - несколько соединений без условий
  return `
    ${config.includeComments ? `// Переход к первому из ${outgoingConnections.length} узлов` : ''}
    currentNodeId = '${outgoingConnections[0].targetNodeId}';`;
}

/**
 * Генерация inline клавиатуры для меню
 */
function generateInlineKeyboard(buttons, nextNodes, connectionMap) {
  if (!buttons || buttons.length === 0) {
    return '[]';
  }
  
  // Группируем кнопки по рядам
  const rows = {};
  buttons.forEach(button => {
    const row = button.row || 0;
    if (!rows[row]) rows[row] = [];
    rows[row].push(button);
  });
  
  const keyboardRows = Object.keys(rows).sort().map(rowIndex => {
    const rowButtons = rows[rowIndex].map(button => {
      return `{ text: '${button.text}', callback_data: '${button.value || button.id}' }`;
    });
    return `[${rowButtons.join(', ')}]`;
  });
  
  return `[${keyboardRows.join(', ')}]`;
}

/**
 * Генерация обработчиков callback для кнопок
 */
function generateCallbackHandlers(buttons, nextNodes) {
  if (!buttons || buttons.length === 0) {
    return '';
  }
  
  const handlers = buttons.map(button => {
    const callbackData = button.value || button.id;
    // Ищем соответствующий переход для этой кнопки
    const targetNode = nextNodes.find(node => 
      node.sourceOutput === button.id || 
      node.sourceOutput === callbackData
    );
    
    if (targetNode) {
      return `
        if (context.callbackQuery?.data === '${callbackData}') {
          currentNodeId = '${targetNode.targetNodeId}';
          return;
        }`;
    }
    
    return `
        if (context.callbackQuery?.data === '${callbackData}') {
          this.logger.info('Обработка callback: ${callbackData}');
          // Нет перехода для этой кнопки
        }`;
  }).join('');
  
  return handlers;
}

/**
 * Генерация логики определения стартового узла
 */
function generateStartNodeDetection(startNodes) {
  if (startNodes.length === 1) {
    return `// Используем единственный стартовый узел: ${startNodes[0].id}`;
  }
  
  const detectionCode = startNodes.map(node => {
    if (node.type === 'trigger-command') {
      const command = node.config?.command || '/start';
      return `
      if (context.message?.text === '${command}') {
        currentNodeId = '${node.id}';
      }`;
    }
    
    if (node.type === 'entry-point') {
      return `
      if (context.message?.text === '/start' || !context.message?.text) {
        currentNodeId = '${node.id}';
      }`;
    }
    
    return '';
  }).filter(Boolean).join(' else ');
  
  return detectionCode || `// Используем первый стартовый узел по умолчанию`;
}

/**
 * Генерация точки входа
 * @param {Object} botSchema - Схема бота
 * @param {Object} config - Конфигурация экспорта
 * @returns {string} Код точки входа
 */
function generateEntryPoint(botSchema, config) {
  const className = `${botSchema.name?.replace(/[^a-zA-Z0-9]/g, '') || 'Generated'}Bot`;
  
  return `// Точка входа
if (require.main === module) {
  const token = process.env.BOT_TOKEN;
  
  if (!token) {
    console.error('❌ Не указан токен бота. Установите переменную BOT_TOKEN');
    process.exit(1);
  }
  
  const bot = new ${className}(token);
  
  // Обработка сигналов завершения
  process.on('SIGINT', () => {
    console.log('\\n🛑 Получен сигнал SIGINT. Завершение работы...');
    bot.bot.stopPolling();
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    console.log('\\n🛑 Получен сигнал SIGTERM. Завершение работы...');
    bot.bot.stopPolling();
    process.exit(0);
  });
}

module.exports = ${className};`;
}

// Генерация тестовых файлов
function generateTestFiles(botSchema, config) {
  const testCode = `const ${botSchema.name?.replace(/[^a-zA-Z0-9]/g, '') || 'Generated'}Bot = require('./index');

describe('${botSchema.name || 'Generated'} Bot Tests', () => {
  let bot;
  
  beforeEach(() => {
    // Мокаем TelegramBot для тестов
    jest.mock('node-telegram-bot-api');
    bot = new (require('./index'))('test_token');
  });
  
  test('должен создаваться без ошибок', () => {
    expect(bot).toBeDefined();
  });
  
  test('должен обрабатывать текстовые сообщения', async () => {
    const testMessage = {
      message_id: 1,
      from: { id: 123, first_name: 'Test' },
      chat: { id: 456, type: 'private' },
      text: '/start',
      date: Math.floor(Date.now() / 1000)
    };
    
    await expect(bot.handleMessage(testMessage)).resolves.not.toThrow();
  });
  
  test('должен управлять сессиями пользователей', () => {
    const userId = 123;
    const session = bot.getUserSession(userId);
    
    expect(session).toBeDefined();
    expect(typeof session).toBe('object');
  });
});
`;
  
  const packageJsonTest = {
    "scripts": {
      "test": "jest",
      "test:watch": "jest --watch",
      "test:coverage": "jest --coverage"
    },
    "devDependencies": {
      "jest": "^29.0.0",
      "@types/jest": "^29.0.0"
    },
    "jest": {
      "testEnvironment": "node",
      "collectCoverageFrom": [
        "index.js"
      ]
    }
  };
  
  return {
    'test/bot.test.js': testCode,
    'jest.config.js': `module.exports = ${JSON.stringify(packageJsonTest.jest, null, 2)};`
  };
}

// Генерация Docker файлов
function generateDockerFiles(botSchema, config) {
  const dockerfile = `# Используем официальный Node.js образ
FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем исходный код
COPY . .

# Создаем пользователя для безопасности
RUN addgroup -g 1001 -S nodejs
RUN adduser -S botuser -u 1001

# Меняем владельца файлов
RUN chown -R botuser:nodejs /app
USER botuser

# Открываем порт (если нужен для webhook)
EXPOSE 3000

# Команда запуска
CMD ["node", "index.js"]
`;
  
  const dockerCompose = `version: '3.8'

services:
  ${botSchema.name?.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'bot'}:
    build: .
    environment:
      - BOT_TOKEN=\${BOT_TOKEN}
      - NODE_ENV=production
    restart: unless-stopped
    volumes:
      - ./logs:/app/logs
    networks:
      - bot-network

networks:
  bot-network:
    driver: bridge

volumes:
  logs:
`;
  
  const dockerIgnore = `node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.nyc_output
coverage
.docker
Dockerfile
docker-compose.yml
.dockerignore
`;
  
  return {
    'Dockerfile': dockerfile,
    'docker-compose.yml': dockerCompose,
    '.dockerignore': dockerIgnore
  };
}

// Улучшенная генерация package.json
function generatePackageJsonEnhanced(botSchema, config) {
  const dependencies = {
    "node-telegram-bot-api": "^0.61.0"
  };
  
  // Добавляем зависимости в зависимости от используемых узлов
  const nodeTypes = botSchema.configuration?.nodes?.map(node => node.type) || [];
  
  if (nodeTypes.includes('http_request') || nodeTypes.includes('webhook')) {
    dependencies.axios = "^1.4.0";
  }
  
  if (nodeTypes.includes('database_query')) {
    dependencies.sqlite3 = "^5.1.6";
  }
  
  if (nodeTypes.includes('schedule')) {
    dependencies['node-cron'] = "^3.0.2";
  }
  
  const packageJson = {
    name: botSchema.name?.toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'generated-bot',
    version: '1.0.0',
    description: botSchema.description || `Автоматически сгенерированный Telegram бот`,
    main: 'index.js',
    scripts: {
      start: 'node index.js',
      dev: 'nodemon index.js',
      'docker:build': 'docker build -t bot .',
      'docker:run': 'docker run --env-file .env bot'
    },
    dependencies,
    devDependencies: {
      nodemon: '^3.0.1'
    },
    engines: {
      node: '>=16.0.0'
    },
    keywords: ['telegram', 'bot', 'chatbot', 'generated'],
    author: 'Bot Constructor',
    license: 'MIT'
  };
  
  if (config.includeTests) {
    packageJson.devDependencies.jest = '^29.0.0';
    packageJson.scripts.test = 'jest';
  }
  
  return JSON.stringify(packageJson, null, 2);
}

// Экспорт бота в Python код
router.post('/:botId/python', async (req, res) => {
  try {
    const { botId } = req.params;
    const { options = {} } = req.body;
    
    // Загружаем бота
    const botPath = path.join(__dirname, '..', 'data', 'bots', `bot_${botId}.json`);
    
    if (!fs.existsSync(botPath)) {
      return res.status(404).json({
        success: false,
        error: 'Бот не найден'
      });
    }
    
    const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
    
    // Экспортируем в Python
    const exportResult = exportBotToPython(botData, options);
    
    if (!exportResult.success) {
      return res.status(500).json({
        success: false,
        error: exportResult.error
      });
    }
    
    // Создаем временную директорию для экспорта
    const tempDir = path.join(__dirname, '..', 'temp', `export_python_${botId}_${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });
    
    // Записываем файлы
    exportResult.files.forEach(file => {
      const filePath = path.join(tempDir, file.path);
      fs.writeFileSync(filePath, file.content);
    });
    
    // Создаем ZIP архив
    const zipPath = path.join(tempDir, `${botData.name || botId}-python.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    output.on('close', () => {
      // Отправляем архив
      res.download(zipPath, `${botData.name || botId}-python.zip`, (err) => {
        if (err) {
          console.error('Ошибка отправки архива:', err);
        }
        
        // Очищаем временные файлы
        setTimeout(() => {
          try {
            fs.rmSync(tempDir, { recursive: true, force: true });
          } catch (cleanupError) {
            console.error('Ошибка очистки временных файлов:', cleanupError);
          }
        }, 5000);
      });
    });
    
    archive.on('error', (err) => {
      console.error('Ошибка создания архива:', err);
      res.status(500).json({
        success: false,
        error: 'Ошибка создания архива'
      });
    });
    
    archive.pipe(output);
    
    // Добавляем файлы в архив
    exportResult.files.forEach(file => {
      archive.append(file.content, { name: file.path });
    });
    
    archive.finalize();
    
  } catch (error) {
    console.error('Ошибка экспорта в Python:', error);
    res.status(500).json({
      success: false,
      error: 'Внутренняя ошибка сервера'
    });
  }
});

// Экспорт бота в Node.js код
router.post('/:botId/nodejs', async (req, res) => {
  try {
    const { botId } = req.params;
    const { options = {} } = req.body;
    
    // Загружаем бота
    const botPath = path.join(__dirname, '..', 'data', 'bots', `bot_${botId}.json`);
    
    if (!fs.existsSync(botPath)) {
      return res.status(404).json({
        success: false,
        error: 'Бот не найден'
      });
    }
    
    const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
    
    // Экспортируем (пока простая реализация без TypeScript)
    const exportResult = exportBotToNodeJS(botData, options);
    
    if (!exportResult.success) {
      return res.status(500).json({
        success: false,
        error: exportResult.error
      });
    }
    
    // Создаем временную директорию для экспорта
    const tempDir = path.join(__dirname, '..', 'temp', `export_${botId}_${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });
    
    // Записываем файлы
    exportResult.files.forEach(file => {
      const filePath = path.join(tempDir, file.path);
      fs.writeFileSync(filePath, file.content);
    });
    
    // Создаем ZIP архив
    const zipPath = path.join(tempDir, `${botData.name || botId}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    output.on('close', () => {
      // Отправляем архив
      res.download(zipPath, `${botData.name || botId}.zip`, (err) => {
        if (err) {
          console.error('Ошибка отправки архива:', err);
        }
        
        // Очищаем временные файлы
        setTimeout(() => {
          try {
            fs.rmSync(tempDir, { recursive: true, force: true });
          } catch (cleanupError) {
            console.error('Ошибка очистки временных файлов:', cleanupError);
          }
        }, 5000);
      });
    });
    
    archive.on('error', (err) => {
      console.error('Ошибка создания архива:', err);
      res.status(500).json({
        success: false,
        error: 'Ошибка создания архива'
      });
    });
    
    archive.pipe(output);
    
    // Добавляем файлы в архив
    exportResult.files.forEach(file => {
      archive.append(file.content, { name: file.path });
    });
    
    archive.finalize();
    
  } catch (error) {
    console.error('Ошибка экспорта в Node.js:', error);
    res.status(500).json({
      success: false,
      error: 'Внутренняя ошибка сервера'
    });
  }
});

// Улучшенная реализация экспорта с использованием ExecutionEngine
function exportBotToNodeJS(botSchema, options = {}) {
  const defaultOptions = {
    includeComments: true,
    useExecutionEngine: true,
    optimizeCode: true,
    includeDebugInfo: false,
    minify: false,
    generateDockerfile: false,
    includeTests: true,
    platform: 'telegram',
    outputDir: './exported-bot'
  };
  
  const opts = { ...defaultOptions, ...options };
  
  try {
    // Валидируем схему бота
    const validation = validateBotSchema(botSchema);
    if (!validation.isValid) {
      return {
        success: false,
        error: `Ошибка валидации схемы: ${validation.errors.join(', ')}`,
        validation
      };
    }
    
    // Генерируем основной файл бота с использованием ExecutionEngine
    const botCode = generateOptimizedBotCode(botSchema, opts);
    
    // Генерируем package.json с правильными зависимостями
    const packageJson = generatePackageJsonEnhanced(botSchema, opts);
    
    // Генерируем README.md с документацией
    const readme = generateReadme(botSchema, opts);
    
    // Генерируем .env файл
    const envFile = generateEnvExample();
    
    // Генерируем тесты если нужно
    const testFiles = opts.includeTests ? generateTestFiles(botSchema, opts) : {};
    
    // Генерируем Dockerfile если нужно
    const dockerFiles = opts.generateDockerfile ? generateDockerFiles(botSchema, opts) : {};
    
    // Генерируем конфигурационный файл
    const configFile = generateConfigFile(botSchema);
    
    const files = {
      'index.js': botCode,
      'package.json': packageJson,
      'README.md': readme,
      '.env.example': envFile,
      'config.json': configFile,
      ...testFiles,
      ...dockerFiles
    };
    
    return {
      success: true,
      files,
      metadata: {
        botName: botSchema.name || 'Generated Bot',
        nodeCount: botSchema.configuration?.nodes?.length || 0,
        connectionCount: botSchema.configuration?.connections?.length || 0,
        generatedAt: new Date().toISOString(),
        validation,
        features: {
          hasTests: opts.includeTests,
          hasDocker: opts.generateDockerfile,
          optimized: opts.optimizeCode,
          useExecutionEngine: opts.useExecutionEngine
        }
      }
    };
  } catch (error) {
    return {
      success: false,
      files: {},
      error: error.message,
      stack: error.stack
    };
  }
}

function generateMainFile(botSchema, options) {
  const commandNodes = botSchema.configuration?.nodes?.filter(
    node => node.type === 'trigger-command'
  ) || [];
  
  const commandHandlers = commandNodes.map(node => {
    const command = node.data.command;
    const handlerName = sanitizeHandlerName(command);
    const connectedActions = getConnectedActions(botSchema, node.id);
    
    return `
bot.onText(/${command.replace('/', '\\/')}/,  async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(\`📨 Команда ${command} от пользователя \${userId}\`);
  
  try {
${connectedActions.map(action => generateActionCode(action)).join('\n')}
  } catch (error) {
    console.error('Ошибка обработки команды ${command}:', error);
    bot.sendMessage(chatId, 'Произошла ошибка при обработке команды.');
  }
});`;
  }).join('\n');
  
  const mainCode = `${options.includeComments ? generateFileHeader(botSchema) : ''}
const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');

// Загружаем конфигурацию
const config = require('./config.json');

// Создаем бота
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Состояние пользователей
const userStates = new Map();

// Переменные бота
const botVariables = ${JSON.stringify(botSchema.configuration?.variables || {}, null, 2)};

${options.includeComments ? '// Обработчики команд' : ''}
${commandHandlers}

${options.includeComments ? '// Вспомогательные функции' : ''}
function updateUserState(userId) {
  if (!userStates.has(userId)) {
    userStates.set(userId, {
      messageCount: 0,
      lastActivity: new Date(),
      variables: new Map()
    });
  }
  
  const state = userStates.get(userId);
  state.messageCount++;
  state.lastActivity = new Date();
}

function replaceVariables(text, userId) {
  let result = text;
  
  // Заменяем глобальные переменные
  for (const [key, variable] of Object.entries(botVariables)) {
    const placeholder = \`{{\${key}}}\`;
    result = result.replace(new RegExp(placeholder, 'g'), variable.defaultValue);
  }
  
  // Заменяем пользовательские переменные
  const userState = userStates.get(userId);
  if (userState) {
    result = result.replace(/{{message_count}}/g, userState.messageCount);
    result = result.replace(/{{user_count}}/g, userStates.size);
  }
  
  return result;
}

${options.includeComments ? '// Запуск бота' : ''}
console.log('🤖 Бот запущен!');
console.log('Название:', config.name);
console.log('Описание:', config.description);

bot.on('polling_error', (error) => {
  console.error('Ошибка polling:', error);
});

process.on('SIGINT', () => {
  console.log('\\n🛑 Остановка бота...');
  bot.stopPolling();
  process.exit(0);
});
`;

  return {
    path: 'index.js',
    content: mainCode,
    type: 'js'
  };
}

function generateFileHeader(botSchema) {
  return `/**
 * ${botSchema.name}
 * ${botSchema.description}
 * 
 * Сгенерировано автоматически из конструктора ботов
 * Дата: ${new Date().toLocaleString('ru-RU')}
 */

`;
}

function getConnectedActions(botSchema, nodeId) {
  const edges = botSchema.configuration?.edges || [];
  const nodes = botSchema.configuration?.nodes || [];
  
  return edges
    .filter(edge => edge.source === nodeId)
    .map(edge => nodes.find(node => node.id === edge.target))
    .filter(Boolean);
}

function generateActionCode(action) {
  switch (action.type) {
    case 'action-send-message':
      return `    // Отправляем сообщение: ${action.data.label}
    updateUserState(userId);
    const message = replaceVariables(\`${action.data.text}\`, userId);
    await bot.sendMessage(chatId, message, { 
      parse_mode: '${action.data.parseMode || 'HTML'}' 
    });
    console.log('✅ Отправлено сообщение');`;

    default:
      return `    // Неизвестное действие: ${action.type}
    console.warn('Неподдерживаемое действие:', '${action.type}');`;
  }
}

function sanitizeHandlerName(command) {
  return command.replace(/[^a-zA-Z0-9]/g, '').replace(/^./, str => str.toUpperCase());
}

function generatePackageJson(botSchema) {
  const packageJson = {
    name: botSchema.id || 'exported-bot',
    version: '1.0.0',
    description: botSchema.description || 'Экспортированный бот из конструктора',
    main: 'index.js',
    scripts: {
      start: 'node index.js',
      dev: 'nodemon index.js'
    },
    dependencies: {
      'node-telegram-bot-api': '^0.61.0'
    },
    devDependencies: {
      nodemon: '^2.0.22'
    },
    keywords: ['telegram', 'bot', 'chatbot'],
    author: 'Bot Constructor',
    license: 'MIT'
  };

  return {
    path: 'package.json',
    content: JSON.stringify(packageJson, null, 2),
    type: 'json'
  };
}

function generateReadme(botSchema, config) {
  const nodes = botSchema.configuration?.nodes || [];
  
  // Находим команды
  const commands = nodes
    .filter(node => node.type === 'trigger-command' || node.type === 'entry-point')
    .map(node => {
      if (node.type === 'entry-point') {
        return `- \`/start\` - Запуск бота`;
      }
      const command = node.config?.command || '/unknown';
      const description = node.config?.description || node.config?.label || 'Команда бота';
      return `- \`${command}\` - ${description}`;
    })
    .join('\n') || '- `/start` - Запуск бота';
  
  // Находим интерактивные меню
  const menus = nodes
    .filter(node => node.type === 'interactive-menu')
    .map(node => {
      const title = node.config?.title || 'Меню';
      const buttonCount = node.config?.buttons?.length || 0;
      return `- **${title}** - ${buttonCount} кнопок`;
    })
    .join('\n');
  
  // Определяем используемые технологии
  const technologies = ['Node.js', 'node-telegram-bot-api'];
  const nodeTypes = nodes.map(n => n.type);
  
  if (nodeTypes.includes('http_request') || nodeTypes.includes('webhook')) {
    technologies.push('Axios (HTTP запросы)');
  }
  if (nodeTypes.includes('database_query')) {
    technologies.push('SQLite3 (База данных)');
  }
  if (nodeTypes.includes('schedule')) {
    technologies.push('node-cron (Планировщик)');
  }
  
  const readme = `# ${botSchema.name || 'Сгенерированный бот'}

${botSchema.description || 'Автоматически сгенерированный Telegram бот из визуального конструктора.'}

## 🤖 О боте

Этот бот создан с помощью визуального конструктора ботов и содержит:
- **${nodes.length}** узлов логики
- **${botSchema.configuration?.connections?.length || 0}** связей между узлами
- **${nodes.filter(n => n.type === 'interactive-menu').length}** интерактивных меню
- **${nodes.filter(n => n.type === 'trigger-command').length}** команд

## 🚀 Быстрый старт

### 1. Установка зависимостей
\`\`\`bash
npm install
\`\`\`

### 2. Настройка токена
Получите токен у [@BotFather](https://t.me/BotFather) и создайте файл \`.env\`:
\`\`\`bash
cp .env.example .env
# Отредактируйте .env и добавьте ваш токен
\`\`\`

### 3. Запуск бота
\`\`\`bash
# Обычный запуск
npm start

# Режим разработки (с автоперезагрузкой)
npm run dev
\`\`\`

## 📋 Команды бота

${commands}

${menus ? `## 🎛️ Интерактивные меню\n\n${menus}\n` : ''}

## 🛠️ Технологии

${technologies.map(tech => `- ${tech}`).join('\n')}

## 📁 Структура проекта

\`\`\`
${botSchema.name?.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'bot'}/
├── index.js          # Основной файл бота
├── package.json      # Зависимости и скрипты
├── config.json       # Конфигурация бота
├── .env.example      # Пример переменных окружения
├── README.md         # Эта документация
${config.includeTests ? '├── test/            # Тесты\n├── jest.config.js   # Конфигурация Jest\n' : ''}${config.generateDockerfile ? '├── Dockerfile       # Docker образ\n├── docker-compose.yml # Docker Compose\n└── .dockerignore    # Исключения Docker\n' : '└── logs/            # Логи бота (создается автоматически)'}
\`\`\`

## 🔧 Настройка

### Переменные окружения

Создайте файл \`.env\` на основе \`.env.example\`:

\`\`\`env
BOT_TOKEN=your_bot_token_here
NODE_ENV=production
\`\`\`

### Конфигурация

Основные настройки бота находятся в \`config.json\`. Этот файл генерируется автоматически и содержит:
- Название и описание бота
- Переменные бота
- Метаданные экспорта

${config.includeTests ? `## 🧪 Тестирование

Запуск тестов:
\`\`\`bash
# Запуск всех тестов
npm test

# Запуск тестов в режиме наблюдения
npm run test:watch

# Запуск тестов с покрытием кода
npm run test:coverage
\`\`\`
` : ''}

${config.generateDockerfile ? `## 🐳 Docker

### Сборка образа
\`\`\`bash
npm run docker:build
\`\`\`

### Запуск с Docker Compose
\`\`\`bash
# Создайте .env файл с токеном
echo "BOT_TOKEN=your_token_here" > .env

# Запуск
docker-compose up -d

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down
\`\`\`
` : ''}

## 📊 Мониторинг

Бот автоматически логирует:
- Запуск и остановку
- Обработку сообщений
- Ошибки выполнения
- Статистику использования

Логи выводятся в консоль и могут быть перенаправлены в файл:
\`\`\`bash
npm start > logs/bot.log 2>&1
\`\`\`

## 🔄 Обновление

Для обновления бота:
1. Экспортируйте новую версию из конструктора
2. Замените файлы (кроме \`.env\` и пользовательских данных)
3. Обновите зависимости: \`npm install\`
4. Перезапустите бота

## 📞 Поддержка

Если у вас возникли проблемы:
1. Проверьте правильность токена в \`.env\`
2. Убедитесь, что все зависимости установлены
3. Проверьте логи на наличие ошибок
4. Обратитесь к документации конструктора ботов

---

**Дата экспорта:** ${new Date().toLocaleString('ru-RU')}  
**Версия конструктора:** 2.0  
**Использует ExecutionEngine:** ${config.useExecutionEngine ? 'Да' : 'Нет'}
`;

  return readme;
}

function generateEnvExample() {
  return {
    path: '.env.example',
    content: `# Токен Telegram бота (получите у @BotFather)
TELEGRAM_BOT_TOKEN=your_bot_token_here

# Режим разработки
NODE_ENV=production
`,
    type: 'txt'
  };
}

function generateConfigFile(botSchema) {
  const config = {
    name: botSchema.name,
    description: botSchema.description,
    version: '1.0.0',
    exported: new Date().toISOString(),
    variables: botSchema.configuration?.variables || {}
  };

  return {
    path: 'config.json',
    content: JSON.stringify(config, null, 2),
    type: 'json'
  };
}

// Функция экспорта в Python
function exportBotToPython(botSchema, options = {}) {
  const defaultOptions = {
    includeComments: true,
    useAsyncio: true,
    framework: 'pyTelegramBotAPI'
  };
  
  const opts = { ...defaultOptions, ...options };
  
  try {
    const files = [];
    
    files.push(generateMainPythonFile(botSchema, opts));
    files.push(generateRequirementsTxt(botSchema));
    files.push(generatePythonReadme(botSchema));
    files.push(generatePythonEnvFile());
    files.push(generatePythonConfig(botSchema));
    files.push(generateRunScript());
    
    return {
      success: true,
      files
    };
  } catch (error) {
    return {
      success: false,
      files: [],
      error: error.message
    };
  }
}

function generateMainPythonFile(botSchema, options) {
  const commandNodes = botSchema.configuration?.nodes?.filter(
    node => node.type === 'trigger-command'
  ) || [];
  
  const commandHandlers = commandNodes.map(node => {
    const command = node.data.command.replace('/', '');
    const connectedActions = getConnectedActions(botSchema, node.id);
    
    return `
@bot.message_handler(commands=['${command}'])
def handle_${command}(message):
    """Обработчик команды /${command}"""
    chat_id = message.chat.id
    user_id = message.from_user.id
    
    logger.info(f"📨 Команда /${command} от пользователя {user_id}")
    
    try:
        update_user_state(user_id)
        
${connectedActions.map(action => generatePythonActionCode(action)).join('\n')}
        
    except Exception as e:
        logger.error(f"Ошибка обработки команды /${command}: {e}")
        bot.send_message(chat_id, "Произошла ошибка при обработке команды.")`;
  }).join('\n');
  
  const mainCode = `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
${botSchema.name}
${botSchema.description}

Сгенерировано автоматически из конструктора ботов
Дата: ${new Date().toLocaleString('ru-RU')}
"""

import os
import json
import logging
from datetime import datetime
from collections import defaultdict

import telebot

# Настройка логирования
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Загружаем конфигурацию
with open('config.json', 'r', encoding='utf-8') as f:
    config = json.load(f)

# Создаем бота
bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
if not bot_token:
    raise ValueError("TELEGRAM_BOT_TOKEN не установлен")

bot = telebot.TeleBot(bot_token)

# Состояние пользователей
user_states = defaultdict(lambda: {'message_count': 0, 'last_activity': datetime.now()})

# Переменные бота
bot_variables = ${JSON.stringify(botSchema.configuration?.variables || {}, null, 4).replace(/"/g, "'")}

start_time = datetime.now()

${commandHandlers}

def update_user_state(user_id):
    """Обновляет состояние пользователя"""
    state = user_states[user_id]
    state['message_count'] += 1
    state['last_activity'] = datetime.now()

def replace_variables(text, user_id):
    """Заменяет переменные в тексте"""
    result = text
    
    for key, variable in bot_variables.items():
        placeholder = f"{{{{{key}}}}}"
        result = result.replace(placeholder, str(variable.get('defaultValue', '')))
    
    state = user_states[user_id]
    result = result.replace('{{message_count}}', str(state['message_count']))
    result = result.replace('{{user_count}}', str(len(user_states)))
    
    uptime = datetime.now() - start_time
    result = result.replace('{{uptime}}', f"{uptime.seconds // 3600} часов")
    
    return result

def main():
    """Основная функция запуска бота"""
    logger.info("🤖 Бот запущен!")
    logger.info(f"Название: {config['name']}")
    
    try:
        bot.polling(none_stop=True)
    except KeyboardInterrupt:
        logger.info("🛑 Остановка бота...")
    finally:
        bot.stop_polling()

if __name__ == '__main__':
    main()
`;

  return {
    path: 'main.py',
    content: mainCode,
    type: 'py'
  };
}

function generatePythonActionCode(action) {
  switch (action.type) {
    case 'action-send-message':
      return `        message_text = replace_variables("""${action.data.text}""", user_id)
        bot.send_message(chat_id, message_text, parse_mode='${action.data.parseMode || 'HTML'}')
        logger.info("✅ Отправлено сообщение")`;

    default:
      return `        logger.warning(f"Неподдерживаемое действие: ${action.type}")`;
  }
}

function generateRequirementsTxt(botSchema) {
  return {
    path: 'requirements.txt',
    content: `pyTelegramBotAPI==4.14.0
python-dotenv==1.0.0
requests==2.31.0
`,
    type: 'txt'
  };
}

function generatePythonReadme(botSchema) {
  const commands = botSchema.configuration?.nodes
    ?.filter(node => node.type === 'trigger-command')
    ?.map(node => `- \`${node.data.command}\` - ${node.data.description || node.data.label}`)
    ?.join('\n') || 'Команды не найдены';

  return {
    path: 'README.md',
    content: `# ${botSchema.name}

${botSchema.description}

## 🚀 Быстрый старт

### 1. Установка зависимостей
\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 2. Настройка
\`\`\`bash
cp .env.example .env
# Отредактируйте .env и добавьте токен бота
\`\`\`

### 3. Запуск
\`\`\`bash
python main.py
\`\`\`

## 📋 Команды бота

${commands}

Дата экспорта: ${new Date().toLocaleString('ru-RU')}
`,
    type: 'md'
  };
}

function generatePythonEnvFile() {
  return {
    path: '.env.example',
    content: `TELEGRAM_BOT_TOKEN=your_bot_token_here
LOG_LEVEL=INFO
`,
    type: 'txt'
  };
}

function generatePythonConfig(botSchema) {
  return {
    path: 'config.json',
    content: JSON.stringify({
      name: botSchema.name,
      description: botSchema.description,
      version: '1.0.0',
      exported: new Date().toISOString()
    }, null, 2),
    type: 'json'
  };
}

function generateRunScript() {
  return {
    path: 'run.bat',
    content: `@echo off
echo 🤖 Запуск Python бота...
python main.py
pause
`,
    type: 'bat'
  };
}

module.exports = router;