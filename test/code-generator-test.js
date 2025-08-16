// Тест генератора кода
const CodeGenerator = require('../utils/CodeGenerator');
const fs = require('fs').promises;
const path = require('path');

console.log('🧪 Тестирование генератора кода...\n');

async function runTest() {
  try {
    // Создаем экземпляр генератора
    const generator = new CodeGenerator();
    
    // Создаем тестовую схему бота
    const testBotSchema = {
      id: 'test-bot',
      name: 'Тестовый бот',
      version: '2.0',
      schemaVersion: '2.0',
      flow: [
        {
          id: 'node_1',
          key: 'START',
          position: { x: 100, y: 100 },
          parameters: {}
        },
        {
          id: 'node_2',
          key: 'SEND_MESSAGE',
          position: { x: 300, y: 100 },
          parameters: {
            text: 'Привет! Это сгенерированный бот.',
            parseMode: 'HTML'
          }
        },
        {
          id: 'node_3',
          key: 'TEXT_CONDITION',
          position: { x: 500, y: 100 },
          parameters: {
            searchText: 'помощь',
            condition: 'contains',
            caseSensitive: false
          }
        },
        {
          id: 'node_4',
          key: 'HTTP_REQUEST',
          position: { x: 700, y: 100 },
          parameters: {
            url: 'https://api.example.com/data',
            method: 'GET'
          }
        }
      ]
    };
    
    console.log('📋 Тестовая схема бота:');
    console.log(`  Название: ${testBotSchema.name}`);
    console.log(`  Узлов: ${testBotSchema.flow.length}`);
    console.log(`  Ключи узлов: ${testBotSchema.flow.map(n => n.key).join(', ')}`);
    
    console.log('\n🔧 Генерация кода...');
    
    // Генерируем код
    const generatedCode = generator.generateBotCode(testBotSchema);
    
    // Получаем статистику
    const stats = generator.getGenerationStats();
    console.log('\n📊 Статистика генерации:');
    console.log(`  Строк кода: ${stats.totalLines}`);
    console.log(`  Функций: ${stats.functions}`);
    console.log(`  Узлов: ${stats.nodes}`);
    console.log(`  Размер: ${(stats.size / 1024).toFixed(1)} KB`);
    
    // Сохраняем сгенерированный код для проверки
    const outputPath = path.join(__dirname, 'generated-bot-test.js');
    await generator.generateAndSave(testBotSchema, outputPath);
    
    console.log('\n✅ Проверка структуры сгенерированного кода:');
    
    // Проверяем наличие ключевых элементов
    const checks = [
      { name: 'Заголовок с комментариями', pattern: /Автоматически сгенерированный код бота/ },
      { name: 'Основная функция executeBot', pattern: /async function executeBot/ },
      { name: 'Функция узла START', pattern: /async function executeNode_START/ },
      { name: 'Функция узла SEND_MESSAGE', pattern: /async function executeNode_SEND_MESSAGE/ },
      { name: 'Функция узла TEXT_CONDITION', pattern: /async function executeNode_TEXT_CONDITION/ },
      { name: 'Функция узла HTTP_REQUEST', pattern: /async function executeNode_HTTP_REQUEST/ },
      { name: 'Вспомогательные функции', pattern: /function determineNextNode/ },
      { name: 'Функции работы с данными', pattern: /async function saveUserData/ },
      { name: 'Экспорт модуля', pattern: /module\.exports/ }
    ];
    
    checks.forEach(check => {
      if (check.pattern.test(generatedCode)) {
        console.log(`  ✓ ${check.name} - найден`);
      } else {
        console.log(`  ✗ ${check.name} - НЕ найден`);
      }
    });
    
    console.log('\n🔍 Проверка валидации схемы:');
    
    // Тестируем валидацию с неправильной схемой
    const invalidSchema = {
      name: 'Неправильный бот',
      flow: [
        { key: 'NONEXISTENT_NODE', parameters: {} }
      ]
    };
    
    try {
      generator.generateBotCode(invalidSchema);
      console.log('  ✗ Валидация не сработала для неправильной схемы');
    } catch (error) {
      console.log('  ✓ Валидация корректно отклонила неправильную схему');
      console.log(`    Ошибка: ${error.message}`);
    }
    
    console.log('\n🧪 Проверка синтаксиса сгенерированного кода:');
    
    // Проверяем синтаксис JavaScript
    try {
      // Создаем временный файл и пытаемся его загрузить
      const tempPath = path.join(__dirname, 'temp-syntax-check.js');
      await fs.writeFile(tempPath, generatedCode);
      
      // Пытаемся загрузить модуль (это проверит синтаксис)
      delete require.cache[require.resolve('./temp-syntax-check.js')];
      const loadedModule = require('./temp-syntax-check.js');
      
      console.log('  ✓ Синтаксис JavaScript корректен');
      console.log('  ✓ Модуль успешно загружается');
      console.log(`  ✓ Экспортированные функции: ${Object.keys(loadedModule).join(', ')}`);
      
      // Удаляем временный файл
      await fs.unlink(tempPath);
      
    } catch (error) {
      console.log('  ✗ Ошибка синтаксиса JavaScript:');
      console.log(`    ${error.message}`);
    }
    
    console.log('\n🎉 Тест генератора кода завершен!');
    
    // Показываем первые 20 строк сгенерированного кода
    console.log('\n📄 Первые строки сгенерированного кода:');
    const lines = generatedCode.split('\n').slice(0, 20);
    lines.forEach((line, index) => {
      console.log(`${(index + 1).toString().padStart(2, ' ')}: ${line}`);
    });
    console.log('    ...');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования генератора:', error.message);
    console.error(error.stack);
  }
}

runTest();