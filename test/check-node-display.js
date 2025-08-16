/**
 * Проверка отображения узлов - диагностика проблемы с техническими надписями
 */

const http = require('http');

console.log('🔍 Диагностика отображения узлов');
console.log('================================');

// Функция для HTTP запроса
function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3002,
      path: path,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (error) {
          resolve(data);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

async function checkNodeDisplay() {
  try {
    console.log('\n1. Проверяем API node-dictionary/configurations...');
    const configurationsResponse = await makeRequest('/api/node-dictionary/configurations');
    
    if (configurationsResponse.configurations) {
      console.log(`✅ Получено ${configurationsResponse.configurations.length} конфигураций узлов`);
      
      // Показываем первые 3 узла
      console.log('\n📋 Первые 3 узла:');
      configurationsResponse.configurations.slice(0, 3).forEach((config, index) => {
        console.log(`${index + 1}. Тип: "${config.type}"`);
        console.log(`   Название: "${config.name}"`);
        console.log(`   Описание: "${config.description}"`);
        console.log(`   Категория: "${config.category}"`);
        console.log(`   Иконка: "${config.icon}"`);
        console.log(`   Цвет: "${config.color}"`);
        console.log('');
      });
    } else {
      console.log('❌ Конфигурации не получены');
      console.log('Ответ:', configurationsResponse);
    }

    console.log('\n2. Проверяем тестовый бот...');
    const botResponse = await makeRequest('/api/bots/test_visual_editor');
    
    if (botResponse && botResponse.configuration && botResponse.configuration.nodes) {
      console.log(`✅ Получен тестовый бот с ${botResponse.configuration.nodes.length} узлами`);
      
      console.log('\n📋 Узлы в тестовом боте:');
      botResponse.configuration.nodes.forEach((node, index) => {
        console.log(`${index + 1}. ID: "${node.id}"`);
        console.log(`   Тип: "${node.type}"`);
        console.log(`   Конфиг:`, JSON.stringify(node.config, null, 2));
        console.log('');
      });
    } else {
      console.log('❌ Тестовый бот не получен');
      console.log('Ответ:', botResponse);
    }

    console.log('\n3. Проверяем сопоставление типов...');
    
    // Типы из тестового бота
    const botNodeTypes = ['trigger-command', 'send_message', 'condition'];
    
    // Типы из NodeDictionary
    const dictionaryTypes = configurationsResponse.configurations ? 
      configurationsResponse.configurations.map(c => c.type) : [];
    
    console.log('Типы в тестовом боте:', botNodeTypes);
    console.log('Типы в NodeDictionary:', dictionaryTypes.slice(0, 5), '...');
    
    // Проверяем сопоставление
    console.log('\n🔄 Сопоставление типов:');
    const typeMapping = {
      'trigger-command': 'COMMAND_TRIGGER',
      'send_message': 'SEND_MESSAGE',
      'condition': 'TEXT_CONDITION'
    };
    
    botNodeTypes.forEach(botType => {
      const mappedType = typeMapping[botType];
      const found = dictionaryTypes.includes(mappedType);
      console.log(`"${botType}" → "${mappedType}" ${found ? '✅' : '❌'}`);
    });

  } catch (error) {
    console.log('❌ Ошибка:', error.message);
  }
}

checkNodeDisplay().then(() => {
  console.log('\n================================');
  console.log('🏁 Диагностика завершена');
});