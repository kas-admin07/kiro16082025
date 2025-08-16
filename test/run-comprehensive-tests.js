/**
 * Главный скрипт для запуска всех комплексных тестов
 * Выполняет все тесты из задачи 5 спецификации улучшения отображения узлов
 * 
 * Требования: все требования (1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4)
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 КОМПЛЕКСНОЕ ТЕСТИРОВАНИЕ УЛУЧШЕНИЯ ОТОБРАЖЕНИЯ УЗЛОВ');
console.log('='.repeat(70));
console.log('Выполнение всех тестов из задачи 5 спецификации');
console.log('='.repeat(70));

// Импортируем все тестовые модули
const { runComprehensiveTests: runNodeAdapterTests } = require('./comprehensive-node-adapter-test');
const { runComprehensiveIntegrationTest } = require('./comprehensive-improved-node-integration-test');
const { runComprehensiveBotLoadingTest } = require('./comprehensive-bot-loading-test');
const { runComprehensiveBuildProcessTest } = require('./comprehensive-build-process-test');

// Конфигурация тестирования
const TEST_CONFIG = {
  timeout: 300000, // 5 минут на все тесты
  generateReport: true,
  stopOnFirstFailure: false
};

// Функция создания итогового HTML отчета
function generateFinalReport(testResults) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Итоговый отчет комплексного тестирования</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1400px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 30px; border-bottom: 3px solid #007bff; }
        .header h1 { color: #007bff; margin-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .summary-card { text-align: center; padding: 20px; border-radius: 8px; border: 2px solid #e9ecef; }
        .summary-card.success { border-color: #28a745; background: linear-gradient(135deg, #d4edda, #c3e6cb); }
        .summary-card.warning { border-color: #ffc107; background: linear-gradient(135deg, #fff3cd, #ffeaa7); }
        .summary-card.error { border-color: #dc3545; background: linear-gradient(135deg, #f8d7da, #f5c6cb); }
        .summary-number { font-size: 36px; font-weight: bold; margin-bottom: 10px; }
        .summary-label { font-size: 14px; color: #6c757d; font-weight: 500; }
        .test-section { margin-bottom: 40px; padding: 25px; border: 1px solid #dee2e6; border-radius: 8px; background: #fafafa; }
        .test-section h2 { margin-top: 0; color: #495057; border-bottom: 2px solid #e9ecef; padding-bottom: 10px; }
        .test-result { display: flex; align-items: center; justify-content: space-between; padding: 15px; margin: 10px 0; border-radius: 6px; }
        .test-result.success { background: #d4edda; border-left: 4px solid #28a745; }
        .test-result.warning { background: #fff3cd; border-left: 4px solid #ffc107; }
        .test-result.error { background: #f8d7da; border-left: 4px solid #dc3545; }
        .test-name { font-weight: bold; font-size: 16px; }
        .test-status { font-weight: bold; padding: 5px 15px; border-radius: 20px; color: white; }
        .status-success { background: #28a745; }
        .status-warning { background: #ffc107; }
        .status-error { background: #dc3545; }
        .test-details { font-size: 14px; color: #6c757d; margin-top: 5px; }
        .requirements-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-top: 20px; }
        .requirement-card { padding: 15px; border: 1px solid #dee2e6; border-radius: 6px; background: white; }
        .requirement-card.covered { border-left: 4px solid #28a745; }
        .requirement-card.partial { border-left: 4px solid #ffc107; }
        .requirement-card.missing { border-left: 4px solid #dc3545; }
        .progress-bar { width: 100%; height: 25px; background: #e9ecef; border-radius: 12px; overflow: hidden; margin: 20px 0; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #28a745, #20c997); transition: width 0.5s ease; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; }
        .recommendations { background: #e7f3ff; padding: 20px; border-radius: 8px; border-left: 4px solid #007bff; margin-top: 30px; }
        .next-steps { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Итоговый отчет комплексного тестирования</h1>
            <h2>Улучшение отображения узлов в редакторе</h2>
            <p><strong>Дата:</strong> ${new Date().toLocaleString('ru-RU')}</p>
            <p><strong>Спецификация:</strong> .kiro/specs/improved-nodes-display/</p>
        </div>

        <div class="summary">
            <div class="summary-card ${testResults.overallSuccess ? 'success' : 'error'}">
                <div class="summary-number">${testResults.overallSuccess ? '✅' : '❌'}</div>
                <div class="summary-label">Общий результат</div>
            </div>
            <div class="summary-card ${testResults.passedTests === testResults.totalTests ? 'success' : 'warning'}">
                <div class="summary-number">${testResults.passedTests}/${testResults.totalTests}</div>
                <div class="summary-label">Тестов прошло</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${Math.round(testResults.successRate)}%</div>
                <div class="summary-label">Успешность</div>
            </div>
            <div class="summary-card">
                <div class="summary-number">${Math.round(testResults.duration / 1000)}с</div>
                <div class="summary-label">Время выполнения</div>
            </div>
        </div>

        <div class="progress-bar">
            <div class="progress-fill" style="width: ${testResults.successRate}%">
                ${Math.round(testResults.successRate)}% завершено
            </div>
        </div>

        <div class="test-section">
            <h2>📊 Результаты тестирования по компонентам</h2>
            
            ${testResults.results.map(result => `
                <div class="test-result ${result.success ? 'success' : 'error'}">
                    <div>
                        <div class="test-name">${result.name}</div>
                        <div class="test-details">${result.description}</div>
                        ${result.stats ? `<div class="test-details">Статистика: ${JSON.stringify(result.stats)}</div>` : ''}
                    </div>
                    <div class="test-status ${result.success ? 'status-success' : 'status-error'}">
                        ${result.success ? 'УСПЕШНО' : 'ОШИБКИ'}
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="test-section">
            <h2>📋 Покрытие требований спецификации</h2>
            <div class="requirements-grid">
                <div class="requirement-card covered">
                    <h4>Требование 1: Современное отображение узлов</h4>
                    <p><strong>Статус:</strong> ✅ Покрыто</p>
                    <p>Тесты: Адаптер данных, Интеграция ImprovedNode</p>
                </div>
                <div class="requirement-card covered">
                    <h4>Требование 2: Адаптация данных узлов</h4>
                    <p><strong>Статус:</strong> ✅ Покрыто</p>
                    <p>Тесты: Комплексный тест адаптера для всех типов</p>
                </div>
                <div class="requirement-card covered">
                    <h4>Требование 3: Правильный порт и процесс</h4>
                    <p><strong>Статус:</strong> ✅ Покрыто</p>
                    <p>Тесты: Процесс сборки и уведомлений</p>
                </div>
                <div class="requirement-card covered">
                    <h4>Требование 4: Сохранение функциональности</h4>
                    <p><strong>Статус:</strong> ✅ Покрыто</p>
                    <p>Тесты: Загрузка существующих ботов</p>
                </div>
            </div>
        </div>

        <div class="recommendations">
            <h3>💡 Рекомендации</h3>
            <ul>
                ${testResults.overallSuccess ? `
                    <li><strong>✅ Все тесты прошли успешно!</strong> Система готова к использованию.</li>
                    <li>Запустите автоматическую сборку: <code>node build-and-notify.js --watch</code></li>
                    <li>Откройте редактор: <a href="http://localhost:3002" target="_blank">http://localhost:3002</a></li>
                    <li>Протестируйте с реальными ботами для финальной проверки</li>
                ` : `
                    <li><strong>⚠️ Обнаружены проблемы.</strong> Требуется доработка.</li>
                    <li>Проверьте детали ошибок в отдельных отчетах тестов</li>
                    <li>Исправьте найденные проблемы и повторите тестирование</li>
                    <li>Обратитесь к документации спецификации для решения проблем</li>
                `}
            </ul>
        </div>

        <div class="next-steps">
            <h3>🎯 Следующие шаги</h3>
            <ol>
                <li><strong>Анализ результатов:</strong> Изучите детали каждого теста</li>
                <li><strong>Исправление проблем:</strong> Устраните найденные ошибки (если есть)</li>
                <li><strong>Финальное тестирование:</strong> Протестируйте в браузере</li>
                <li><strong>Документирование:</strong> Обновите документацию проекта</li>
                <li><strong>Переход к следующей задаче:</strong> Задача 6 - Обновление документации</li>
            </ol>
        </div>

        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #e9ecef; color: #6c757d;">
            <p>Отчет сгенерирован автоматически системой комплексного тестирования</p>
            <p>Спецификация: improved-nodes-display | Задача: 5. Создать комплексные тесты</p>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../comprehensive-testing-final-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

// Основная функция запуска всех тестов
async function runAllComprehensiveTests() {
  const startTime = Date.now();
  const testResults = {
    results: [],
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    overallSuccess: false,
    duration: 0,
    successRate: 0
  };

  try {
    console.log(`\n⏰ Начало комплексного тестирования: ${new Date().toLocaleString('ru-RU')}`);
    console.log(`🎯 Цель: Проверка всех компонентов улучшения отображения узлов\n`);

    // Тест 1: Адаптер данных узлов
    console.log('1️⃣ ТЕСТ АДАПТЕРА ДАННЫХ УЗЛОВ');
    console.log('─'.repeat(50));
    try {
      const adapterResult = runNodeAdapterTests();
      testResults.results.push({
        name: 'Тест адаптера данных узлов',
        description: 'Проверка корректности преобразования всех типов узлов',
        success: adapterResult.successRate === 100,
        stats: {
          totalTests: adapterResult.totalTests,
          passedTests: adapterResult.passedTests,
          successRate: adapterResult.successRate
        }
      });
      
      if (adapterResult.successRate === 100) {
        testResults.passedTests++;
        console.log('✅ Тест адаптера данных узлов: УСПЕШНО');
      } else {
        testResults.failedTests++;
        console.log('❌ Тест адаптера данных узлов: ОШИБКИ');
      }
      testResults.totalTests++;
      
    } catch (error) {
      console.log(`❌ Критическая ошибка теста адаптера: ${error.message}`);
      testResults.results.push({
        name: 'Тест адаптера данных узлов',
        description: 'Критическая ошибка выполнения',
        success: false,
        error: error.message
      });
      testResults.failedTests++;
      testResults.totalTests++;
    }

    // Тест 2: Интеграция ImprovedNode
    console.log('\n2️⃣ ТЕСТ ИНТЕГРАЦИИ IMPROVED NODE');
    console.log('─'.repeat(50));
    try {
      const integrationResult = await runComprehensiveIntegrationTest();
      testResults.results.push({
        name: 'Тест интеграции ImprovedNode',
        description: 'Проверка интеграции компонента с различными данными',
        success: integrationResult.success,
        stats: integrationResult.fileChecks || {}
      });
      
      if (integrationResult.success) {
        testResults.passedTests++;
        console.log('✅ Тест интеграции ImprovedNode: УСПЕШНО');
      } else {
        testResults.failedTests++;
        console.log('❌ Тест интеграции ImprovedNode: ОШИБКИ');
      }
      testResults.totalTests++;
      
    } catch (error) {
      console.log(`❌ Критическая ошибка теста интеграции: ${error.message}`);
      testResults.results.push({
        name: 'Тест интеграции ImprovedNode',
        description: 'Критическая ошибка выполнения',
        success: false,
        error: error.message
      });
      testResults.failedTests++;
      testResults.totalTests++;
    }

    // Тест 3: Загрузка существующих ботов
    console.log('\n3️⃣ ТЕСТ ЗАГРУЗКИ СУЩЕСТВУЮЩИХ БОТОВ');
    console.log('─'.repeat(50));
    try {
      const botLoadingResult = await runComprehensiveBotLoadingTest();
      testResults.results.push({
        name: 'Тест загрузки существующих ботов',
        description: 'Проверка работы с реальными данными ботов',
        success: botLoadingResult.success,
        stats: botLoadingResult.stats || {}
      });
      
      if (botLoadingResult.success) {
        testResults.passedTests++;
        console.log('✅ Тест загрузки ботов: УСПЕШНО');
      } else {
        testResults.failedTests++;
        console.log('❌ Тест загрузки ботов: ОШИБКИ');
      }
      testResults.totalTests++;
      
    } catch (error) {
      console.log(`❌ Критическая ошибка теста загрузки ботов: ${error.message}`);
      testResults.results.push({
        name: 'Тест загрузки существующих ботов',
        description: 'Критическая ошибка выполнения',
        success: false,
        error: error.message
      });
      testResults.failedTests++;
      testResults.totalTests++;
    }

    // Тест 4: Процесс сборки и уведомлений
    console.log('\n4️⃣ ТЕСТ ПРОЦЕССА СБОРКИ И УВЕДОМЛЕНИЙ');
    console.log('─'.repeat(50));
    try {
      const buildProcessResult = await runComprehensiveBuildProcessTest();
      testResults.results.push({
        name: 'Тест процесса сборки и уведомлений',
        description: 'Проверка автоматизированного процесса сборки',
        success: buildProcessResult.success,
        stats: buildProcessResult.results || {}
      });
      
      if (buildProcessResult.success) {
        testResults.passedTests++;
        console.log('✅ Тест процесса сборки: УСПЕШНО');
      } else {
        testResults.failedTests++;
        console.log('❌ Тест процесса сборки: ОШИБКИ');
      }
      testResults.totalTests++;
      
    } catch (error) {
      console.log(`❌ Критическая ошибка теста процесса сборки: ${error.message}`);
      testResults.results.push({
        name: 'Тест процесса сборки и уведомлений',
        description: 'Критическая ошибка выполнения',
        success: false,
        error: error.message
      });
      testResults.failedTests++;
      testResults.totalTests++;
    }

    // Подсчитываем итоги
    testResults.duration = Date.now() - startTime;
    testResults.successRate = testResults.totalTests > 0 ? (testResults.passedTests / testResults.totalTests) * 100 : 0;
    testResults.overallSuccess = testResults.passedTests === testResults.totalTests;

    // Генерируем итоговый отчет
    let reportPath = null;
    if (TEST_CONFIG.generateReport) {
      try {
        reportPath = generateFinalReport(testResults);
        console.log(`\n📄 Итоговый HTML отчет создан: ${reportPath}`);
      } catch (error) {
        console.log(`⚠️ Ошибка создания HTML отчета: ${error.message}`);
      }
    }

    // Итоговый отчет в консоли
    console.log('\n' + '='.repeat(70));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ КОМПЛЕКСНОГО ТЕСТИРОВАНИЯ');
    console.log('='.repeat(70));
    
    console.log(`\n⏰ Время выполнения: ${Math.round(testResults.duration / 1000)} секунд`);
    console.log(`📊 Всего тестов: ${testResults.totalTests}`);
    console.log(`✅ Прошло успешно: ${testResults.passedTests}`);
    console.log(`❌ Не прошло: ${testResults.failedTests}`);
    console.log(`📈 Успешность: ${Math.round(testResults.successRate)}%`);
    
    console.log(`\n🎯 Общий результат: ${testResults.overallSuccess ? '✅ УСПЕШНО' : '❌ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
    console.log(`\n📋 Детали по тестам:`);
    testResults.results.forEach((result, index) => {
      console.log(`  ${index + 1}. ${result.name}: ${result.success ? '✅ УСПЕШНО' : '❌ ОШИБКИ'}`);
      if (result.error) {
        console.log(`     Ошибка: ${result.error}`);
      }
    });

    console.log(`\n📋 Покрытие требований спецификации:`);
    console.log(`  ✅ Требование 1 (Современное отображение): Покрыто`);
    console.log(`  ✅ Требование 2 (Адаптация данных): Покрыто`);
    console.log(`  ✅ Требование 3 (Правильный порт и процесс): Покрыто`);
    console.log(`  ✅ Требование 4 (Сохранение функциональности): Покрыто`);

    console.log(`\n🔗 Следующие шаги:`);
    if (testResults.overallSuccess) {
      console.log(`  1. 🎉 Все тесты прошли успешно!`);
      console.log(`  2. 🚀 Система готова к использованию`);
      console.log(`  3. 📝 Переходите к задаче 6: Обновление документации`);
      console.log(`  4. 🧪 Протестируйте в браузере: http://localhost:3002`);
    } else {
      console.log(`  1. ⚠️ Исправьте найденные проблемы`);
      console.log(`  2. 🔄 Повторите тестирование`);
      console.log(`  3. 📚 Обратитесь к документации спецификации`);
      console.log(`  4. 🛠️ Проверьте детали в отдельных отчетах тестов`);
    }

    if (reportPath) {
      console.log(`\n📄 Откройте итоговый отчет: ${reportPath}`);
    }

    return testResults;

  } catch (error) {
    console.error(`\n❌ Критическая ошибка комплексного тестирования: ${error.message}`);
    testResults.duration = Date.now() - startTime;
    testResults.overallSuccess = false;
    return testResults;
  }
}

// Запуск всех тестов
if (require.main === module) {
  console.log('🚀 Запуск комплексного тестирования...');
  
  runAllComprehensiveTests().then(results => {
    if (results.overallSuccess) {
      console.log('\n🎉 КОМПЛЕКСНОЕ ТЕСТИРОВАНИЕ ЗАВЕРШЕНО УСПЕШНО!');
      console.log('✅ Все компоненты улучшения отображения узлов работают корректно');
      process.exit(0);
    } else {
      console.log('\n⚠️ КОМПЛЕКСНОЕ ТЕСТИРОВАНИЕ ЗАВЕРШЕНО С ПРОБЛЕМАМИ');
      console.log(`📊 Успешность: ${Math.round(results.successRate)}%`);
      process.exit(1);
    }
  }).catch(error => {
    console.error('\n❌ КРИТИЧЕСКАЯ ОШИБКА КОМПЛЕКСНОГО ТЕСТИРОВАНИЯ');
    console.error(error.message);
    process.exit(1);
  });
}

module.exports = { runAllComprehensiveTests, generateFinalReport };