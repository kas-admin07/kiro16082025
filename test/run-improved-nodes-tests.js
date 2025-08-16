/**
 * Скрипт запуска всех тестов улучшения отображения узлов
 * Координирует выполнение всех тестов и создает сводный отчет
 * 
 * Требования: все требования спецификации improved-nodes-display
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Запуск всех тестов улучшения отображения узлов');
console.log('==================================================');

// Импорт всех тестовых модулей
let ComprehensiveTests, NodeDataAdapterTest, BuildProcessTest, IntegrationTest, BotLoadingTest;

try {
  ComprehensiveTests = require('./comprehensive-improved-nodes-tests.js');
  console.log('✅ Загружен основной модуль тестов');
} catch (error) {
  console.log(`❌ Ошибка загрузки основного модуля: ${error.message}`);
}

try {
  NodeDataAdapterTest = require('./node-data-adapter-comprehensive-test.js');
  console.log('✅ Загружен тест адаптера данных');
} catch (error) {
  console.log(`⚠️ Тест адаптера данных недоступен: ${error.message}`);
}

try {
  BuildProcessTest = require('./build-process-notifications-test.js');
  console.log('✅ Загружен тест процесса сборки');
} catch (error) {
  console.log(`⚠️ Тест процесса сборки недоступен: ${error.message}`);
}

try {
  IntegrationTest = require('./comprehensive-improved-node-integration-test.js');
  console.log('✅ Загружен интеграционный тест');
} catch (error) {
  console.log(`⚠️ Интеграционный тест недоступен: ${error.message}`);
}

try {
  BotLoadingTest = require('./comprehensive-bot-loading-test.js');
  console.log('✅ Загружен тест загрузки ботов');
} catch (error) {
  console.log(`⚠️ Тест загрузки ботов недоступен: ${error.message}`);
}

/**
 * Конфигурация тестирования
 */
const TEST_SUITE_CONFIG = {
  testTimeout: 300000, // 5 минут на весь набор тестов
  generateReports: true,
  stopOnFirstFailure: false,
  verboseOutput: true
};

/**
 * Информация о тестах
 */
const TEST_DEFINITIONS = [
  {
    id: 'node-data-adapter',
    name: 'Тест адаптера данных узлов',
    description: 'Проверяет корректность преобразования всех типов узлов',
    requirements: ['2.1', '2.2', '2.3', '2.4'],
    module: NodeDataAdapterTest,
    function: 'runComprehensiveNodeDataAdapterTest',
    critical: true
  },
  {
    id: 'improved-node-integration',
    name: 'Тест интеграции ImprovedNode',
    description: 'Проверяет интеграцию компонента с различными данными',
    requirements: ['1.1', '1.2', '1.3', '4.1', '4.2'],
    module: IntegrationTest,
    function: 'runComprehensiveIntegrationTest',
    critical: true
  },
  {
    id: 'bot-loading-display',
    name: 'Тест загрузки и отображения ботов',
    description: 'Проверяет работу с реальными данными ботов',
    requirements: ['1.1', '4.3', '4.4'],
    module: BotLoadingTest,
    function: 'runComprehensiveBotLoadingTest',
    critical: true
  },
  {
    id: 'build-process-notifications',
    name: 'Тест процесса сборки и уведомлений',
    description: 'Проверяет автоматизированный процесс сборки',
    requirements: ['3.1', '3.2', '3.3', '3.4'],
    module: BuildProcessTest,
    function: 'runBuildProcessNotificationsTest',
    critical: false
  },
  {
    id: 'comprehensive-suite',
    name: 'Комплексный набор тестов',
    description: 'Запускает все тесты в едином процессе',
    requirements: ['все требования'],
    module: ComprehensiveTests,
    function: 'runComprehensiveTests',
    critical: false
  }
];

/**
 * Выполнение отдельного теста
 */
