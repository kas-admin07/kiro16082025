/**
 * Категория узлов: УЛУЧШЕННЫЕ УЗЛЫ
 * Новые узлы с улучшенным UX дизайном
 */

const BaseNodeCategory = require('./BaseNodeCategory');

class ImprovedNodes extends BaseNodeCategory {
  constructor() {
    super('improved');
    this.initializeNodes();
  }

  initializeNodes() {
    // IMPROVED_TRIGGER - Улучшенный триггер
    this.createNode('IMPROVED_TRIGGER', {
      name: 'Команда',
      description: 'Запуск по команде',
      icon: '⚡',
      version: '2.0',
      code: this.createCodeTemplate(`
        // Обработка команды
        const command = params.command || '/start';
        if (message.text === command) {
          logger.info('Command triggered', { command, chatId });
          return { success: true, command };
        }
        return { success: false };
      `),
      parameters: [
        {
          name: 'command',
          type: 'string',
          required: true,
          default: '/start',
          description: 'Команда для активации'
        }
      ],
      outputs: ['success', 'fail'],
      usageCount: 892,
      tags: ['trigger', 'command', 'improved'],
      category: 'trigger'
    });

    // IMPROVED_ACTION - Улучшенное действие
    this.createNode('IMPROVED_ACTION', {
      name: 'Сообщение',
      description: 'Отправить текст',
      icon: '💬',
      version: '2.0',
      code: this.createCodeTemplate(`
        // Отправка сообщения
        const text = params.text || 'Привет!';
        const buttons = params.buttons || [];
        
        await bot.sendMessage(chatId, text, {
          reply_markup: buttons.length > 0 ? {
            inline_keyboard: buttons.map(btn => [{
              text: btn.text,
              callback_data: btn.data || btn.text
            }])
          } : undefined
        });
        
        logger.info('Message sent', { chatId, text, buttonsCount: buttons.length });
        return { success: true, text, buttons };
      `),
      parameters: [
        {
          name: 'text',
          type: 'string',
          required: true,
          default: 'Привет! Как дела?',
          description: 'Текст сообщения'
        },
        {
          name: 'buttons',
          type: 'array',
          required: false,
          default: [
            { text: 'Хорошо', data: 'good' },
            { text: 'Плохо', data: 'bad' }
          ],
          description: 'Кнопки под сообщением'
        }
      ],
      outputs: ['next'],
      usageCount: 1234,
      tags: ['action', 'message', 'improved'],
      category: 'action'
    });

    // IMPROVED_CONDITION - Улучшенное условие
    this.createNode('IMPROVED_CONDITION', {
      name: 'Условие',
      description: 'Проверка текста',
      icon: '🔍',
      version: '2.0',
      code: this.createCodeTemplate(`
        // Проверка условия
        const text = message.text || '';
        const condition = params.condition || 'содержит';
        const value = params.value || 'привет';
        
        let result = false;
        
        switch (condition) {
          case 'содержит':
            result = text.toLowerCase().includes(value.toLowerCase());
            break;
          case 'равно':
            result = text.toLowerCase() === value.toLowerCase();
            break;
          case 'начинается':
            result = text.toLowerCase().startsWith(value.toLowerCase());
            break;
        }
        
        logger.info('Condition checked', { text, condition, value, result });
        return { success: true, result, condition: \`\${condition} "\${value}"\` };
      `),
      parameters: [
        {
          name: 'condition',
          type: 'select',
          required: true,
          default: 'содержит',
          options: ['содержит', 'равно', 'начинается'],
          description: 'Тип проверки'
        },
        {
          name: 'value',
          type: 'string',
          required: true,
          default: 'привет',
          description: 'Значение для проверки'
        }
      ],
      outputs: ['true', 'false'],
      usageCount: 567,
      tags: ['condition', 'text', 'improved'],
      category: 'condition'
    });

    // IMPROVED_DATA - Улучшенные данные
    this.createNode('IMPROVED_DATA', {
      name: 'Сохранить',
      description: 'Записать данные',
      icon: '💾',
      version: '2.0',
      code: this.createCodeTemplate(`
        // Сохранение данных
        const key = params.key || 'user_name';
        const value = params.value || message.text;
        const scope = params.scope || 'user';
        
        // Сохраняем в соответствующую область
        switch (scope) {
          case 'session':
            sessionData[key] = value;
            break;
          case 'user':
            userData[key] = value;
            break;
          case 'global':
            globalData[key] = value;
            break;
        }
        
        logger.info('Data saved', { key, value, scope });
        return { success: true, key, value, scope };
      `),
      parameters: [
        {
          name: 'key',
          type: 'string',
          required: true,
          default: 'user_name',
          description: 'Ключ для сохранения'
        },
        {
          name: 'value',
          type: 'string',
          required: false,
          default: '{{message.text}}',
          description: 'Значение (по умолчанию - текст сообщения)'
        },
        {
          name: 'scope',
          type: 'select',
          required: true,
          default: 'user',
          options: ['session', 'user', 'global'],
          description: 'Область сохранения'
        }
      ],
      outputs: ['next'],
      usageCount: 445,
      tags: ['data', 'save', 'improved'],
      category: 'data'
    });
  }
}

module.exports = ImprovedNodes;