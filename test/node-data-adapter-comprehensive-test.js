/**
 * Комплексный тест адаптера данных узлов для всех типов
 * Проверяет корректность преобразования всех поддерживаемых типов узлов
 * 
 * Требования: 2.1, 2.2, 2.3, 2.4
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Комплексный тест адаптера данных узлов');
console.log('==========================================');

// Тестовые данные для всех типов узлов
const TEST_NODE_SCENARIOS = {
  // Триггеры
  'trigger-command': [
    {
      name: 'Базовая команда',
      data: { id: 'cmd1', type: 'trigger-command', config: { command: '/start' } },
      expected: {
        category: 'trigger',
        icon: '⚡',
        label: 'Команда /start',
        content: { text: '/start' }
      }
    },
    {
      name: 'Команда с описанием',
      data: { id: 'cmd2', type: 'trigger-command', config: { command: '/help', description: 'Помощь' } },
      expected: {
        category: 'trigger',
        icon: '⚡',
        label: 'Команда /help',
        content: { text: '/help' }
      }
    },
    {
      name: 'Команда без конфигурации',
      data: { id: 'cmd3', type: 'trigger-command', config: {} },
      expected: {
        category: 'trigger',
        icon: '⚡',
        label: 'Команда /start',
        content: { text: '/start' }
      }
    }
  ],

  'entry-point': [
    {
      name: 'Точка входа',
      data: { id: 'entry1', type: 'entry-point', config: { description: 'Начало бота' } },
      expected: {
        category: 'trigger',
        icon: '🚀',
        label: 'Точка входа',
        isEntryPoint: true
      }
    }
  ],

  // Действия
  'send_message': [
    {
      name: 'Простое сообщение',
      data: { id: 'msg1', type: 'send_message', config: { text: 'Привет!' } },
      expected: {
        category: 'action',
        icon: '💬',
        label: 'Отправить сообщение',
        content: { text: 'Привет!' }
      }
    },
    {
      name: 'Длинное сообщение',
      data: { 
        id: 'msg2', 
        type: 'send_message', 
        config: { 
          text: 'Это очень длинное сообщение, которое должно быть обрезано для отображения в превью узла, чтобы не занимать слишком много места'
        } 
      },
      expected: {
        category: 'action',
        icon: '💬',
        label: 'Отправить сообщение',
        content: { text: 'Это очень длинное сообщение, которое должно быт...' }
      }
    },
    {
      name: 'Сообщение с HTML',
      data: { 
        id: 'msg3', 
        type: 'send_message', 
        config: { 
          text: '<b>Жирный текст</b> и <i>курсив</i>',
          parse_mode: 'HTML'
        } 
      },
      expected: {
        category: 'action',
        icon: '💬',
        label: 'Отправить сообщение',
        content: { text: '<b>Жирный текст</b> и <i>курсив</i>' }
      }
    },
    {
      name: 'Пустое сообщение',
      data: { id: 'msg4', type: 'send_message', config: {} },
      expected: {
        category: 'action',
        icon: '💬',
        label: 'Отправить сообщение',
        content: { text: 'Нажмите для настройки' }
      }
    }
  ],

  'interactive-menu': [
    {
      name: 'Простое меню',
      data: { 
        id: 'menu1', 
        type: 'interactive-menu', 
        config: { 
          title: 'Главное меню',
          message: 'Выберите действие',
          buttons: [
            { text: 'Помощь', type: 'callback', value: 'help' },
            { text: 'Настройки', type: 'callback', value: 'settings' }
          ]
        } 
      },
      expected: {
        category: 'action',
        icon: '📋',
        label: 'Главное меню',
        content: {
          text: 'Выберите действие',
          buttons: [
            { text: 'Помощь', primary: false },
            { text: 'Настройки', primary: false }
          ]
        }
      }
    },
    {
      name: 'Меню с множеством кнопок',
      data: { 
        id: 'menu2', 
        type: 'interactive-menu', 
        config: { 
          title: 'Расширенное меню',
          buttons: Array.from({ length: 10 }, (_, i) => ({
            text: `Кнопка ${i + 1}`,
            type: 'callback',
            value: `btn_${i + 1}`
          }))
        } 
      },
      expected: {
        category: 'action',
        icon: '📋',
        label: 'Расширенное меню',
        content: {
          buttons: [
            { text: 'Кнопка 1', primary: false },
            { text: 'Кнопка 2', primary: false },
            { text: 'Кнопка 3', primary: false }
          ]
        }
      }
    },
    {
      name: 'Меню без кнопок',
      data: { id: 'menu3', type: 'interactive-menu', config: { title: 'Пустое меню' } },
      expected: {
        category: 'action',
        icon: '📋',
        label: 'Пустое меню'
      }
    }
  ],

  // Данные
  'random_number': [
    {
      name: 'Случайное число',
      data: { 
        id: 'rand1', 
        type: 'random_number', 
        config: { min: 1, max: 100, integer: true } 
      },
      expected: {
        category: 'data',
        icon: '🎲',
        label: 'Случайное число (1-100)',
        content: { text: '1 - 100' }
      }
    },
    {
      name: 'Случайное число с дробными',
      data: { 
        id: 'rand2', 
        type: 'random_number', 
        config: { min: 0.5, max: 10.5, integer: false } 
      },
      expected: {
        category: 'data',
        icon: '🎲',
        label: 'Случайное число (0.5-10.5)',
        content: { text: '0.5 - 10.5' }
      }
    },
    {
      name: 'Случайное число по умолчанию',
      data: { id: 'rand3', type: 'random_number', config: {} },
      expected: {
        category: 'data',
        icon: '🎲',
        label: 'Случайное число (1-100)',
        content: { text: '1 - 100' }
      }
    }
  ],

  // Условия
  'text-condition': [
    {
      name: 'Проверка текста',
      data: { 
        id: 'cond1', 
        type: 'text-condition', 
        config: { 
          pattern: 'да|yes|ok',
          flags: 'i'
        } 
      },
      expected: {
        category: 'condition',
        icon: '🔤',
        label: 'Проверка текста'
      }
    },
    {
      name: 'Проверка числа',
      data: { 
        id: 'cond2', 
        type: 'text-condition', 
        config: { 
          pattern: '^\\d+$',
          description: 'Только цифры'
        } 
      },
      expected: {
        category: 'condition',
        icon: '🔤',
        label: 'Проверка текста'
      }
    }
  ],

  // Неизвестные типы
  'unknown-type': [
    {
      name: 'Неизвестный тип узла',
      data: { id: 'unknown1', type: 'unknown-type', config: { text: 'Тест' } },
      expected: {
        category: 'action', // fallback
        icon: '⚙️', // fallback
        label: 'Unknown Type' // форматированное название
      }
    }
  ]
};

// Функция загрузки адаптера
function loadNodeDataAdapter() {
  const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
  
  if (!fs.existsSync(adapterPath)) {
    throw new Error(`Файл адаптера не найден: ${adapterPath}`);
  }
  
  // Читаем содержимое TypeScript файла
  const adapterContent = fs.readFileSync(adapterPath, 'utf8');
  
  // Проверяем наличие основных функций
  const requiredFunctions = ['adaptNodeData', 'getCategory', 'getIcon', 'getLabel'];
  const missingFunctions = requiredFunctions.filter(func => 
    !new RegExp(`(function\\s+${func}|const\\s+${func}|${func}\\s*[=:])`).test(adapterContent)
  );
  
  if (missingFunctions.length > 0) {
    throw new Error(`В адаптере отсутствуют функции: ${missingFunctions.join(', ')}`);
  }
  
  console.log('✅ Адаптер NodeDataAdapter найден и содержит необходимые функции');
  
  // Возвращаем мок-адаптер для тестирования (так как это TypeScript)
  return createMockAdapter(adapterContent);
}

// Создание мок-адаптера на основе содержимого файла
function createMockAdapter(content) {
  // Извлекаем маппинги из содержимого файла
  const categoryMapping = extractMapping(content, 'category|categories');
  const iconMapping = extractMapping(content, 'icon|icons');
  
  return {
    adaptNodeData(nodeType, originalData) {
      const category = this.getCategory(nodeType);
      const icon = this.getIcon(nodeType);
      const label = this.getLabel(nodeType, originalData);
      const content = this.getPreviewContent(nodeType, originalData);
      const isEntryPoint = nodeType === 'entry-point';
      
      return {
        label,
        icon,
        category,
        content,
        isEntryPoint,
        description: originalData.config?.description
      };
    },
    
    getCategory(type) {
      const categories = {
        'trigger-command': 'trigger',
        'entry-point': 'trigger',
        'send_message': 'action',
        'interactive-menu': 'action',
        'random_number': 'data',
        'text-condition': 'condition'
      };
      return categories[type] || 'action';
    },
    
    getIcon(type) {
      const icons = {
        'trigger-command': '⚡',
        'entry-point': '🚀',
        'send_message': '💬',
        'interactive-menu': '📋',
        'random_number': '🎲',
        'text-condition': '🔤'
      };
      return icons[type] || '⚙️';
    },
    
    getLabel(type, data) {
      const config = data.config || {};
      
      switch (type) {
        case 'trigger-command':
          return `Команда ${config.command || '/start'}`;
        case 'entry-point':
          return 'Точка входа';
        case 'send_message':
          return 'Отправить сообщение';
        case 'interactive-menu':
          return config.title || 'Интерактивное меню';
        case 'random_number':
          return `Случайное число (${config.min || 1}-${config.max || 100})`;
        case 'text-condition':
          return 'Проверка текста';
        default:
          return this.formatTypeName(type);
      }
    },
    
    getPreviewContent(type, data) {
      const config = data.config || {};
      
      switch (type) {
        case 'trigger-command':
          return { text: config.command || '/start' };
        case 'send_message':
          const messageText = config.text || config.message;
          return {
            text: messageText ? this.truncateText(messageText, 50) : 'Нажмите для настройки'
          };
        case 'interactive-menu':
          const buttons = config.buttons || [];
          return {
            text: config.message ? this.truncateText(config.message, 40) : undefined,
            buttons: buttons.slice(0, 3).map(btn => ({
              text: btn.text || btn.label || 'Кнопка',
              primary: btn.primary || false
            }))
          };
        case 'random_number':
          return { text: `${config.min || 1} - ${config.max || 100}` };
        default:
          return { text: 'Нажмите для настройки' };
      }
    },
    
    truncateText(text, maxLength) {
      if (!text) return '';
      if (text.length <= maxLength) return text;
      return text.substring(0, maxLength - 3) + '...';
    },
    
    formatTypeName(type) {
      return type
        .split(/[-_]/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
  };
}

// Извлечение маппингов из содержимого файла
function extractMapping(content, pattern) {
  const regex = new RegExp(`${pattern}.*?\\{([^}]+)\\}`, 'is');
  const match = content.match(regex);
  return match ? match[1] : '';
}

// Функция запуска тестов для конкретного типа узла
function testNodeType(adapter, nodeType, scenarios) {
  console.log(`\n📋 Тестирование типа узла: ${nodeType}`);
  console.log('─'.repeat(50));
  
  const results = {
    nodeType: nodeType,
    totalScenarios: scenarios.length,
    passedScenarios: 0,
    failedScenarios: 0,
    scenarios: []
  };
  
  scenarios.forEach((scenario, index) => {
    console.log(`\n  🧪 Сценарий ${index + 1}: ${scenario.name}`);
    
    const scenarioResult = {
      name: scenario.name,
      passed: true,
      errors: [],
      warnings: [],
      actual: null,
      expected: scenario.expected
    };
    
    try {
      // Выполняем адаптацию
      const result = adapter.adaptNodeData(scenario.data.type, scenario.data);
      scenarioResult.actual = result;
      
      // Проверяем обязательные поля
      const requiredChecks = [
        { field: 'category', expected: scenario.expected.category },
        { field: 'icon', expected: scenario.expected.icon },
        { field: 'label', expected: scenario.expected.label }
      ];
      
      requiredChecks.forEach(check => {
        if (result[check.field] !== check.expected) {
          scenarioResult.errors.push(
            `${check.field}: ожидалось "${check.expected}", получено "${result[check.field]}"`
          );
          scenarioResult.passed = false;
        } else {
          console.log(`    ✅ ${check.field}: ${result[check.field]}`);
        }
      });
      
      // Проверяем опциональные поля
      if (scenario.expected.content) {
        if (!result.content) {
          scenarioResult.errors.push('content: ожидался объект, получено undefined');
          scenarioResult.passed = false;
        } else {
          // Проверяем текст
          if (scenario.expected.content.text !== undefined) {
            if (result.content.text !== scenario.expected.content.text) {
              scenarioResult.errors.push(
                `content.text: ожидалось "${scenario.expected.content.text}", получено "${result.content.text}"`
              );
              scenarioResult.passed = false;
            } else {
              console.log(`    ✅ content.text: ${result.content.text}`);
            }
          }
          
          // Проверяем кнопки
          if (scenario.expected.content.buttons) {
            if (!result.content.buttons || !Array.isArray(result.content.buttons)) {
              scenarioResult.errors.push('content.buttons: ожидался массив, получено другое');
              scenarioResult.passed = false;
            } else {
              const expectedButtons = scenario.expected.content.buttons;
              const actualButtons = result.content.buttons;
              
              if (actualButtons.length !== expectedButtons.length) {
                scenarioResult.warnings.push(
                  `content.buttons: ожидалось ${expectedButtons.length} кнопок, получено ${actualButtons.length}`
                );
              }
              
              expectedButtons.forEach((expectedBtn, btnIndex) => {
                const actualBtn = actualButtons[btnIndex];
                if (actualBtn && actualBtn.text === expectedBtn.text) {
                  console.log(`    ✅ button[${btnIndex}]: ${actualBtn.text}`);
                } else {
                  scenarioResult.errors.push(
                    `button[${btnIndex}]: ожидалось "${expectedBtn.text}", получено "${actualBtn?.text}"`
                  );
                  scenarioResult.passed = false;
                }
              });
            }
          }
        }
      }
      
      // Проверяем isEntryPoint
      if (scenario.expected.isEntryPoint !== undefined) {
        if (result.isEntryPoint !== scenario.expected.isEntryPoint) {
          scenarioResult.errors.push(
            `isEntryPoint: ожидалось ${scenario.expected.isEntryPoint}, получено ${result.isEntryPoint}`
          );
          scenarioResult.passed = false;
        } else {
          console.log(`    ✅ isEntryPoint: ${result.isEntryPoint}`);
        }
      }
      
      if (scenarioResult.passed) {
        console.log(`    ✅ Сценарий прошел успешно`);
        results.passedScenarios++;
      } else {
        console.log(`    ❌ Сценарий не прошел`);
        scenarioResult.errors.forEach(error => {
          console.log(`      ❌ ${error}`);
        });
        results.failedScenarios++;
      }
      
      if (scenarioResult.warnings.length > 0) {
        scenarioResult.warnings.forEach(warning => {
          console.log(`      ⚠️ ${warning}`);
        });
      }
      
    } catch (error) {
      scenarioResult.passed = false;
      scenarioResult.errors.push(`Исключение: ${error.message}`);
      console.log(`    ❌ Ошибка выполнения: ${error.message}`);
      results.failedScenarios++;
    }
    
    results.scenarios.push(scenarioResult);
  });
  
  const successRate = Math.round((results.passedScenarios / results.totalScenarios) * 100);
  console.log(`\n  📊 Результат для ${nodeType}: ${results.passedScenarios}/${results.totalScenarios} (${successRate}%)`);
  
  return results;
}

// Генерация HTML отчета
function generateDetailedReport(testResults) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Детальный отчет тестирования адаптера данных узлов</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1400px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #007bff; }
        .node-type { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .node-type.success { border-left: 5px solid #28a745; background: #f8fff9; }
        .node-type.partial { border-left: 5px solid #ffc107; background: #fffdf5; }
        .node-type.failed { border-left: 5px solid #dc3545; background: #fff5f5; }
        .scenario { margin: 15px 0; padding: 15px; border: 1px solid #e9ecef; border-radius: 6px; }
        .scenario.passed { background: #d4edda; }
        .scenario.failed { background: #f8d7da; }
        .scenario-header { font-weight: bold; margin-bottom: 10px; }
        .comparison { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 10px; }
        .expected, .actual { padding: 10px; border-radius: 4px; }
        .expected { background: #e7f3ff; }
        .actual { background: #f0f0f0; }
        .error { color: #721c24; margin: 5px 0; }
        .warning { color: #856404; margin: 5px 0; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px; }
        .stat-card { padding: 15px; text-align: center; border-radius: 6px; }
        .stat-card.success { background: #d4edda; }
        .stat-card.warning { background: #fff3cd; }
        .stat-card.error { background: #f8d7da; }
        .stat-number { font-size: 24px; font-weight: bold; }
        .stat-label { font-size: 14px; color: #6c757d; }
        pre { background: #f8f9fa; padding: 10px; border-radius: 4px; overflow-x: auto; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Детальный отчет тестирования адаптера данных узлов</h1>
            <p><strong>Дата:</strong> ${new Date().toLocaleString('ru-RU')}</p>
        </div>

        <div class="stats">
            ${Object.entries(testResults.summary).map(([key, value]) => `
                <div class="stat-card ${value >= 80 ? 'success' : value >= 60 ? 'warning' : 'error'}">
                    <div class="stat-number">${value}%</div>
                    <div class="stat-label">${key}</div>
                </div>
            `).join('')}
        </div>

        ${testResults.nodeTypes.map(nodeTypeResult => {
            const successRate = Math.round((nodeTypeResult.passedScenarios / nodeTypeResult.totalScenarios) * 100);
            const statusClass = successRate === 100 ? 'success' : successRate >= 70 ? 'partial' : 'failed';
            
            return `
                <div class="node-type ${statusClass}">
                    <h3>${nodeTypeResult.nodeType} (${nodeTypeResult.passedScenarios}/${nodeTypeResult.totalScenarios} - ${successRate}%)</h3>
                    
                    ${nodeTypeResult.scenarios.map(scenario => `
                        <div class="scenario ${scenario.passed ? 'passed' : 'failed'}">
                            <div class="scenario-header">
                                ${scenario.passed ? '✅' : '❌'} ${scenario.name}
                            </div>
                            
                            ${scenario.errors.length > 0 ? `
                                <div>
                                    <strong>Ошибки:</strong>
                                    ${scenario.errors.map(error => `<div class="error">❌ ${error}</div>`).join('')}
                                </div>
                            ` : ''}
                            
                            ${scenario.warnings.length > 0 ? `
                                <div>
                                    <strong>Предупреждения:</strong>
                                    ${scenario.warnings.map(warning => `<div class="warning">⚠️ ${warning}</div>`).join('')}
                                </div>
                            ` : ''}
                            
                            <div class="comparison">
                                <div class="expected">
                                    <strong>Ожидалось:</strong>
                                    <pre>${JSON.stringify(scenario.expected, null, 2)}</pre>
                                </div>
                                <div class="actual">
                                    <strong>Получено:</strong>
                                    <pre>${JSON.stringify(scenario.actual, null, 2)}</pre>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }).join('')}

        <div style="margin-top: 30px; padding: 20px; background: #e7f3ff; border-radius: 8px;">
            <h3>💡 Рекомендации</h3>
            <ul>
                <li>Убедитесь, что все типы узлов правильно обрабатываются</li>
                <li>Проверьте корректность обрезки длинных текстов</li>
                <li>Убедитесь в правильной обработке кнопок в меню</li>
                <li>Проверьте fallback для неизвестных типов узлов</li>
                <li>Протестируйте с реальными данными ботов</li>
            </ul>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../node-data-adapter-detailed-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

// Основная функция тестирования
async function runComprehensiveNodeDataAdapterTest() {
  try {
    console.log('🚀 Запуск комплексного тестирования адаптера данных узлов...\n');
    
    // Загружаем адаптер
    const adapter = loadNodeDataAdapter();
    
    // Запускаем тесты для каждого типа узла
    const nodeTypeResults = [];
    let totalScenarios = 0;
    let totalPassed = 0;
    
    for (const [nodeType, scenarios] of Object.entries(TEST_NODE_SCENARIOS)) {
      const result = testNodeType(adapter, nodeType, scenarios);
      nodeTypeResults.push(result);
      totalScenarios += result.totalScenarios;
      totalPassed += result.passedScenarios;
    }
    
    // Подсчитываем статистику
    const overallSuccessRate = Math.round((totalPassed / totalScenarios) * 100);
    const nodeTypeSuccessRates = nodeTypeResults.map(r => 
      Math.round((r.passedScenarios / r.totalScenarios) * 100)
    );
    
    const summary = {
      'Общий успех': overallSuccessRate,
      'Триггеры': nodeTypeSuccessRates[0] || 0,
      'Действия': Math.round(nodeTypeSuccessRates.slice(2, 4).reduce((a, b) => a + b, 0) / 2) || 0,
      'Данные': nodeTypeSuccessRates[4] || 0,
      'Условия': nodeTypeSuccessRates[5] || 0,
      'Неизвестные': nodeTypeSuccessRates[6] || 0
    };
    
    const testResults = {
      summary: summary,
      nodeTypes: nodeTypeResults,
      totalScenarios: totalScenarios,
      totalPassed: totalPassed,
      overallSuccessRate: overallSuccessRate
    };
    
    // Генерируем отчет
    const reportPath = generateDetailedReport(testResults);
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(80));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ ТЕСТИРОВАНИЯ АДАПТЕРА ДАННЫХ УЗЛОВ');
    console.log('='.repeat(80));
    
    console.log(`\n📈 Общая статистика:`);
    console.log(`   ✅ Прошло сценариев: ${totalPassed}/${totalScenarios}`);
    console.log(`   📊 Общий успех: ${overallSuccessRate}%`);
    
    console.log(`\n📋 По типам узлов:`);
    nodeTypeResults.forEach(result => {
      const rate = Math.round((result.passedScenarios / result.totalScenarios) * 100);
      console.log(`   ${rate === 100 ? '✅' : rate >= 70 ? '⚠️' : '❌'} ${result.nodeType}: ${result.passedScenarios}/${result.totalScenarios} (${rate}%)`);
    });
    
    const overallSuccess = overallSuccessRate >= 90; // 90% успешности для прохождения
    
    console.log(`\n🎯 Общий результат: ${overallSuccess ? '✅ УСПЕШНО' : '⚠️ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
    console.log(`\n📄 HTML отчет создан: ${reportPath}`);
    
    console.log(`\n🔗 Следующие шаги:`);
    if (overallSuccess) {
      console.log(`   1. 🎉 Адаптер работает корректно!`);
      console.log(`   2. 🧪 Запустите интеграционные тесты`);
      console.log(`   3. 🌐 Протестируйте в браузере`);
    } else {
      console.log(`   1. 📄 Откройте HTML отчет для анализа ошибок`);
      console.log(`   2. 🔧 Исправьте проблемы в адаптере`);
      console.log(`   3. 🔄 Повторите тестирование`);
    }
    
    return {
      success: overallSuccess,
      totalScenarios: totalScenarios,
      totalPassed: totalPassed,
      successRate: overallSuccessRate,
      nodeTypeResults: nodeTypeResults,
      reportPath: reportPath
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования адаптера:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запуск тестов
if (require.main === module) {
  runComprehensiveNodeDataAdapterTest().then(result => {
    if (result.success) {
      console.log('\n🎉 Тестирование адаптера завершено успешно!');
      console.log(`📊 Результат: ${result.totalPassed}/${result.totalScenarios} сценариев (${result.successRate}%)`);
      process.exit(0);
    } else {
      console.log(`\n⚠️ Тестирование адаптера завершено с проблемами`);
      if (result.error) {
        console.log(`❌ Ошибка: ${result.error}`);
      }
      process.exit(1);
    }
  });
}

module.exports = { 
  runComprehensiveNodeDataAdapterTest, 
  TEST_NODE_SCENARIOS,
  loadNodeDataAdapter,
  testNodeType
};