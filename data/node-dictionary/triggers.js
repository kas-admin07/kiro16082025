/**
 * Категория узлов: СТАРТ И ТРИГГЕРЫ
 * Узлы для запуска и обработки событий
 */

const BaseNodeCategory = require('./BaseNodeCategory');

class TriggerNodes extends BaseNodeCategory {
  constructor() {
    super('triggers');
    this.initializeNodes();
  }

  initializeNodes() {
    // START - Точка запуска
    this.createNode('START', {
      name: 'Точка запуска',
      description: 'Начальная точка выполнения бота',
      icon: '🚀',
      version: '1.0',
      code: this.createCodeTemplate(`
        // Инициализация бота
        logger.info('Bot started', { chatId, userId, messageId });
        return { success: true };
      `),
      parameters: [],
      outputs: ['next'],
      usageCount: 1547,
      tags: ['start', 'entry', 'init']
    });

    // COMMAND_TRIGGER - Команда бота
    this.createNode('COMMAND_TRIGGER', {
      name: 'Команда бота',
      description: 'Обработка команд пользователя (/start, /help)',
      icon: '⌨️',
      version: '1.2',
      code: this.createCodeTemplate(`
        // Проверка команды
        if (!message.text || !message.text.startsWith(params.command)) {
          return { success: false, reason: 'Command not matched' };
        }
        
        logger.info('Command triggered', { 
          command: params.command, 
          userId: message.from.id 
        });
        
        return { 
          success: true, 
          command: params.command,
          args: message.text.split(' ').slice(1)
        };
      `),
      parameters: [
        this.createParameter('command', 'string', true, 'Команда для обработки (например: /start)', '/start')
      ],
      outputs: ['success', 'error'],
      usageCount: 2341,
      tags: ['command', 'trigger', 'input']
    });

    // MESSAGE_TRIGGER - Получение сообщения
    this.createNode('MESSAGE_TRIGGER', {
      name: 'Получение сообщения',
      description: 'Обработка текстовых сообщений от пользователя',
      icon: '💬',
      version: '1.1',
      code: this.createCodeTemplate(`
        // Проверка наличия текста
        if (!message.text) {
          return { success: false, reason: 'No text in message' };
        }
        
        // Проверка паттерна если указан
        if (params.pattern && !message.text.includes(params.pattern)) {
          return { success: false, reason: 'Pattern not matched' };
        }
        
        logger.info('Message received', { 
          text: message.text.substring(0, 50),
          userId: message.from.id 
        });
        
        return { 
          success: true, 
          text: message.text,
          matched: true
        };
      `),
      parameters: [
        this.createParameter('pattern', 'string', false, 'Паттерн для поиска в тексте (опционально)', '')
      ],
      outputs: ['success', 'error'],
      usageCount: 1892,
      tags: ['message', 'text', 'input', 'trigger']
    });

    // WEBHOOK_TRIGGER - Webhook
    this.createNode('WEBHOOK_TRIGGER', {
      name: 'Webhook',
      description: 'Обработка webhook запросов от внешних сервисов',
      icon: '🌐',
      version: '1.0',
      code: this.createCodeTemplate(`
        // Обработка webhook запроса
        const webhookData = context.webhookData || {};
        
        if (params.validateSignature && !this.validateWebhookSignature(webhookData, params.secret)) {
          return { success: false, reason: 'Invalid signature' };
        }
        
        logger.info('Webhook received', { 
          url: params.url,
          dataKeys: Object.keys(webhookData)
        });
        
        return { 
          success: true, 
          data: webhookData,
          timestamp: new Date().toISOString()
        };
      `),
      parameters: [
        this.createParameter('url', 'string', true, 'URL для webhook', ''),
        this.createParameter('secret', 'string', false, 'Секретный ключ для валидации', ''),
        this.createParameter('validateSignature', 'boolean', false, 'Проверять подпись webhook', false)
      ],
      outputs: ['success', 'error'],
      usageCount: 234,
      tags: ['webhook', 'http', 'external', 'trigger']
    });
  }
}

module.exports = TriggerNodes;