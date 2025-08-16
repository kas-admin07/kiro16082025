/**
 * Категория узлов: ЛОГИКА И УСЛОВИЯ
 * Узлы для проверки условий и ветвления логики
 */

const BaseNodeCategory = require('./BaseNodeCategory');

class ConditionNodes extends BaseNodeCategory {
  constructor() {
    super('conditions');
    this.initializeNodes();
  }

  initializeNodes() {
    // TEXT_CONDITION - Проверка текста
    this.createNode('TEXT_CONDITION', {
      name: 'Проверка текста',
      description: 'Проверка содержания текста в сообщении',
      icon: '🔍',
      version: '1.2',
      code: this.createCodeTemplate(`
        // Проверка текста сообщения
        if (!message.text) {
          return { success: false, result: false, reason: 'No text in message' };
        }
        
        const text = params.caseSensitive ? message.text : message.text.toLowerCase();
        const searchText = params.caseSensitive ? params.searchText : params.searchText.toLowerCase();
        
        let result = false;
        
        switch (params.condition) {
          case 'contains':
            result = text.includes(searchText);
            break;
          case 'equals':
            result = text === searchText;
            break;
          case 'starts_with':
            result = text.startsWith(searchText);
            break;
          case 'ends_with':
            result = text.endsWith(searchText);
            break;
          case 'regex':
            try {
              const regex = new RegExp(params.searchText, params.caseSensitive ? '' : 'i');
              result = regex.test(message.text);
            } catch (error) {
              return { success: false, result: false, reason: 'Invalid regex' };
            }
            break;
          default:
            result = text.includes(searchText);
        }
        
        logger.info('Text condition checked', { 
          condition: params.condition,
          searchText: params.searchText,
          result: result
        });
        
        return { 
          success: true, 
          result: result,
          matchedText: result ? message.text : null
        };
      `),
      parameters: [
        this.createParameter('searchText', 'string', true, 'Текст для поиска', ''),
        this.createParameter('condition', 'enum', false, 'Тип проверки', 'contains'),
        this.createParameter('caseSensitive', 'boolean', false, 'Учитывать регистр', false)
      ],
      outputs: ['true', 'false'],
      usageCount: 1567,
      tags: ['condition', 'text', 'contains', 'search']
    });

    // USER_CONDITION - Проверка пользователя
    this.createNode('USER_CONDITION', {
      name: 'Проверка пользователя',
      description: 'Проверка роли или прав пользователя',
      icon: '👤',
      version: '1.1',
      code: this.createCodeTemplate(`
        // Проверка пользователя
        const user = message.from;
        let result = false;
        
        switch (params.checkType) {
          case 'is_admin':
            try {
              if (message.chat.type === 'private') {
                result = true;
              } else {
                const chatMember = await bot.getChatMember(message.chat.id, user.id);
                result = ['creator', 'administrator'].includes(chatMember.status);
              }
            } catch (error) {
              result = false;
            }
            break;
            
          case 'user_id':
            result = user.id.toString() === params.value.toString();
            break;
            
          case 'username':
            result = user.username === params.value;
            break;
            
          case 'is_bot':
            result = user.is_bot === true;
            break;
            
          case 'in_whitelist':
            const whitelist = params.whitelist || [];
            result = whitelist.includes(user.id.toString()) || 
                    whitelist.includes(user.username);
            break;
            
          default:
            result = false;
        }
        
        logger.info('User condition checked', { 
          userId: user.id,
          checkType: params.checkType,
          result: result
        });
        
        return { 
          success: true, 
          result: result,
          user: {
            id: user.id,
            username: user.username,
            first_name: user.first_name
          }
        };
      `),
      parameters: [
        this.createParameter('checkType', 'enum', true, 'Тип проверки пользователя', 'is_admin'),
        this.createParameter('value', 'string', false, 'Значение для сравнения', ''),
        this.createParameter('whitelist', 'array', false, 'Белый список пользователей', [])
      ],
      outputs: ['true', 'false'],
      usageCount: 892,
      tags: ['condition', 'user', 'role', 'permission', 'admin']
    });

    // SWITCH_CONDITION - Множественный выбор
    this.createNode('SWITCH_CONDITION', {
      name: 'Множественный выбор',
      description: 'Ветвление логики по нескольким условиям',
      icon: '🔀',
      version: '1.0',
      code: this.createCodeTemplate(`
        // Множественное ветвление
        const inputValue = params.inputSource === 'message_text' ? 
          message.text : 
          context[params.inputSource];
        
        let matchedCase = null;
        let matchedIndex = -1;
        
        // Проверяем каждое условие
        for (let i = 0; i < params.cases.length; i++) {
          const caseItem = params.cases[i];
          let matches = false;
          
          switch (caseItem.type) {
            case 'equals':
              matches = inputValue === caseItem.value;
              break;
            case 'contains':
              matches = inputValue && inputValue.includes(caseItem.value);
              break;
            case 'regex':
              try {
                const regex = new RegExp(caseItem.value, 'i');
                matches = regex.test(inputValue);
              } catch (error) {
                matches = false;
              }
              break;
            case 'range':
              const num = parseFloat(inputValue);
              matches = !isNaN(num) && 
                       num >= caseItem.min && 
                       num <= caseItem.max;
              break;
          }
          
          if (matches) {
            matchedCase = caseItem;
            matchedIndex = i;
            break;
          }
        }
        
        // Если ничего не совпало, используем default
        if (!matchedCase && params.defaultCase) {
          matchedCase = params.defaultCase;
          matchedIndex = -1;
        }
        
        logger.info('Switch condition evaluated', { 
          inputValue: inputValue,
          matchedIndex: matchedIndex,
          hasMatch: !!matchedCase
        });
        
        return { 
          success: true, 
          matchedCase: matchedCase,
          matchedIndex: matchedIndex,
          inputValue: inputValue
        };
      `),
      parameters: [
        this.createParameter('inputSource', 'string', true, 'Источник данных для проверки', 'message_text'),
        this.createParameter('cases', 'array', true, 'Массив условий для проверки', []),
        this.createParameter('defaultCase', 'object', false, 'Случай по умолчанию', null)
      ],
      outputs: ['case_0', 'case_1', 'case_2', 'case_3', 'default'],
      usageCount: 678,
      tags: ['switch', 'branch', 'multiple', 'route', 'condition']
    });
  }
}

module.exports = ConditionNodes;