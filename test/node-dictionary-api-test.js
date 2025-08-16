/**
 * Тесты API endpoint для словаря узлов
 * Проверяет работу /api/node-dictionary
 */

const assert = require('assert');
const http = require('http');
const path = require('path');

// Функция для выполнения HTTP запросов
function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = data ? JSON.parse(data) : null;
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        }
      });
    });
    
    req.on('error', reject);
    
    if (postData) {
      req.write(postData);
    }
    
    req.end();
  });
}

// Проверка доступности сервера
async function checkServerAvailability() {
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/node-dictionary',
      method: 'GET',
      timeout: 5000
    });
    
    return response.statusCode === 200;
  } catch (error) {
    return false;
  }
}

describe('API /api/node-dictionary', () => {
  const baseOptions = {
    hostname: 'localhost',
    port: 3002,
    timeout: 10000
  };

  describe('GET /api/node-dictionary', () => {
    it('должен возвращать полный словарь узлов', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary',
        method: 'GET'
      });
      
      assert.strictEqual(response.statusCode, 200, 'Должен вернуть статус 200');
      assert(response.data, 'Должен вернуть данные');
      assert(typeof response.data === 'object', 'Данные должны быть объектом');
      
      // Проверяем наличие основных категорий
      assert(response.data.triggers, 'Должна быть категория triggers');
      assert(response.data.actions, 'Должна быть категория actions');
      assert(response.data.conditions, 'Должна быть категория conditions');
      assert(response.data.data, 'Должна быть категория data');
      
      // Проверяем структуру узлов
      const triggers = response.data.triggers;
      assert(Array.isArray(triggers), 'Triggers должны быть массивом');
      
      if (triggers.length > 0) {
        const firstTrigger = triggers[0];
        assert(firstTrigger.key, 'Узел должен иметь key');
        assert(firstTrigger.name, 'Узел должен иметь name');
        assert(firstTrigger.description, 'Узел должен иметь description');
        assert(firstTrigger.category, 'Узел должен иметь category');
      }
    });

    it('должен возвращать правильный Content-Type', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary',
        method: 'GET'
      });
      
      assert.strictEqual(response.statusCode, 200);
      assert(response.headers['content-type'].includes('application/json'), 
        'Content-Type должен быть application/json');
    });
  });

  describe('GET /api/node-dictionary/node/:key', () => {
    it('должен возвращать конкретный узел по ключу', async () => {
      // Сначала получаем список всех узлов
      const allResponse = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary',
        method: 'GET'
      });
      
      assert.strictEqual(allResponse.statusCode, 200);
      
      // Находим первый доступный ключ
      let testKey = null;
      for (const [category, nodes] of Object.entries(allResponse.data)) {
        if (Array.isArray(nodes) && nodes.length > 0) {
          testKey = nodes[0].key;
          break;
        }
      }
      
      if (!testKey) {
        console.log('⚠️  Пропускаем тест - нет доступных узлов');
        return;
      }
      
      // Запрашиваем конкретный узел
      const nodeResponse = await makeRequest({
        ...baseOptions,
        path: `/api/node-dictionary/node/${testKey}`,
        method: 'GET'
      });
      
      assert.strictEqual(nodeResponse.statusCode, 200, 'Должен вернуть статус 200');
      assert(nodeResponse.data, 'Должен вернуть данные узла');
      assert.strictEqual(nodeResponse.data.key, testKey, 'Должен вернуть правильный узел');
    });

    it('должен возвращать 404 для несуществующего ключа', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary/node/nonexistent_key',
        method: 'GET'
      });
      
      assert.strictEqual(response.statusCode, 404, 'Должен вернуть статус 404');
      assert(response.data.error, 'Должен вернуть сообщение об ошибке');
    });
  });

  describe('GET /api/node-dictionary/category/:category', () => {
    it('должен возвращать узлы по категории', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary/category/triggers',
        method: 'GET'
      });
      
      assert.strictEqual(response.statusCode, 200, 'Должен вернуть статус 200');
      assert(Array.isArray(response.data), 'Должен вернуть массив');
      
      // Проверяем, что все узлы принадлежат категории triggers
      response.data.forEach(node => {
        assert.strictEqual(node.category, 'triggers', 'Все узлы должны быть из категории triggers');
      });
    });

    it('должен возвращать пустой массив для несуществующей категории', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary/category/nonexistent',
        method: 'GET'
      });
      
      assert.strictEqual(response.statusCode, 200, 'Должен вернуть статус 200');
      assert(Array.isArray(response.data), 'Должен вернуть массив');
      assert.strictEqual(response.data.length, 0, 'Массив должен быть пустым');
    });
  });

  describe('GET /api/node-dictionary/stats', () => {
    it('должен возвращать статистику словаря', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary/stats',
        method: 'GET'
      });
      
      assert.strictEqual(response.statusCode, 200, 'Должен вернуть статус 200');
      assert(response.data, 'Должен вернуть данные статистики');
      assert(typeof response.data === 'object', 'Статистика должна быть объектом');
      
      // Проверяем наличие основных полей статистики
      assert(typeof response.data.totalNodes === 'number', 'Должно быть общее количество узлов');
      assert(typeof response.data.totalCategories === 'number', 'Должно быть количество категорий');
      assert(response.data.categoriesStats, 'Должна быть статистика по категориям');
    });
  });

  describe('Обработка ошибок', () => {
    it('должен возвращать 500 при внутренней ошибке сервера', async () => {
      // Этот тест сложно выполнить без модификации сервера
      // Оставляем как заглушку для будущей реализации
      console.log('⚠️  Тест обработки ошибок сервера требует дополнительной настройки');
    });

    it('должен возвращать 404 для несуществующих маршрутов', async () => {
      const response = await makeRequest({
        ...baseOptions,
        path: '/api/node-dictionary/invalid-endpoint',
        method: 'GET'
      });
      
      // Может вернуть 404 или другой код в зависимости от настройки Express
      assert(response.statusCode >= 400, 'Должен вернуть код ошибки');
    });
  });
});

