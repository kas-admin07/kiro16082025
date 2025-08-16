/**
 * Категория узлов: ДАННЫЕ И ИНТЕГРАЦИИ
 * Узлы для работы с данными и внешними сервисами
 */

const BaseNodeCategory = require('./BaseNodeCategory');

class DataNodes extends BaseNodeCategory {
  constructor() {
    super('data');
    this.initializeNodes();
  }

  initializeNodes() {
    // SAVE_DATA - Сохранить данные
    this.createNode('SAVE_DATA', {
      name: 'Сохранить данные',
      description: 'Сохранение данных в переменную или базу',
      icon: '📝',
      version: '1.2',
      code: this.createCodeTemplate(`
        // Сохранение данных
        const dataToSave = params.source === 'message_text' ? 
          message.text : 
          params.value;
        
        // Сохраняем в зависимости от типа хранилища
        switch (params.storageType) {
          case 'session':
            if (!context.session) context.session = {};
            context.session[params.key] = dataToSave;
            break;
            
          case 'user':
            await this.saveUserData(message.from.id, params.key, dataToSave);
            break;
            
          case 'chat':
            await this.saveChatData(message.chat.id, params.key, dataToSave);
            break;
            
          case 'global':
            await this.saveGlobalData(params.key, dataToSave);
            break;
            
          default:
            // По умолчанию сохраняем в сессию
            if (!context.session) context.session = {};
            context.session[params.key] = dataToSave;
        }
        
        logger.info('Data saved', { 
          key: params.key,
          storageType: params.storageType,
          dataType: typeof dataToSave
        });
        
        return { 
          success: true, 
          key: params.key,
          value: dataToSave,
          storageType: params.storageType
        };
      `),
      parameters: [
        this.createParameter('key', 'string', true, 'Ключ для сохранения данных', ''),
        this.createParameter('source', 'enum', true, 'Источник данных', 'message_text'),
        this.createParameter('value', 'string', false, 'Значение (если source = custom)', ''),
        this.createParameter('storageType', 'enum', false, 'Тип хранилища', 'session')
      ],
      outputs: ['success', 'error'],
      usageCount: 1234,
      tags: ['save', 'data', 'storage', 'variable']
    });

    // LOAD_DATA - Загрузить данные
    this.createNode('LOAD_DATA', {
      name: 'Загрузить данные',
      description: 'Получение сохраненных данных',
      icon: '📖',
      version: '1.1',
      code: this.createCodeTemplate(`
        // Загрузка данных
        let loadedData = null;
        
        // Загружаем в зависимости от типа хранилища
        switch (params.storageType) {
          case 'session':
            loadedData = context.session ? context.session[params.key] : null;
            break;
            
          case 'user':
            loadedData = await this.loadUserData(message.from.id, params.key);
            break;
            
          case 'chat':
            loadedData = await this.loadChatData(message.chat.id, params.key);
            break;
            
          case 'global':
            loadedData = await this.loadGlobalData(params.key);
            break;
            
          default:
            loadedData = context.session ? context.session[params.key] : null;
        }
        
        // Используем значение по умолчанию если данных нет
        if (loadedData === null || loadedData === undefined) {
          loadedData = params.defaultValue;
        }
        
        // Сохраняем в контекст для использования другими узлами
        context[params.contextKey || params.key] = loadedData;
        
        logger.info('Data loaded', { 
          key: params.key,
          storageType: params.storageType,
          hasData: loadedData !== null,
          dataType: typeof loadedData
        });
        
        return { 
          success: true, 
          key: params.key,
          value: loadedData,
          hasData: loadedData !== null
        };
      `),
      parameters: [
        this.createParameter('key', 'string', true, 'Ключ для загрузки данных', ''),
        this.createParameter('storageType', 'enum', false, 'Тип хранилища', 'session'),
        this.createParameter('defaultValue', 'string', false, 'Значение по умолчанию', ''),
        this.createParameter('contextKey', 'string', false, 'Ключ в контексте (если отличается)', '')
      ],
      outputs: ['success', 'not_found'],
      usageCount: 987,
      tags: ['load', 'data', 'storage', 'variable', 'retrieve']
    });

    // HTTP_REQUEST - HTTP запрос
    this.createNode('HTTP_REQUEST', {
      name: 'HTTP запрос',
      description: 'Выполнение HTTP запроса к внешнему API',
      icon: '🌐',
      version: '1.3',
      code: this.createCodeTemplate(`
        // HTTP запрос
        const axios = require('axios');
        
        try {
          const config = {
            method: params.method.toLowerCase(),
            url: params.url,
            timeout: params.timeout || 10000,
            headers: {
              'User-Agent': 'Bot-Constructor/1.0',
              ...params.headers
            }
          };
          
          // Добавляем данные для POST/PUT запросов
          if (['post', 'put', 'patch'].includes(config.method) && params.data) {
            config.data = typeof params.data === 'string' ? 
              JSON.parse(params.data) : 
              params.data;
            
            if (!config.headers['Content-Type']) {
              config.headers['Content-Type'] = 'application/json';
            }
          }
          
          // Добавляем query параметры
          if (params.queryParams) {
            config.params = typeof params.queryParams === 'string' ? 
              JSON.parse(params.queryParams) : 
              params.queryParams;
          }
          
          const response = await axios(config);
          
          logger.info('HTTP request completed', { 
            url: params.url,
            method: params.method,
            status: response.status,
            responseSize: JSON.stringify(response.data).length
          });
          
          // Сохраняем ответ в контекст
          context.httpResponse = response.data;
          context.httpStatus = response.status;
          
          return { 
            success: true, 
            data: response.data,
            status: response.status,
            headers: response.headers
          };
          
        } catch (error) {
          logger.error('HTTP request failed', { 
            url: params.url,
            method: params.method,
            error: error.message
          });
          
          return { 
            success: false, 
            error: error.message,
            status: error.response ? error.response.status : 0
          };
        }
      `),
      parameters: [
        this.createParameter('url', 'string', true, 'URL для запроса', ''),
        this.createParameter('method', 'enum', false, 'HTTP метод', 'GET'),
        this.createParameter('data', 'object', false, 'Данные для отправки (POST/PUT)', null),
        this.createParameter('headers', 'object', false, 'Дополнительные заголовки', {}),
        this.createParameter('queryParams', 'object', false, 'Query параметры', {}),
        this.createParameter('timeout', 'number', false, 'Таймаут в миллисекундах', 10000)
      ],
      outputs: ['success', 'error'],
      usageCount: 567,
      tags: ['http', 'api', 'request', 'external', 'integration']
    });

    // DATABASE_QUERY - База данных
    this.createNode('DATABASE_QUERY', {
      name: 'База данных',
      description: 'Работа с внешней базой данных',
      icon: '🗄️',
      version: '1.0',
      code: this.createCodeTemplate(`
        // Запрос к базе данных
        const { Pool } = require('pg'); // Пример для PostgreSQL
        
        try {
          // Создаем подключение (в реальности должно быть переиспользуемое)
          const pool = new Pool({
            connectionString: params.connectionString,
            ssl: params.ssl ? { rejectUnauthorized: false } : false
          });
          
          // Выполняем запрос
          const result = await pool.query(params.query, params.parameters || []);
          
          // Закрываем подключение
          await pool.end();
          
          logger.info('Database query executed', { 
            query: params.query.substring(0, 100),
            rowCount: result.rowCount,
            fieldCount: result.fields ? result.fields.length : 0
          });
          
          // Сохраняем результат в контекст
          context.dbResult = result.rows;
          context.dbRowCount = result.rowCount;
          
          return { 
            success: true, 
            rows: result.rows,
            rowCount: result.rowCount,
            fields: result.fields
          };
          
        } catch (error) {
          logger.error('Database query failed', { 
            query: params.query.substring(0, 100),
            error: error.message
          });
          
          return { 
            success: false, 
            error: error.message,
            code: error.code
          };
        }
      `),
      parameters: [
        this.createParameter('connectionString', 'string', true, 'Строка подключения к БД', ''),
        this.createParameter('query', 'string', true, 'SQL запрос', ''),
        this.createParameter('parameters', 'array', false, 'Параметры запроса', []),
        this.createParameter('ssl', 'boolean', false, 'Использовать SSL', false)
      ],
      outputs: ['success', 'error'],
      usageCount: 234,
      tags: ['database', 'sql', 'query', 'external', 'storage']
    });
  }
}

module.exports = DataNodes;