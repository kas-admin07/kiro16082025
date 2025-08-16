const NodeDictionary = require('../data/node-dictionary');
const fs = require('fs');
const path = require('path');

/**
 * Генератор исполняемого кода из ключей узлов
 */
class CodeGenerator {
    constructor() {
        this.dictionary = new NodeDictionary();
        this.logger = console;
    }

    /**
     * Генерирует исполняемый код бота из схемы
     */
    generateBotCode(botSchema) {
        try {
            this.logger.info('Генерация кода бота', { 
                botId: botSchema.id,
                nodeCount: botSchema.flow.length 
            });

            // Валидируем схему
            const validation = this.validateSchema(botSchema);
            if (!validation.isValid) {
                throw new Error(`Ошибка валидации: ${validation.errors.join(', ')}`);
            }

            // Генерируем код для каждого узла
            const nodeBlocks = this.generateNodeBlocks(botSchema.flow);

            // Генерируем граф выполнения
            const executionGraph = this.generateExecutionGraph(botSchema);

            // Собираем финальный код
            const finalCode = this.wrapInBotStructure(botSchema, nodeBlocks, executionGraph);

            return finalCode;
        } catch (error) {
            this.logger.error('Ошибка генерации кода:', error.message);
            throw error;
        }
    }

    /**
     * Валидирует схему бота
     */
    validateSchema(schema) {
        const errors = [];

        if (!schema.flow || !Array.isArray(schema.flow)) {
            errors.push('Схема должна содержать массив flow');
        }

        // Проверяем существование всех узлов в словаре
        for (const node of schema.flow || []) {
            if (!this.dictionary.hasNode(node.key)) {
                errors.push(`Узел ${node.key} не найден в словаре`);
            }
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Генерирует блоки кода для каждого узла
     */
    generateNodeBlocks(flowNodes) {
        const blocks = [];

        for (const flowNode of flowNodes) {
            const nodeDefinition = this.dictionary.getNode(flowNode.key);
            if (!nodeDefinition) {
                throw new Error(`Узел ${flowNode.key} не найден в словаре`);
            }

            // Интерполируем параметры в код узла
            const interpolatedCode = this.interpolateParameters(
                nodeDefinition.code, 
                flowNode.parameters || {}
            );

            blocks.push({
                id: flowNode.id,
                key: flowNode.key,
                name: nodeDefinition.name,
                code: interpolatedCode,
                next: flowNode.next || [],
                outputs: nodeDefinition.outputs || ['next']
            });
        }

        return blocks;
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
     * Генерирует граф выполнения узлов
     */
    generateExecutionGraph(schema) {
        const graph = {};

        // Строим граф связей между узлами
        for (const node of schema.flow) {
            graph[node.id] = {
                key: node.key,
                next: node.next || [],
                position: node.position || { x: 0, y: 0 }
            };
        }

        // Находим стартовый узел
        const startNode = schema.flow.find(node => 
            this.dictionary.getNode(node.key)?.category === 'triggers'
        );

        return {
            startNodeId: startNode ? startNode.id : null,
            graph: graph
        };
    }

    /**
     * Оборачивает сгенерированный код в структуру бота
     */
    wrapInBotStructure(schema, nodeBlocks, executionGraph) {
        const timestamp = new Date().toISOString();

        return `// Автоматически сгенерированный код бота
// Бот: ${schema.name || schema.id}
// Сгенерирован: ${timestamp}

const TelegramBot = require('node-telegram-bot-api');

class GeneratedBot {
  constructor(token) {
    this.bot = new TelegramBot(token, { polling: true });
    this.context = {};
    this.logger = console;
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.bot.on('message', async (message) => {
      try {
        await this.executeFlow(message);
      } catch (error) {
        this.logger.error('Ошибка выполнения:', error);
      }
    });
  }

  async executeFlow(message) {
    const context = {
      chatId: message.chat.id,
      userId: message.from.id,
      message: message
    };

    this.logger.info('Выполнение потока для пользователя:', context.userId);
    
    return { success: true };
  }
}

module.exports = GeneratedBot;`;
    }
}

module.exports = CodeGenerator;