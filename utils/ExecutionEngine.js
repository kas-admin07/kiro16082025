/**
 * Движок выполнения схем на основе ключей узлов
 * Использует модульный словарь узлов для выполнения
 */
const NodeDictionary = require('../data/node-dictionary');

class ExecutionEngine {
  constructor(botInstance) {
    this.botInstance = botInstance;
    this.config = botInstance.config;
    this.dictionary = new NodeDictionary();
    this.executionContext = new Map(); // Контекст выполнения
    this.logger = console;
  }

  /**
   * Запуск выполнения схемы на основе ключей узлов
   */
  async executeWorkflow(message, startNodeId = null) {
    try {
      this.logger.info('Начало выполнения схемы', {
        botId: this.botInstance.id,
        userId: message.from?.id,
        startNodeId
      });

      // Найти стартовый узел
      const startNode = this.findStartNode(startNodeId);
      if (!startNode) {
        this.logger.warn('Стартовый узел не найден');
        return { success: false, error: 'Start node not found' };
      }

      // Создать расширенный контекст выполнения
      const context = {
        // Telegram данные
        message,
        chatId: message.chat?.id,
        userId: message.from?.id,
        messageId: message.message_id,
        
        // Контекст выполнения
        variables: new Map(),
        executionId: Date.now().toString(),
        startTime: new Date(),
        
        // Данные бота
        bot: this.botInstance.bot,
        botConfig: this.config,
        
        // Сессия пользователя
        session: this.getUserSession(message.from?.id),
        
        // Счетчики и защита
        executionCount: 0,
        maxExecutions: 100
      };

      // Выполнить схему начиная со стартового узла
      const result = await this.executeNode(startNode, context);
      
      this.logger.info('Выполнение схемы завершено', {
        botId: this.botInstance.id,
        executionId: context.executionId,
        success: result.success,
        executionCount: context.executionCount
      });

      return result;
    } catch (error) {
      this.logger.error('Ошибка выполнения схемы:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Найти стартовый узел по ключу
   */
  findStartNode(nodeId = null) {
    const nodes = this.config.configuration.nodes || this.config.flow || [];
    
    if (nodeId) {
      return nodes.find(node => node.id === nodeId);
    }

    // Ищем узел с ключом 'START' или категорией 'triggers'
    const startNode = nodes.find(node => {
      if (node.key === 'START') return true;
      if (node.type === 'start') return true; // Обратная совместимость
      
      // Проверяем через словарь
      const nodeDefinition = this.dictionary.getNode(node.key);
      return nodeDefinition?.category === 'triggers';
    });

    return startNode;
  }

  /**
   * Выполнить узел по ключу из словаря
   */
  async executeNode(node, context) {
    try {
      context.executionCount++;
      
      // Защита от бесконечных циклов
      if (context.executionCount > context.maxExecutions) {
        this.logger.warn('Достигнут лимит выполнений', {
          executionId: context.executionId,
          maxExecutions: context.maxExecutions
        });
        return { success: false, error: 'Max executions reached' };
      }

      this.logger.info('Выполнение узла', {
        nodeId: node.id,
        nodeKey: node.key,
        executionCount: context.executionCount
      });

      // Получаем определение узла из словаря
      const nodeDefinition = this.dictionary.getNode(node.key);
      if (!nodeDefinition) {
        this.logger.error('Узел не найден в словаре', { nodeKey: node.key });
        return { success: false, error: `Node ${node.key} not found in dictionary` };
      }

      // Интерполируем параметры в код узла
      const interpolatedCode = this.interpolateParameters(
        nodeDefinition.code,
        node.parameters || {}
      );

      // Выполняем код узла
      const nodeResult = await this.executeNodeCode(interpolatedCode, context, node);
      
      if (!nodeResult.success) {
        this.logger.error('Ошибка выполнения узла', {
          nodeId: node.id,
          error: nodeResult.error
        });
        return nodeResult;
      }

      // Определяем следующий узел для выполнения
      const nextNode = this.getNextNode(node, nodeResult, context);
      if (nextNode) {
        return await this.executeNode(nextNode, context);
      }

      return { success: true, result: nodeResult };
    } catch (error) {
      this.logger.error('Ошибка выполнения узла', {
        nodeId: node.id,
        error: error.message
      });
      return { success: false, error: error.message };
    }
  }

  /**
   * Интерполирует параметры в код узла
   */
  interpolateParameters(codeTemplate, parameters) {
    let interpolatedCode = codeTemplate;

    // Заменяем params.paramName на реальные значения
    interpolatedCode = interpolatedCode.replace(/params\.(\w+)/g, (match, paramName) => {
      const value = parameters[paramName];
      if (value === undefined || value === null) {
        return 'null';
      }
      if (typeof value === 'string') {
        return `"${value.replace(/"/g, '\\"')}"`;
      }
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      return String(value);
    });

    return interpolatedCode;
  }

  /**
   * Выполняет код узла в изолированном контексте
   */
  async executeNodeCode(code, context, node) {
    try {
      // Создаем асинхронную изолированную функцию для выполнения кода узла
      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      const nodeFunction = new AsyncFunction(
        'ctx', 'message', 'bot', 'logger', 'chatId', 'userId', 'messageId',
        `
        // Деструктуризация контекста для удобства
        const { variables, session } = ctx;
        const context = ctx; // Для обратной совместимости
        
        // Вспомогательные функции
        const saveUserData = async (key, value) => {
          if (!ctx.userData) ctx.userData = {};
          if (!ctx.userData[userId]) ctx.userData[userId] = {};
          ctx.userData[userId][key] = value;
        };
        
        const loadUserData = async (key) => {
          return ctx.userData?.[userId]?.[key] || null;
        };
        
        const saveChatData = async (key, value) => {
          if (!ctx.chatData) ctx.chatData = {};
          if (!ctx.chatData[chatId]) ctx.chatData[chatId] = {};
          ctx.chatData[chatId][key] = value;
        };
        
        const loadChatData = async (key) => {
          return ctx.chatData?.[chatId]?.[key] || null;
        };
        
        // Выполняем код узла
        ${code}
        `
      );

      // Выполняем функцию узла
      const result = await nodeFunction(
        context,
        context.message,
        context.bot,
        this.logger,
        context.chatId,
        context.userId,
        context.messageId
      );

      return result || { success: true };
    } catch (error) {
      this.logger.error('Ошибка выполнения кода узла', {
        nodeId: node.id,
        error: error.message
      });
      return { success: false, error: error.message };
    }
  }

  /**
   * Определяет следующий узел для выполнения
   */
  getNextNode(currentNode, result, context) {
    const nodes = this.config.configuration.nodes || this.config.flow || [];
    
    // Если у узла есть связи (next)
    if (currentNode.next && currentNode.next.length > 0) {
      const nextNodeId = currentNode.next[0]; // Берем первую связь
      return nodes.find(node => node.id === nextNodeId);
    }

    // Если у узла есть connections (старый формат)
    if (currentNode.connections && currentNode.connections.length > 0) {
      const nextNodeId = currentNode.connections[0];
      return nodes.find(node => node.id === nextNodeId);
    }

    // Если результат содержит информацию о следующем узле
    if (result.nextNodeId) {
      return nodes.find(node => node.id === result.nextNodeId);
    }

    return null; // Конец выполнения
  }

  /**
   * Получить сессию пользователя
   */
  getUserSession(userId) {
    if (!userId) return {};
    
    if (!this.executionContext.has(userId)) {
      this.executionContext.set(userId, {});
    }
    
    return this.executionContext.get(userId);
  }

  /**
   * Сохранить сессию пользователя
   */
  saveUserSession(userId, session) {
    if (!userId) return;
    this.executionContext.set(userId, session);
  }

  /**
   * Очистить старые сессии (вызывать периодически)
   */
  cleanupSessions() {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 часа
    
    for (const [userId, session] of this.executionContext.entries()) {
      if (session.lastActivity && (now - session.lastActivity) > maxAge) {
        this.executionContext.delete(userId);
      }
    }
  }
}

module.exports = ExecutionEngine;