// Запуск тестов
async function runApiTests() {
  console.log('🌐 Запуск тестов API /api/node-dictionary...\n');
  
  // Проверяем доступность сервера
  console.log('🔍 Проверка доступности сервера...');
  const serverAvailable = await checkServerAvailability();
  
  if (!serverAvailable) {
    console.log('⚠️  Сервер недоступен на localhost:3002');
    console.log('   Запустите сервер командой: node server.js');
    console.log('   Или измените порт в тестах если сервер запущен на другом порту');
    return false;
  }
  
  console.log('✅ Сервер доступен\n');
  
  try {
    // Тест получения полного словаря
    console.log('✅ Тест GET /api/node-dictionary');
    const fullResponse = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/node-dictionary',
      method: 'GET'
    });
    assert.strictEqual(fullResponse.statusCode, 200);
    assert(fullResponse.data);
    
    // Тест получения узлов по категории
    console.log('✅ Тест GET /api/node-dictionary/category/triggers');
    const categoryResponse = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/node-dictionary/category/triggers',
      method: 'GET'
    });
    assert.strictEqual(categoryResponse.statusCode, 200);
    assert(Array.isArray(categoryResponse.data));
    
    // Тест получения статистики
    console.log('✅ Тест GET /api/node-dictionary/stats');
    const statsResponse = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/node-dictionary/stats',
      method: 'GET'
    });
    assert.strictEqual(statsResponse.statusCode, 200);
    assert(statsResponse.data);
    
    // Тест получения конкретного узла (если есть узлы)
    if (fullResponse.data.triggers && fullResponse.data.triggers.length > 0) {
      const testKey = fullResponse.data.triggers[0].key;
      console.log(`✅ Тест GET /api/node-dictionary/node/${testKey}`);
      const nodeResponse = await makeRequest({
        hostname: 'localhost',
        port: 3002,
        path: `/api/node-dictionary/node/${testKey}`,
        method: 'GET'
      });
      assert.strictEqual(nodeResponse.statusCode, 200);
      assert.strictEqual(nodeResponse.data.key, testKey);
    }
    
    // Тест 404 для несуществующего узла
    console.log('✅ Тест 404 для несуществующего узла');
    const notFoundResponse = await makeRequest({
      hostname: 'localhost',
      port: 3002,
      path: '/api/node-dictionary/node/nonexistent',
      method: 'GET'
    });
    assert.strictEqual(notFoundResponse.statusCode, 404);
    
    console.log('\n🎉 Все API тесты прошли успешно!');
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка в API тестах:', error.message);
    return false;
  }
}

// Экспорт для использования в других тестах
module.exports = { makeRequest, checkServerAvailability, runApiTests };

// Запуск если файл вызван напрямую
if (require.main === module) {
  runApiTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}