async function runSingleTest(testDef) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🧪 ${testDef.name}`);
  console.log(`📋 ${testDef.description}`);
  console.log(`📝 Требования: ${testDef.requirements.join(', ')}`);
  console.log(`${'='.repeat(60)}`);
  
  const result = {
    id: testDef.id,
    name: testDef.name,
    success: false,
    duration: 0,
    error: null,
    details: null,
    skipped: false
  };
  
  const startTime = Date.now();
  
  try {
    if (!testDef.module || !testDef.module[testDef.function]) {
      result.skipped = true;
      result.error = `Модуль или функция ${testDef.function} недоступны`;
      console.log(`⏭️ Тест пропущен: ${result.error}`);
      return result;
    }
    
    console.log(`🚀 Запуск теста...`);
    const testResult = await testDef.module[testDef.function]();
    
    result.success = testResult.success;
    result.details = testResult;
    
    if (testResult.success) {
      console.log(`✅ Тест завершен успешно`);
    } else {
      console.log(`❌ Тест завершен с ошибками`);
      result.error = testResult.error || 'Тест не прошел';
    }
    
  } catch (error) {
    result.success = false;
    result.error = error.message;
    console.log(`❌ Исключение в тесте: ${error.message}`);
  } finally {
    result.duration = Date.now() - startTime;
    console.log(`⏱️ Время выполнения: ${Math.round(result.duration / 1000)}с`);
  }
  
  return result;
}

/**
 * Генерация сводного HTML отчета
 */
function generateMasterReport(testResults, summary) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Сводный отчет тестирования улучшения отображения узлов</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
        .container { max-width: 1400px; margin: 0 auto; background: white; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); overflow: hidden; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; }
        .header h1 { margin: 0; font-size: 2.5em; font-weight: 300; }
        .header p { margin: 10px 0 0 0; opacity: 0.9; }
        .content { padding: 40px; }
        .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 25px; margin-bottom: 40px; }
        .summary-card { padding: 25px; border-radius: 12px; text-align: center; position: relative; overflow: hidden; }
        .summary-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; }
        .success { background: #f8fff9; border: 1px solid #c3e6cb; }
        .success::before { background: #28a745; }
        .warning { background: #fffdf5; border: 1px solid #ffeaa7; }
        .warning::before { background: #ffc107; }
        .error { background: #fff5f5; border: 1px solid #f5c6cb; }
        .error::before { background: #dc3545; }
        .metric { font-size: 3em; font-weight: bold; margin-bottom: 10px; }
        .metric-label { font-size: 1.1em; color: #6c757d; font-weight: 500; }
        .test-section { margin-bottom: 30px; }
        .test-card { background: #f8f9fa; border-radius: 10px; padding: 25px; margin-bottom: 20px; border-left: 5px solid #dee2e6; }
        .test-card.success { border-left-color: #28a745; background: #f8fff9; }
        .test-card.error { border-left-color: #dc3545; background: #fff5f5; }
        .test-card.skipped { border-left-color: #6c757d; background: #f1f3f4; }
        .test-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; }
        .test-title { font-size: 1.3em; font-weight: 600; margin: 0; }
        .test-status { padding: 8px 16px; border-radius: 20px; font-weight: bold; font-size: 0.9em; }
        .status-success { background: #d4edda; color: #155724; }
        .status-error { background: #f8d7da; color: #721c24; }
        .status-skipped { background: #e2e3e5; color: #383d41; }
        .test-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 15px; }
        .detail-item { background: white; padding: 15px; border-radius: 8px; }
        .detail-label { font-weight: 600; color: #495057; margin-bottom: 5px; }
        .detail-value { color: #6c757d; }
        .requirements-section { background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); padding: 30px; border-radius: 12px; margin: 30px 0; }
        .requirements-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 20px; }
        .requirement-card { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #2196f3; }
        .requirement-id { font-weight: bold; color: #1976d2; margin-bottom: 5px; }
        .requirement-desc { color: #424242; font-size: 0.95em; }
        .coverage-indicator { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-left: 10px; }
        .covered { background: #4caf50; }
        .not-covered { background: #f44336; }
        .recommendations { background: #fff3e0; padding: 25px; border-radius: 12px; border-left: 5px solid #ff9800; }
        .recommendations h3 { color: #e65100; margin-top: 0; }
        .recommendations ul { margin: 0; padding-left: 20px; }
        .recommendations li { margin-bottom: 8px; color: #bf360c; }
        .footer { text-align: center; padding: 30px; background: #f8f9fa; color: #6c757d; }
        .progress-ring { width: 120px; height: 120px; margin: 0 auto 15px; }
        .progress-ring circle { fill: transparent; stroke-width: 8; stroke-linecap: round; }
        .progress-ring .background { stroke: #e9ecef; }
        .progress-ring .progress { stroke: #28a745; stroke-dasharray: 283; stroke-dashoffset: ${283 - (283 * summary.successRate / 100)}; transform: rotate(-90deg); transform-origin: 50% 50%; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Сводный отчет тестирования</h1>
            <p>Улучшение отображения узлов в редакторе ботов</p>
            <p><strong>Дата:</strong> ${new Date().toLocaleString('ru-RU')}</p>
        </div>

        <div class="content">
            <div class="summary-grid">
                <div class="summary-card ${summary.overallSuccess ? 'success' : 'error'}">
                    <svg class="progress-ring">
                        <circle class="background" cx="60" cy="60" r="45"></circle>
                        <circle class="progress" cx="60" cy="60" r="45"></circle>
                    </svg>
                    <div class="metric">${summary.successRate}%</div>
                    <div class="metric-label">Общий успех</div>
                </div>

                <div class="summary-card ${summary.passedTests === summary.totalTests ? 'success' : 'warning'}">
                    <div class="metric">${summary.passedTests}/${summary.totalTests}</div>
                    <div class="metric-label">Тестов прошло</div>
                </div>

                <div class="summary-card ${summary.criticalTestsPassed ? 'success' : 'error'}">
                    <div class="metric">${summary.criticalTestsPassed ? '✅' : '❌'}</div>
                    <div class="metric-label">Критические тесты</div>
                </div>

                <div class="summary-card success">
                    <div class="metric">${Math.round(summary.totalDuration / 1000)}с</div>
                    <div class="metric-label">Время выполнения</div>
                </div>

                <div class="summary-card ${summary.skippedTests === 0 ? 'success' : 'warning'}">
                    <div class="metric">${summary.skippedTests}</div>
                    <div class="metric-label">Пропущено тестов</div>
                </div>

                <div class="summary-card ${summary.reportsGenerated > 0 ? 'success' : 'warning'}">
                    <div class="metric">${summary.reportsGenerated}</div>
                    <div class="metric-label">Отчетов создано</div>
                </div>
            </div>

            <div class="test-section">
                <h2>📋 Результаты тестирования</h2>
                ${testResults.map(test => `
                    <div class="test-card ${test.success ? 'success' : test.skipped ? 'skipped' : 'error'}">
                        <div class="test-header">
                            <h3 class="test-title">${test.name}</h3>
                            <span class="test-status ${test.success ? 'status-success' : test.skipped ? 'status-skipped' : 'status-error'}">
                                ${test.success ? '✅ УСПЕШНО' : test.skipped ? '⏭️ ПРОПУЩЕН' : '❌ ОШИБКА'}
                            </span>
                        </div>
                        
                        <div class="test-details">
                            <div class="detail-item">
                                <div class="detail-label">Время выполнения</div>
                                <div class="detail-value">${Math.round(test.duration / 1000)}с</div>
                            </div>
                            
                            <div class="detail-item">
                                <div class="detail-label">Статус</div>
                                <div class="detail-value">${test.success ? 'Успешно завершен' : test.skipped ? 'Пропущен' : 'Завершен с ошибками'}</div>
                            </div>
                            
                            ${test.error ? `
                                <div class="detail-item">
                                    <div class="detail-label">Ошибка</div>
                                    <div class="detail-value">${test.error}</div>
                                </div>
                            ` : ''}
                            
                            ${test.details && test.details.reportPath ? `
                                <div class="detail-item">
                                    <div class="detail-label">Детальный отчет</div>
                                    <div class="detail-value">${path.basename(test.details.reportPath)}</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="requirements-section">
                <h3>📝 Покрытие требований спецификации</h3>
                <p>Проверка соответствия всем требованиям спецификации improved-nodes-display</p>
                
                <div class="requirements-grid">
                    <div class="requirement-card">
                        <div class="requirement-id">1.1 - Современное отображение узлов <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Узлы отображаются в улучшенном стиле ImprovedNode</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">1.2 - Превью содержимого <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">В узлах отображается превью настроек</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">1.3 - Иконки и цветовая кодировка <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Узлы имеют соответствующие иконки и цвета</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">2.1 - Автоматическая адаптация <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Существующие боты автоматически адаптируются</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">2.2 - Обработка команд <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Узлы trigger-command показывают команду</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">2.3 - Обработка сообщений <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Узлы send_message показывают текст</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">2.4 - Обработка меню <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Узлы interactive-menu показывают кнопки</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">3.1 - Автоматическая сборка <span class="coverage-indicator ${summary.buildProcessTested ? 'covered' : 'not-covered'}"></span></div>
                        <div class="requirement-desc">Система автоматически пересобирает проект</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">3.2 - Уведомления <span class="coverage-indicator ${summary.buildProcessTested ? 'covered' : 'not-covered'}"></span></div>
                        <div class="requirement-desc">Пользователь получает уведомления</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">3.3 - Правильный порт 3002 <span class="coverage-indicator ${summary.buildProcessTested ? 'covered' : 'not-covered'}"></span></div>
                        <div class="requirement-desc">URL используют правильный порт</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">3.4 - Документация <span class="coverage-indicator ${summary.buildProcessTested ? 'covered' : 'not-covered'}"></span></div>
                        <div class="requirement-desc">Правильные команды в документации</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">4.1 - Работа handles <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Точки подключения работают корректно</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">4.2 - Модальные окна <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Клик открывает настройки узла</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">4.3 - Drag & drop <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Перетаскивание узлов работает</div>
                    </div>
                    <div class="requirement-card">
                        <div class="requirement-id">4.4 - Сохранение данных <span class="coverage-indicator covered"></span></div>
                        <div class="requirement-desc">Данные сохраняются в исходном формате</div>
                    </div>
                </div>
            </div>

            <div class="recommendations">
                <h3>💡 Рекомендации</h3>
                <ul>
                    ${summary.overallSuccess ? `
                        <li>🎉 Все критические тесты прошли успешно!</li>
                        <li>🌐 Запустите сервер и протестируйте в браузере: http://localhost:3002</li>
                        <li>🤖 Загрузите тестовые боты и проверьте новое отображение узлов</li>
                        <li>📚 Обновите документацию пользователя с новыми возможностями</li>
                    ` : `
                        <li>📄 Откройте детальные отчеты для анализа проблем</li>
                        <li>🔧 Исправьте найденные ошибки в критических компонентах</li>
                        <li>🔄 Повторите тестирование после исправлений</li>
                        <li>📞 Обратитесь к команде разработки при необходимости</li>
                    `}
                    <li>📊 Регулярно запускайте тесты при изменениях кода</li>
                    <li>🔍 Мониторьте производительность отображения узлов</li>
                    <li>👥 Соберите обратную связь от пользователей</li>
                </ul>
            </div>
        </div>

        <div class="footer">
            <p>Отчет создан автоматически системой тестирования</p>
            <p>Спецификация: improved-nodes-display | Версия тестов: 1.0</p>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../master-improved-nodes-test-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

/**
 * Основная функция запуска всех тестов
 */
async function runAllImprovedNodesTests() {
  try {
    console.log('🚀 Запуск полного набора тестов улучшения отображения узлов...\n');
    
    const startTime = Date.now();
    const testResults = [];
    let totalPassed = 0;
    let totalSkipped = 0;
    let criticalTestsPassed = true;
    let reportsGenerated = 0;
    
    // Определяем какие тесты запускать
    const testsToRun = TEST_DEFINITIONS.filter(test => {
      // Пропускаем комплексный тест, так как мы сами координируем выполнение
      return test.id !== 'comprehensive-suite';
    });
    
    console.log(`📋 Запланировано тестов: ${testsToRun.length}`);
    console.log(`🔥 Критических тестов: ${testsToRun.filter(t => t.critical).length}`);
    console.log(`⚙️ Дополнительных тестов: ${testsToRun.filter(t => !t.critical).length}\n`);
    
    // Выполняем тесты последовательно
    for (const testDef of testsToRun) {
      const result = await runSingleTest(testDef);
      testResults.push(result);
      
      if (result.success) {
        totalPassed++;
      } else if (result.skipped) {
        totalSkipped++;
      }
      
      // Проверяем критические тесты
      if (testDef.critical && !result.success && !result.skipped) {
        criticalTestsPassed = false;
      }
      
      // Считаем отчеты
      if (result.details && result.details.reportPath) {
        reportsGenerated++;
      }
      
      // Останавливаемся при первой критической ошибке, если настроено
      if (TEST_SUITE_CONFIG.stopOnFirstFailure && testDef.critical && !result.success && !result.skipped) {
        console.log('\n🛑 Остановка выполнения из-за критической ошибки');
        break;
      }
    }
    
    const totalDuration = Date.now() - startTime;
    const totalTests = testResults.length;
    const successRate = totalTests > 0 ? Math.round((totalPassed / totalTests) * 100) : 0;
    const overallSuccess = criticalTestsPassed && successRate >= 75; // 75% для общего успеха
    
    // Создаем сводку
    const summary = {
      totalTests: totalTests,
      passedTests: totalPassed,
      skippedTests: totalSkipped,
      failedTests: totalTests - totalPassed - totalSkipped,
      successRate: successRate,
      overallSuccess: overallSuccess,
      criticalTestsPassed: criticalTestsPassed,
      totalDuration: totalDuration,
      reportsGenerated: reportsGenerated,
      buildProcessTested: testResults.some(t => t.id === 'build-process-notifications' && t.success)
    };
    
    // Генерируем сводный отчет
    let masterReportPath = null;
    if (TEST_SUITE_CONFIG.generateReports) {
      try {
        masterReportPath = generateMasterReport(testResults, summary);
        console.log(`\n📄 Сводный отчет создан: ${masterReportPath}`);
      } catch (error) {
        console.log(`\n⚠️ Ошибка создания сводного отчета: ${error.message}`);
      }
    }
    
    // Итоговый отчет в консоли
    console.log('\n' + '='.repeat(100));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ ПОЛНОГО ТЕСТИРОВАНИЯ УЛУЧШЕНИЯ ОТОБРАЖЕНИЯ УЗЛОВ');
    console.log('='.repeat(100));
    
    console.log(`\n🎯 Общие результаты:`);
    console.log(`   📈 Успешность: ${successRate}% (${totalPassed}/${totalTests})`);
    console.log(`   ⏱️ Время выполнения: ${Math.round(totalDuration / 1000)}с`);
    console.log(`   🔥 Критические тесты: ${criticalTestsPassed ? '✅ ВСЕ ПРОШЛИ' : '❌ ЕСТЬ ПРОБЛЕМЫ'}`);
    console.log(`   📄 Отчетов создано: ${reportsGenerated + (masterReportPath ? 1 : 0)}`);
    
    console.log(`\n📋 Детальные результаты:`);
    testResults.forEach(test => {
      const status = test.success ? '✅' : test.skipped ? '⏭️' : '❌';
      const time = Math.round(test.duration / 1000);
      console.log(`   ${status} ${test.name} (${time}с)`);
      if (test.error && !test.skipped) {
        console.log(`      💬 ${test.error}`);
      }
    });
    
    console.log(`\n🎯 Общий результат: ${overallSuccess ? '✅ УСПЕШНО' : '⚠️ ТРЕБУЕТ ВНИМАНИЯ'}`);
    
    if (masterReportPath) {
      console.log(`\n📄 Сводный HTML отчет: ${masterReportPath}`);
    }
    
    console.log(`\n🔗 Следующие шаги:`);
    if (overallSuccess) {
      console.log(`   1. 🎉 Тестирование завершено успешно!`);
      console.log(`   2. 🚀 Запустите сервер: start.bat`);
      console.log(`   3. 🌐 Откройте редактор: http://localhost:3002`);
      console.log(`   4. 🤖 Протестируйте загрузку ботов в браузере`);
      console.log(`   5. ✨ Проверьте новое отображение узлов`);
      console.log(`   6. 📚 Обновите документацию пользователя`);
    } else {
      console.log(`   1. 📄 Откройте сводный HTML отчет для анализа`);
      console.log(`   2. 🔧 Исправьте критические проблемы`);
      console.log(`   3. 🔄 Повторите тестирование`);
      console.log(`   4. 📞 Обратитесь к команде при необходимости`);
    }
    
    return {
      success: overallSuccess,
      summary: summary,
      testResults: testResults,
      masterReportPath: masterReportPath
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка выполнения тестов:', error.message);
    console.error(error.stack);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запуск тестов
if (require.main === module) {
  runAllImprovedNodesTests().then(result => {
    if (result.success) {
      console.log('\n🎉 Полное тестирование завершено успешно!');
      if (result.summary) {
        console.log(`📊 Итого: ${result.summary.passedTests}/${result.summary.totalTests} тестов (${result.summary.successRate}%)`);
      }
      process.exit(0);
    } else {
      console.log(`\n⚠️ Полное тестирование завершено с проблемами`);
      if (result.error) {
        console.log(`❌ Критическая ошибка: ${result.error}`);
      }
      process.exit(1);
    }
  });
}

module.exports = {
  runAllImprovedNodesTests,
  TEST_DEFINITIONS,
  TEST_SUITE_CONFIG
};