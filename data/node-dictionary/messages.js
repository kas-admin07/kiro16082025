/**
 * Категория узлов: СООБЩЕНИЯ И ИНТЕРФЕЙС
 * Узлы для отправки сообщений и создания интерфейса
 */

const BaseNodeCategory = require('./BaseNodeCategory');

class MessageNodes extends BaseNodeCategory {
  constructor() {
    super('messages');
    this.initializeNodes();
  }

  initializeNodes() {
    // SEND_MESSAGE - Отправить текст
    this.createNode('SEND_MESSAGE', {
      name: 'Отправить текст',
      description: 'Отправка текстового сообщения пользователю',
      icon: '📤',
      version: '1.3',
      code: this.createCodeTemplate(`
        // Отправка сообщения
        const options = {
          parse_mode: params.parseMode || 'HTML',
          disable_web_page_preview: params.disablePreview || false
        };
        
        if (params.keyboard) {
          options.reply_markup = params.keyboard;
        }
        
        const sentMessage = await bot.sendMessage(
          context.chatId, 
          params.text, 
          options
        );
        
        logger.info('Message sent', { 
          messageId: sentMessage.message_id,
          textLength: params.text.length
        });
        
        return { 
          success: true, 
          messageId: sentMessage.message_id,
          text: params.text
        };
      `),
      parameters: [
        this.createParameter('text', 'string', true, 'Текст сообщения', 'Привет!'),
        this.createParameter('parseMode', 'enum', false, 'Режим форматирования', 'HTML'),
        this.createParameter('disablePreview', 'boolean', false, 'Отключить предпросмотр ссылок', false),
        this.createParameter('keyboard', 'object', false, 'Клавиатура (опционально)', null)
      ],
      outputs: ['success', 'error'],
      usageCount: 3421,
      tags: ['send', 'message', 'text']
    });

    // SEND_PHOTO - Отправить фото
    this.createNode('SEND_PHOTO', {
      name: 'Отправить фото',
      description: 'Отправка изображения с подписью',
      icon: '🖼️',
      version: '1.1',
      code: this.createCodeTemplate(`
        // Отправка фото
        const options = {};
        
        if (params.caption) {
          options.caption = params.caption;
          options.parse_mode = params.parseMode || 'HTML';
        }
        
        if (params.keyboard) {
          options.reply_markup = params.keyboard;
        }
        
        const sentMessage = await bot.sendPhoto(
          context.chatId, 
          params.photo, 
          options
        );
        
        logger.info('Photo sent', { 
          messageId: sentMessage.message_id,
          hasCaption: !!params.caption
        });
        
        return { 
          success: true, 
          messageId: sentMessage.message_id,
          photo: params.photo
        };
      `),
      parameters: [
        this.createParameter('photo', 'string', true, 'URL или file_id фотографии', ''),
        this.createParameter('caption', 'string', false, 'Подпись к фото', ''),
        this.createParameter('parseMode', 'enum', false, 'Режим форматирования подписи', 'HTML'),
        this.createParameter('keyboard', 'object', false, 'Клавиатура (опционально)', null)
      ],
      outputs: ['success', 'error'],
      usageCount: 1234,
      tags: ['send', 'photo', 'image', 'media']
    });

    // INLINE_KEYBOARD - Инлайн клавиатура
    this.createNode('INLINE_KEYBOARD', {
      name: 'Инлайн клавиатура',
      description: 'Создание инлайн клавиатуры с кнопками',
      icon: '⌨️',
      version: '1.1',
      code: this.createCodeTemplate(`
        // Создание инлайн клавиатуры
        const keyboard = {
          inline_keyboard: params.buttons.map(row => 
            row.map(btn => ({
              text: btn.text,
              callback_data: btn.callback || btn.text.toLowerCase()
            }))
          )
        };
        
        logger.info('Inline keyboard created', { 
          rows: params.buttons.length,
          totalButtons: params.buttons.flat().length
        });
        
        return { 
          success: true, 
          keyboard: keyboard,
          buttonCount: params.buttons.flat().length
        };
      `),
      parameters: [
        this.createParameter('buttons', 'array', true, 'Массив рядов кнопок', [])
      ],
      outputs: ['keyboard'],
      usageCount: 892,
      tags: ['keyboard', 'inline', 'buttons', 'interface']
    });

    // REGULAR_KEYBOARD - Обычные кнопки
    this.createNode('REGULAR_KEYBOARD', {
      name: 'Обычные кнопки',
      description: 'Создание обычной клавиатуры с кнопками',
      icon: '📋',
      version: '1.0',
      code: this.createCodeTemplate(`
        // Создание обычной клавиатуры
        const keyboard = {
          keyboard: params.buttons.map(row => 
            row.map(btn => ({
              text: typeof btn === 'string' ? btn : btn.text
            }))
          ),
          resize_keyboard: params.resize || true,
          one_time_keyboard: params.oneTime || false
        };
        
        logger.info('Regular keyboard created', { 
          rows: params.buttons.length,
          totalButtons: params.buttons.flat().length,
          oneTime: params.oneTime
        });
        
        return { 
          success: true, 
          keyboard: keyboard,
          buttonCount: params.buttons.flat().length
        };
      `),
      parameters: [
        this.createParameter('buttons', 'array', true, 'Массив рядов кнопок', []),
        this.createParameter('resize', 'boolean', false, 'Изменять размер клавиатуры', true),
        this.createParameter('oneTime', 'boolean', false, 'Скрывать после использования', false)
      ],
      outputs: ['keyboard'],
      usageCount: 567,
      tags: ['keyboard', 'regular', 'buttons', 'interface']
    });

    // EDIT_MESSAGE - Редактировать сообщение
    this.createNode('EDIT_MESSAGE', {
      name: 'Редактировать сообщение',
      description: 'Изменение существующего сообщения',
      icon: '✏️',
      version: '1.0',
      code: this.createCodeTemplate(`
        // Редактирование сообщения
        const options = {
          parse_mode: params.parseMode || 'HTML'
        };
        
        if (params.keyboard) {
          options.reply_markup = params.keyboard;
        }
        
        const editedMessage = await bot.editMessageText(
          params.newText,
          {
            chat_id: context.chatId,
            message_id: params.messageId,
            ...options
          }
        );
        
        logger.info('Message edited', { 
          messageId: params.messageId,
          newTextLength: params.newText.length
        });
        
        return { 
          success: true, 
          messageId: params.messageId,
          newText: params.newText
        };
      `),
      parameters: [
        this.createParameter('messageId', 'number', true, 'ID сообщения для редактирования', 0),
        this.createParameter('newText', 'string', true, 'Новый текст сообщения', ''),
        this.createParameter('parseMode', 'enum', false, 'Режим форматирования', 'HTML'),
        this.createParameter('keyboard', 'object', false, 'Новая клавиатура (опционально)', null)
      ],
      outputs: ['success', 'error'],
      usageCount: 345,
      tags: ['edit', 'modify', 'update', 'message']
    });
  }
}

module.exports = MessageNodes;