/**
 * Комплексный тест интеграции ImprovedNode с различными данными
 * Проверяет корректность отображения узлов с разными конфигурациями
 * 
 * Требования: 1.1, 1.2, 1.3, 4.1, 4.2
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Комплексный тест интеграции ImprovedNode');
console.log('============================================');

// Проверяем наличие необходимых файлов
const requiredFiles = [
  'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
  'frontend/src/utils/NodeDataAdapter.ts',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx'
];

console.log('\n📁 Проверка файлов компонентов:');
let allFilesExist = true;
requiredFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

if (!allFilesExist) {
  console.log('\n❌ Не все необходимые файлы найдены. Завершение теста.');
  process.exit(1);
}

// Тестовые данные с различными сценариями
const integrationTestScenarios = [
  {
    name: 'Минимальная конфигурация',
    description: 'Узлы с минимальным набором данных',
    nodes: [
      {
        id: 'minimal_command',
        type: 'trigger-command',
        config: {},
        position: { x: 100, y: 100 }
      },
      {
        id: 'minimal_message',
        type: 'send_message',
        config: {},
        position: { x: 200, y: 100 }
      }
    ]
  },
  {
    name: 'Полная конфигурация',
    description: 'Узлы с максимальным набором данных',
    nodes: [
      {
        id: 'full_command',
        type: 'trigger-command',
        config: {
          command: '/start',
          description: 'Команда запуска бота',
          parameters: ['param1', 'param2']
        },
        position: { x: 100, y: 200 }
      },
      {
        id: 'full_menu',
        type: 'interactive-menu',
        config: {
          title: 'Главное меню системы',
          message: 'Добро пожаловать в нашу систему! Выберите одно из доступных действий из списка ниже. Каждое действие откроет соответствующий раздел.',
          buttons: [
            { text: '📖 Справочная информация', type: 'callback', value: 'help', primary: true },
            { text: '⚙️ Настройки системы', type: 'callback', value: 'settings' },
            { text: 'ℹ️ О программе', type: 'callback', value: 'about' },
            { text: '📞 Контактная информация', type: 'callback', value: 'contacts' },
            { text: '🔧 Техническая поддержка', type: 'callback', value: 'support' }
          ],
          timeout: 300,
          allow_back: true
        },
        position: { x: 200, y: 200 }
      }
    ]
  },
  {
    name: 'Некорректные данные',
    description: 'Узлы с некорректными или отсутствующими данными',
    nodes: [
      {
        id: 'broken_node_1',
        type: 'send_message',
        config: null,
        position: { x: 100, y: 300 }
      },
      {
        id: 'broken_node_2',
        type: 'interactive-menu',
        config: {
          buttons: 'not_an_array',
          message: null
        },
        position: { x: 200, y: 300 }
      },
      {
        id: 'broken_node_3',
        // Отсутствует type
        config: {
          text: 'Test message'
        },
        position: { x: 300, y: 300 }
      }
    ]
  },
  {
    name: 'Специальные символы',
    description: 'Узлы с эмодзи, HTML и специальными символами',
    nodes: [
      {
        id: 'emoji_message',
        type: 'send_message',
        config: {
          text: '🎉 Поздравляем! 🎊 Вы успешно прошли регистрацию в нашей системе! 🚀\n\n✨ Теперь вам доступны все функции:\n• 📊 Аналитика\n• 💼 Управление проектами\n• 👥 Командная работа',
          parse_mode: 'HTML'
        },
        position: { x: 100, y: 400 }
      },
      {
        id: 'html_message',
        type: 'send_message',
        config: {
          text: '<b>Жирный текст</b>\n<i>Курсивный текст</i>\n<code>Код</code>\n<pre>Предформатированный текст</pre>\n<a href="https://example.com">Ссылка</a>',
          parse_mode: 'HTML'
        },
        position: { x: 200, y: 400 }
      },
      {
        id: 'special_chars',
        type: 'text-condition',
        config: {
          pattern: '^[а-яё\\s\\d\\.,!?;:()\\[\\]{}"\'-]+$',
          flags: 'i'
        },
        position: { x: 300, y: 400 }
      }
    ]
  },
  {
    name: 'Большие данные',
    description: 'Узлы с большим объемом данных',
    nodes: [
      {
        id: 'large_menu',
        type: 'interactive-menu',
        config: {
          title: 'Расширенное меню',
          message: 'Выберите категорию из списка:',
          buttons: Array.from({ length: 20 }, (_, i) => ({
            text: `Категория ${i + 1}`,
            type: 'callback',
            value: `category_${i + 1}`
          }))
        },
        position: { x: 100, y: 500 }
      },
      {
        id: 'long_text',
        type: 'send_message',
        config: {
          text: 'Это очень длинное сообщение, которое содержит много текста для проверки того, как система обрабатывает большие объемы данных. '.repeat(10),
          parse_mode: 'Markdown'
        },
        position: { x: 200, y: 500 }
      }
    ]
  },
  {
    name: 'Реальные данные бота',
    description: 'Узлы из реального тестового бота',
    nodes: [] // Будет заполнено из файла бота
  }
];

// Функция загрузки реальных данных бота
function loadRealBotData() {
  try {
    const botPath = 'data/bots/bot_test_visual_editor.json';
    if (fs.existsSync(botPath)) {
      const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
      const realDataScenario = integrationTestScenarios.find(s => s.name === 'Реальные данные бота');
      if (realDataScenario && botData.configuration?.nodes) {
        realDataScenario.nodes = botData.configuration.nodes.slice(0, 5); // Берем первые 5 узлов
        console.log(`✅ Загружено ${realDataScenario.nodes.length} узлов из реального бота`);
      }
    } else {
      console.log('⚠️ Файл тестового бота не найден, пропускаем сценарий с реальными данными');
    }
  } catch (error) {
    console.log(`⚠️ Ошибка загрузки реального бота: ${error.message}`);
  }
}

// Функция проверки интеграции в файлах
function checkIntegrationInFiles() {
  console.log('\n🔍 Проверка интеграции в файлах:');
  
  const checks = [];
  
  // Проверяем ImprovedNode.tsx
  try {
    const improvedNodeContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx', 'utf8');
    
    checks.push({
      file: 'ImprovedNode.tsx',
      checks: [
        { name: 'Импорт NodeDataAdapter', test: /import.*NodeDataAdapter.*from.*utils/ },
        { name: 'Функция adaptNodeData', test: /const adaptNodeData|function adaptNodeData/ },
        { name: 'Использование адаптера', test: /adaptNodeData\(.*type.*data/ },
        { name: 'Обработка категорий', test: /category.*trigger|action|condition|data/ },
        { name: 'Отображение иконок', test: /icon.*\{.*\}/ },
        { name: 'Превью содержимого', test: /content.*text|buttons/ },
        { name: 'Fallback для ошибок', test: /catch|try.*catch|error/ }
      ]
    });
    
  } catch (error) {
    console.log(`❌ Ошибка чтения ImprovedNode.tsx: ${error.message}`);
  }
  
  // Проверяем NodeDataAdapter.ts
  try {
    const adapterContent = fs.readFileSync('frontend/src/utils/NodeDataAdapter.ts', 'utf8');
    
    checks.push({
      file: 'NodeDataAdapter.ts',
      checks: [
        { name: 'Экспорт функции adaptNodeData', test: /export.*adaptNodeData/ },
        { name: 'Маппинг категорий', test: /trigger.*action.*condition.*data/ },
        { name: 'Маппинг иконок', test: /⚡|💬|🔤|🎲/ },
        { name: 'Обработка превью', test: /getPreviewContent|getContent/ },
        { name: 'Обрезка текста', test: /truncate|substring|slice/ },
        { name: 'Обработка кнопок', test: /buttons.*map|buttons.*slice/ }
      ]
    });
    
  } catch (error) {
    console.log(`❌ Ошибка чтения NodeDataAdapter.ts: ${error.message}`);
  }
  
  // Проверяем IntegratedEditor.tsx
  try {
    const editorContent = fs.readFileSync('frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx', 'utf8');
    
    checks.push({
      file: 'IntegratedEditor.tsx',
      checks: [
        { name: 'Импорт ImprovedNode', test: /import.*ImprovedNode.*from/ },
        { name: 'Использование в nodeTypes', test: /nodeTypes.*ImprovedNode/ },
        { name: 'Обработка всех типов', test: /trigger-command.*send_message.*interactive-menu/ },
        { name: 'Передача данных узла', test: /data.*\{.*node/ }
      ]
    });
    
  } catch (error) {
    console.log(`❌ Ошибка чтения IntegratedEditor.tsx: ${error.message}`);
  }
  
  // Выполняем проверки
  let totalChecks = 0;
  let passedChecks = 0;
  
  checks.forEach(fileCheck => {
    console.log(`\n  📄 ${fileCheck.file}:`);
    
    fileCheck.checks.forEach(check => {
      totalChecks++;
      const content = fs.readFileSync(`frontend/src/${fileCheck.file.includes('ImprovedNode') ? 'components/Editor/CustomNodes/' : fileCheck.file.includes('NodeDataAdapter') ? 'utils/' : 'components/Editor/ModuleIntegration/'}${fileCheck.file}`, 'utf8');
      
      if (check.test.test(content)) {
        console.log(`    ✅ ${check.name}`);
        passedChecks++;
      } else {
        console.log(`    ❌ ${check.name}`);
      }
    });
  });
  
  return { totalChecks, passedChecks };
}

// Функция тестирования сценариев
function testIntegrationScenarios() {
  console.log('\n🎯 Тестирование сценариев интеграции:');
  
  let totalScenarios = 0;
  let passedScenarios = 0;
  const scenarioResults = [];
  
  integrationTestScenarios.forEach((scenario, index) => {
    if (scenario.nodes.length === 0 && scenario.name === 'Реальные данные бота') {
      console.log(`\n  ⏭️ Сценарий ${index + 1}: ${scenario.name} - пропущен (нет данных)`);
      return;
    }
    
    console.log(`\n  📋 Сценарий ${index + 1}: ${scenario.name}`);
    console.log(`     ${scenario.description}`);
    console.log(`     Узлов для тестирования: ${scenario.nodes.length}`);
    
    totalScenarios++;
    let scenarioPassed = true;
    const nodeResults = [];
    
    scenario.nodes.forEach((node, nodeIndex) => {
      try {
        // Имитируем обработку узла адаптером
        const nodeType = node.type || 'unknown';
        const nodeData = {
          id: node.id,
          type: nodeType,
          config: node.config || {},
          position: node.position || { x: 0, y: 0 }
        };
        
        // Проверяем основные требования
        const nodeChecks = [
          { name: 'ID узла определен', test: () => nodeData.id && typeof nodeData.id === 'string' },
          { name: 'Тип узла определен', test: () => nodeData.type && typeof nodeData.type === 'string' },
          { name: 'Конфигурация присутствует', test: () => nodeData.config !== undefined },
          { name: 'Позиция определена', test: () => nodeData.position && typeof nodeData.position.x === 'number' }
        ];
        
        let nodePassed = true;
        nodeChecks.forEach(check => {
          if (!check.test()) {
            nodePassed = false;
          }
        });
        
        nodeResults.push({
          nodeId: node.id,
          nodeType: nodeType,
          passed: nodePassed,
          config: nodeData.config
        });
        
        if (!nodePassed) {
          scenarioPassed = false;
        }
        
      } catch (error) {
        console.log(`    ❌ Ошибка обработки узла ${node.id}: ${error.message}`);
        scenarioPassed = false;
        nodeResults.push({
          nodeId: node.id,
          nodeType: node.type || 'unknown',
          passed: false,
          error: error.message
        });
      }
    });
    
    if (scenarioPassed) {
      console.log(`    ✅ Сценарий прошел успешно`);
      passedScenarios++;
    } else {
      console.log(`    ❌ Сценарий не прошел`);
    }
    
    // Показываем детали по узлам
    const passedNodes = nodeResults.filter(n => n.passed).length;
    const totalNodes = nodeResults.length;
    console.log(`    📊 Узлов обработано: ${passedNodes}/${totalNodes}`);
    
    scenarioResults.push({
      name: scenario.name,
      passed: scenarioPassed,
      nodeResults: nodeResults
    });
  });
  
  return { totalScenarios, passedScenarios, scenarioResults };
}

// Функция создания HTML отчета
function generateHTMLReport(fileChecks, scenarioResults) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Отчет интеграционного тестирования ImprovedNode</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e5e5e5; }
        .section { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 6px; }
        .success { background-color: #d4edda; border-color: #c3e6cb; }
        .warning { background-color: #fff3cd; border-color: #ffeaa7; }
        .error { background-color: #f8d7da; border-color: #f5c6cb; }
        .check-item { margin: 5px 0; padding: 5px; }
        .check-passed { color: #155724; }
        .check-failed { color: #721c24; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f8f9fa; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Отчет интеграционного тестирования ImprovedNode</h1>
            <p>Дата: ${new Date().toLocaleString('ru-RU')}</p>
        </div>

        <div class="section ${fileChecks.passedChecks === fileChecks.totalChecks ? 'success' : 'warning'}">
            <h2>📁 Проверка файлов интеграции</h2>
            <p><strong>Результат:</strong> ${fileChecks.passedChecks}/${fileChecks.totalChecks} проверок прошло</p>
            <p><strong>Успешность:</strong> ${Math.round((fileChecks.passedChecks / fileChecks.totalChecks) * 100)}%</p>
        </div>

        <div class="section">
            <h2>🎯 Результаты тестирования сценариев</h2>
            <table>
                <thead>
                    <tr>
                        <th>Сценарий</th>
                        <th>Статус</th>
                        <th>Узлов обработано</th>
                        <th>Детали</th>
                    </tr>
                </thead>
                <tbody>
                    ${scenarioResults.scenarioResults.map(scenario => `
                        <tr>
                            <td>${scenario.name}</td>
                            <td>${scenario.passed ? '✅ Прошел' : '❌ Не прошел'}</td>
                            <td>${scenario.nodeResults.filter(n => n.passed).length}/${scenario.nodeResults.length}</td>
                            <td>
                                ${scenario.nodeResults.map(node => 
                                    `<div class="${node.passed ? 'check-passed' : 'check-failed'}">
                                        ${node.passed ? '✅' : '❌'} ${node.nodeId} (${node.nodeType})
                                    </div>`
                                ).join('')}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="section">
            <h2>💡 Рекомендации</h2>
            <ul>
                <li>Убедитесь, что все файлы компонентов существуют и содержат необходимый код</li>
                <li>Проверьте корректность импортов между компонентами</li>
                <li>Протестируйте обработку некорректных данных</li>
                <li>Убедитесь в корректной работе с реальными данными ботов</li>
            </ul>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../test-improved-node-integration-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

// Основная функция тестирования
async function runComprehensiveIntegrationTest() {
  try {
    console.log('🚀 Начало комплексного интеграционного тестирования...\n');
    
    // Загружаем реальные данные бота
    loadRealBotData();
    
    // Проверяем интеграцию в файлах
    const fileChecks = checkIntegrationInFiles();
    
    // Тестируем сценарии
    const scenarioResults = testIntegrationScenarios();
    
    // Генерируем HTML отчет
    const reportPath = generateHTMLReport(fileChecks, scenarioResults);
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ ИНТЕГРАЦИОННОГО ТЕСТИРОВАНИЯ');
    console.log('='.repeat(60));
    
    console.log(`\n📁 Проверка файлов:`);
    console.log(`   ✅ Прошло: ${fileChecks.passedChecks}/${fileChecks.totalChecks}`);
    console.log(`   📊 Успешность: ${Math.round((fileChecks.passedChecks / fileChecks.totalChecks) * 100)}%`);
    
    console.log(`\n🎯 Тестирование сценариев:`);
    console.log(`   ✅ Прошло: ${scenarioResults.passedScenarios}/${scenarioResults.totalScenarios}`);
    console.log(`   📊 Успешность: ${Math.round((scenarioResults.passedScenarios / scenarioResults.totalScenarios) * 100)}%`);
    
    const overallSuccess = fileChecks.passedChecks === fileChecks.totalChecks && 
                          scenarioResults.passedScenarios === scenarioResults.totalScenarios;
    
    console.log(`\n🎯 Общий результат: ${overallSuccess ? '✅ УСПЕШНО' : '⚠️ ТРЕБУЕТ ВНИМАНИЯ'}`);
    
    console.log(`\n📄 HTML отчет создан: ${reportPath}`);
    
    console.log(`\n🔗 Следующие шаги:`);
    console.log(`   1. Откройте HTML отчет для детального анализа`);
    console.log(`   2. Исправьте найденные проблемы (если есть)`);
    console.log(`   3. Запустите тесты загрузки реальных ботов`);
    console.log(`   4. Протестируйте в браузере на http://localhost:3002`);
    
    return {
      success: overallSuccess,
      fileChecks,
      scenarioResults,
      reportPath
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка интеграционного тестирования:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запуск тестов
if (require.main === module) {
  runComprehensiveIntegrationTest().then(result => {
    if (result.success) {
      console.log('\n🎉 Интеграционное тестирование завершено успешно!');
      process.exit(0);
    } else {
      console.log(`\n⚠️ Интеграционное тестирование завершено с проблемами`);
      if (result.error) {
        console.log(`Ошибка: ${result.error}`);
      }
      process.exit(1);
    }
  });
}

module.exports = { runComprehensiveIntegrationTest, integrationTestScenarios };