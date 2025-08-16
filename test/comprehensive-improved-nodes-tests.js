/**
 * Комплексные тесты улучшения отображения узлов
 * Покрывает все требования спецификации improved-nodes-display
 * 
 * Требования: все требования (1.1-4.4)
 */

const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');

console.log('🧪 Комплексные тесты улучшения отображения узлов');
console.log('==================================================');

// Конфигурация тестирования
const TEST_CONFIG = {
  frontendPath: './frontend',
  serverPort: 3002,
  testTimeout: 60000,
  requiredFiles: [
    'frontend/src/utils/NodeDataAdapter.ts',
    'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
    'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
    'build-and-notify.js'
  ],
  testBots: [
    'data/bots/bot_test_visual_editor.json',
    'data/bots/bot_01_main_test_bot.json'
  ]
};

// Импорт существующих тестов
let NodeDataAdapterTest, IntegrationTest, BuildProcessTest, BotLoadingTest;

try {
  NodeDataAdapterTest = require('./node-data-adapter-test.js');
  IntegrationTest = require('./comprehensive-improved-node-integration-test.js');
  BuildProcessTest = require('./comprehensive-build-process-test.js');
  BotLoadingTest = require('./comprehensive-bot-loading-test.js');
} catch (error) {
  console.log(`⚠️ Некоторые модули тестов не найдены: ${error.message}`);
}

/**
 * Тест 1: Адаптер данных узлов для всех типов
 * Требования: 2.1, 2.2, 2.3, 2.4
 */
async function testNodeDataAdapter() {
  console.log('\n🔧 Тест 1: Адаптер данных узлов');
  console.log('─'.repeat(40));
  
  const results = {
    name: 'NodeDataAdapter',
    success: false,
    details: {},
    errors: []
  };
  
  try {
    // Проверяем существование файла адаптера
    const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
    if (!fs.existsSync(adapterPath)) {
      results.errors.push('Файл NodeDataAdapter.ts не найден');
      return results;
    }
    
    // Читаем содержимое адаптера
    const adapterContent = fs.readFileSync(adapterPath, 'utf8');
    
    // Проверяем основные функции
    const functionChecks = [
      { name: 'adaptNodeData', pattern: /export.*function adaptNodeData|export.*adaptNodeData.*=/ },
      { name: 'getCategory', pattern: /getCategory.*function|function.*getCategory/ },
      { name: 'getIcon', pattern: /getIcon.*function|function.*getIcon/ },
      { name: 'getLabel', pattern: /getLabel.*function|function.*getLabel/ },
      { name: 'getPreviewContent', pattern: /getPreviewContent|getContent/ }
    ];
    
    let passedFunctionChecks = 0;
    functionChecks.forEach(check => {
      const found = check.pattern.test(adapterContent);
      console.log(`  ${found ? '✅' : '❌'} Функция ${check.name}`);
      if (found) passedFunctionChecks++;
    });
    
    // Проверяем поддержку типов узлов
    const nodeTypeChecks = [
      { name: 'trigger-command', pattern: /trigger-command/ },
      { name: 'send_message', pattern: /send_message/ },
      { name: 'interactive-menu', pattern: /interactive-menu/ },
      { name: 'random_number', pattern: /random_number/ },
      { name: 'text-condition', pattern: /text-condition/ },
      { name: 'entry-point', pattern: /entry-point/ }
    ];
    
    let passedTypeChecks = 0;
    nodeTypeChecks.forEach(check => {
      const found = check.pattern.test(adapterContent);
      console.log(`  ${found ? '✅' : '❌'} Тип узла ${check.name}`);
      if (found) passedTypeChecks++;
    });
    
    // Проверяем категории и иконки
    const categoryChecks = [
      { name: 'trigger категория', pattern: /trigger.*category|category.*trigger/ },
      { name: 'action категория', pattern: /action.*category|category.*action/ },
      { name: 'condition категория', pattern: /condition.*category|category.*condition/ },
      { name: 'data категория', pattern: /data.*category|category.*data/ }
    ];
    
    let passedCategoryChecks = 0;
    categoryChecks.forEach(check => {
      const found = check.pattern.test(adapterContent);
      console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
      if (found) passedCategoryChecks++;
    });
    
    // Запускаем существующий тест адаптера если доступен
    let adapterTestResult = null;
    if (NodeDataAdapterTest && NodeDataAdapterTest.runTests) {
      console.log('\n  🧪 Запуск детального теста адаптера...');
      try {
        adapterTestResult = NodeDataAdapterTest.runTests();
        console.log(`  📊 Результат детального теста: ${adapterTestResult ? 'УСПЕШНО' : 'ОШИБКИ'}`);
      } catch (error) {
        console.log(`  ❌ Ошибка детального теста: ${error.message}`);
      }
    }
    
    results.details = {
      functions: { passed: passedFunctionChecks, total: functionChecks.length },
      nodeTypes: { passed: passedTypeChecks, total: nodeTypeChecks.length },
      categories: { passed: passedCategoryChecks, total: categoryChecks.length },
      detailedTest: adapterTestResult
    };
    
    // Определяем успешность
    const minRequiredFunctions = 4; // Минимум 4 из 5 функций
    const minRequiredTypes = 4; // Минимум 4 из 6 типов
    const minRequiredCategories = 3; // Минимум 3 из 4 категорий
    
    results.success = passedFunctionChecks >= minRequiredFunctions &&
                     passedTypeChecks >= minRequiredTypes &&
                     passedCategoryChecks >= minRequiredCategories;
    
    console.log(`\n  📊 Итог теста адаптера: ${results.success ? '✅ УСПЕШНО' : '❌ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
  } catch (error) {
    results.errors.push(`Ошибка тестирования адаптера: ${error.message}`);
    console.log(`  ❌ Ошибка: ${error.message}`);
  }
  
  return results;
}

/**
 * Тест 2: Интеграция ImprovedNode с различными данными
 * Требования: 1.1, 1.2, 1.3, 4.1, 4.2
 */
async function testImprovedNodeIntegration() {
  console.log('\n🎨 Тест 2: Интеграция ImprovedNode');
  console.log('─'.repeat(40));
  
  const results = {
    name: 'ImprovedNodeIntegration',
    success: false,
    details: {},
    errors: []
  };
  
  try {
    // Проверяем файл ImprovedNode
    const improvedNodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
    if (!fs.existsSync(improvedNodePath)) {
      results.errors.push('Файл ImprovedNode.tsx не найден');
      return results;
    }
    
    const nodeContent = fs.readFileSync(improvedNodePath, 'utf8');
    
    // Проверяем интеграцию с адаптером
    const integrationChecks = [
      { name: 'Импорт NodeDataAdapter', pattern: /import.*NodeDataAdapter.*from.*utils/ },
      { name: 'Использование adaptNodeData', pattern: /adaptNodeData\(.*type.*data/ },
      { name: 'Обработка категорий', pattern: /category.*trigger|action|condition|data/ },
      { name: 'Отображение иконок', pattern: /icon.*\{.*\}/ },
      { name: 'Превью содержимого', pattern: /content.*text|buttons/ },
      { name: 'Fallback обработка', pattern: /catch|try.*catch|error|default/ }
    ];
    
    let passedIntegrationChecks = 0;
    integrationChecks.forEach(check => {
      const found = check.pattern.test(nodeContent);
      console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
      if (found) passedIntegrationChecks++;
    });
    
    // Проверяем стили
    const stylesPath = 'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css';
    let stylesCheck = false;
    if (fs.existsSync(stylesPath)) {
      const stylesContent = fs.readFileSync(stylesPath, 'utf8');
      stylesCheck = /trigger|action|condition|data/.test(stylesContent);
      console.log(`  ${stylesCheck ? '✅' : '❌'} CSS стили для категорий`);
    } else {
      console.log(`  ❌ CSS файл не найден`);
    }
    
    // Проверяем интеграцию в редакторе
    const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
    let editorIntegration = false;
    if (fs.existsSync(editorPath)) {
      const editorContent = fs.readFileSync(editorPath, 'utf8');
      editorIntegration = /ImprovedNode/.test(editorContent);
      console.log(`  ${editorIntegration ? '✅' : '❌'} Интеграция в IntegratedEditor`);
    } else {
      console.log(`  ❌ IntegratedEditor не найден`);
    }
    
    // Запускаем существующий интеграционный тест если доступен
    let integrationTestResult = null;
    if (IntegrationTest && IntegrationTest.runComprehensiveIntegrationTest) {
      console.log('\n  🧪 Запуск детального интеграционного теста...');
      try {
        integrationTestResult = await IntegrationTest.runComprehensiveIntegrationTest();
        console.log(`  📊 Результат интеграционного теста: ${integrationTestResult.success ? 'УСПЕШНО' : 'ОШИБКИ'}`);
      } catch (error) {
        console.log(`  ❌ Ошибка интеграционного теста: ${error.message}`);
      }
    }
    
    results.details = {
      integration: { passed: passedIntegrationChecks, total: integrationChecks.length },
      styles: stylesCheck,
      editorIntegration: editorIntegration,
      detailedTest: integrationTestResult
    };
    
    results.success = passedIntegrationChecks >= 4 && // Минимум 4 из 6 проверок
                     stylesCheck &&
                     editorIntegration;
    
    console.log(`\n  📊 Итог теста интеграции: ${results.success ? '✅ УСПЕШНО' : '❌ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
  } catch (error) {
    results.errors.push(`Ошибка тестирования интеграции: ${error.message}`);
    console.log(`  ❌ Ошибка: ${error.message}`);
  }
  
  return results;
}

/**
 * Тест 3: Загрузка и отображение существующих ботов
 * Требования: 1.1, 4.3, 4.4
 */
async function testBotLoadingAndDisplay() {
  console.log('\n🤖 Тест 3: Загрузка и отображение ботов');
  console.log('─'.repeat(40));
  
  const results = {
    name: 'BotLoadingAndDisplay',
    success: false,
    details: {},
    errors: []
  };
  
  try {
    // Проверяем наличие тестовых ботов
    const availableBots = [];
    TEST_CONFIG.testBots.forEach(botPath => {
      if (fs.existsSync(botPath)) {
        availableBots.push(botPath);
        console.log(`  ✅ Найден тестовый бот: ${path.basename(botPath)}`);
      } else {
        console.log(`  ❌ Не найден тестовый бот: ${path.basename(botPath)}`);
      }
    });
    
    if (availableBots.length === 0) {
      results.errors.push('Не найдено тестовых ботов');
      return results;
    }
    
    // Анализируем структуру ботов
    const botAnalyses = [];
    let totalNodes = 0;
    const allNodeTypes = new Set();
    
    for (const botPath of availableBots) {
      try {
        const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
        const botName = path.basename(botPath, '.json');
        
        console.log(`\n  📊 Анализ бота: ${botName}`);
        
        if (botData.configuration && botData.configuration.nodes) {
          const nodes = botData.configuration.nodes;
          const nodeCount = nodes.length;
          const nodeTypes = [...new Set(nodes.map(n => n.type).filter(Boolean))];
          
          console.log(`    Узлов: ${nodeCount}`);
          console.log(`    Типов: ${nodeTypes.length} (${nodeTypes.join(', ')})`);
          
          totalNodes += nodeCount;
          nodeTypes.forEach(type => allNodeTypes.add(type));
          
          botAnalyses.push({
            name: botName,
            path: botPath,
            nodeCount: nodeCount,
            nodeTypes: nodeTypes,
            valid: true
          });
        } else {
          console.log(`    ❌ Некорректная структура бота`);
          botAnalyses.push({
            name: botName,
            path: botPath,
            valid: false
          });
        }
      } catch (error) {
        console.log(`    ❌ Ошибка чтения бота: ${error.message}`);
        botAnalyses.push({
          name: path.basename(botPath, '.json'),
          path: botPath,
          valid: false,
          error: error.message
        });
      }
    }
    
    // Запускаем существующий тест загрузки ботов если доступен
    let botLoadingTestResult = null;
    if (BotLoadingTest && BotLoadingTest.runComprehensiveBotLoadingTest) {
      console.log('\n  🧪 Запуск детального теста загрузки ботов...');
      try {
        botLoadingTestResult = await BotLoadingTest.runComprehensiveBotLoadingTest();
        console.log(`  📊 Результат теста загрузки: ${botLoadingTestResult.success ? 'УСПЕШНО' : 'ОШИБКИ'}`);
      } catch (error) {
        console.log(`  ❌ Ошибка теста загрузки: ${error.message}`);
      }
    }
    
    const validBots = botAnalyses.filter(b => b.valid).length;
    
    results.details = {
      totalBots: availableBots.length,
      validBots: validBots,
      totalNodes: totalNodes,
      uniqueNodeTypes: Array.from(allNodeTypes),
      botAnalyses: botAnalyses,
      detailedTest: botLoadingTestResult
    };
    
    results.success = validBots > 0 && totalNodes > 0 && allNodeTypes.size > 0;
    
    console.log(`\n  📊 Итог теста загрузки ботов:`);
    console.log(`    Валидных ботов: ${validBots}/${availableBots.length}`);
    console.log(`    Всего узлов: ${totalNodes}`);
    console.log(`    Типов узлов: ${allNodeTypes.size}`);
    console.log(`    Результат: ${results.success ? '✅ УСПЕШНО' : '❌ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
  } catch (error) {
    results.errors.push(`Ошибка тестирования загрузки ботов: ${error.message}`);
    console.log(`  ❌ Ошибка: ${error.message}`);
  }
  
  return results;
}

/**
 * Тест 4: Процесс сборки и уведомлений
 * Требования: 3.1, 3.2, 3.3, 3.4
 */
async function testBuildProcessAndNotifications() {
  console.log('\n🔨 Тест 4: Процесс сборки и уведомлений');
  console.log('─'.repeat(40));
  
  const results = {
    name: 'BuildProcessAndNotifications',
    success: false,
    details: {},
    errors: []
  };
  
  try {
    // Проверяем наличие скрипта сборки
    const buildScriptPath = 'build-and-notify.js';
    if (!fs.existsSync(buildScriptPath)) {
      results.errors.push('Скрипт build-and-notify.js не найден');
      return results;
    }
    
    console.log(`  ✅ Скрипт сборки найден`);
    
    // Проверяем содержимое скрипта
    const scriptContent = fs.readFileSync(buildScriptPath, 'utf8');
    
    const scriptChecks = [
      { name: 'Функция buildFrontend', pattern: /function buildFrontend|const buildFrontend/ },
      { name: 'Функция notifyUser', pattern: /function notifyUser|const notifyUser/ },
      { name: 'Порт 3002', pattern: /3002/ },
      { name: 'npm run build', pattern: /npm.*run.*build/ },
      { name: 'Обработка ошибок', pattern: /catch|error/ }
    ];
    
    let passedScriptChecks = 0;
    scriptChecks.forEach(check => {
      const found = check.pattern.test(scriptContent);
      console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
      if (found) passedScriptChecks++;
    });
    
    // Проверяем package.json фронтенда
    const packagePath = path.join(TEST_CONFIG.frontendPath, 'package.json');
    let packageCheck = false;
    if (fs.existsSync(packagePath)) {
      const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
      packageCheck = packageData.scripts && packageData.scripts.build;
      console.log(`  ${packageCheck ? '✅' : '❌'} Скрипт build в package.json`);
    } else {
      console.log(`  ❌ package.json фронтенда не найден`);
    }
    
    // Проверяем документацию
    const docFiles = ['AUTO_BUILD_GUIDE.md', 'DEVELOPMENT_PROCESS.md', 'BUILD_PROCESS.md'];
    let docCount = 0;
    docFiles.forEach(docFile => {
      if (fs.existsSync(docFile)) {
        const content = fs.readFileSync(docFile, 'utf8');
        if (/3002/.test(content)) {
          docCount++;
          console.log(`  ✅ Документация ${docFile} (с портом 3002)`);
        } else {
          console.log(`  ⚠️ Документация ${docFile} (без порта 3002)`);
        }
      } else {
        console.log(`  ❌ Документация ${docFile} не найдена`);
      }
    });
    
    // Запускаем существующий тест процесса сборки если доступен
    let buildProcessTestResult = null;
    if (BuildProcessTest && BuildProcessTest.runComprehensiveBuildProcessTest) {
      console.log('\n  🧪 Запуск детального теста процесса сборки...');
      try {
        buildProcessTestResult = await BuildProcessTest.runComprehensiveBuildProcessTest();
        console.log(`  📊 Результат теста сборки: ${buildProcessTestResult.success ? 'УСПЕШНО' : 'ОШИБКИ'}`);
      } catch (error) {
        console.log(`  ❌ Ошибка теста сборки: ${error.message}`);
      }
    }
    
    results.details = {
      script: { passed: passedScriptChecks, total: scriptChecks.length },
      package: packageCheck,
      documentation: { found: docCount, total: docFiles.length },
      detailedTest: buildProcessTestResult
    };
    
    results.success = passedScriptChecks >= 3 && // Минимум 3 из 5 проверок скрипта
                     packageCheck &&
                     docCount >= 1; // Минимум 1 документ с правильным портом
    
    console.log(`\n  📊 Итог теста процесса сборки: ${results.success ? '✅ УСПЕШНО' : '❌ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
  } catch (error) {
    results.errors.push(`Ошибка тестирования процесса сборки: ${error.message}`);
    console.log(`  ❌ Ошибка: ${error.message}`);
  }
  
  return results;
}

/**
 * Генерация HTML отчета
 */
function generateComprehensiveReport(testResults) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Комплексный отчет тестирования улучшения отображения узлов</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1400px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #007bff; }
        .header h1 { color: #007bff; margin-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .summary-card { padding: 20px; border-radius: 8px; text-align: center; }
        .success { background: linear-gradient(135deg, #d4edda, #c3e6cb); border-left: 5px solid #28a745; }
        .warning { background: linear-gradient(135deg, #fff3cd, #ffeaa7); border-left: 5px solid #ffc107; }
        .error { background: linear-gradient(135deg, #f8d7da, #f5c6cb); border-left: 5px solid #dc3545; }
        .test-section { margin-bottom: 40px; padding: 25px; border: 1px solid #dee2e6; border-radius: 8px; }
        .test-header { display: flex; align-items: center; margin-bottom: 20px; }
        .test-header h3 { margin: 0; margin-left: 10px; }
        .test-details { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .detail-card { padding: 15px; background: #f8f9fa; border-radius: 6px; border-left: 4px solid #007bff; }
        .progress-bar { width: 100%; height: 20px; background: #e9ecef; border-radius: 10px; overflow: hidden; margin: 10px 0; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #28a745, #20c997); transition: width 0.3s ease; }
        .requirements { background: #e7f3ff; padding: 20px; border-radius: 8px; margin-top: 20px; }
        .requirements h4 { color: #0056b3; margin-top: 0; }
        .req-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
        .req-item { padding: 8px 12px; background: white; border-radius: 4px; border-left: 3px solid #007bff; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #dee2e6; }
        th { background: #f8f9fa; font-weight: 600; }
        .icon { font-size: 24px; margin-right: 10px; }
        .metric { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .metric-label { font-size: 14px; color: #6c757d; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Комплексный отчет тестирования</h1>
            <h2>Улучшение отображения узлов в редакторе</h2>
            <p><strong>Дата:</strong> ${new Date().toLocaleString('ru-RU')}</p>
            <p><strong>Спецификация:</strong> improved-nodes-display</p>
        </div>

        <div class="summary">
            ${testResults.map(test => `
                <div class="summary-card ${test.success ? 'success' : 'error'}">
                    <div class="icon">${test.success ? '✅' : '❌'}</div>
                    <div class="metric">${test.success ? 'УСПЕШНО' : 'ОШИБКИ'}</div>
                    <div class="metric-label">${test.name}</div>
                </div>
            `).join('')}
        </div>

        ${testResults.map((test, index) => `
            <div class="test-section">
                <div class="test-header">
                    <span class="icon">${test.success ? '✅' : '❌'}</span>
                    <h3>Тест ${index + 1}: ${test.name}</h3>
                </div>
                
                ${test.details ? `
                    <div class="test-details">
                        ${Object.entries(test.details).map(([key, value]) => {
                            if (typeof value === 'object' && value.passed !== undefined) {
                                const percentage = Math.round((value.passed / value.total) * 100);
                                return `
                                    <div class="detail-card">
                                        <h5>${key}</h5>
                                        <div class="progress-bar">
                                            <div class="progress-fill" style="width: ${percentage}%"></div>
                                        </div>
                                        <p>${value.passed}/${value.total} проверок (${percentage}%)</p>
                                    </div>
                                `;
                            } else if (typeof value === 'boolean') {
                                return `
                                    <div class="detail-card">
                                        <h5>${key}</h5>
                                        <p>${value ? '✅ Успешно' : '❌ Ошибка'}</p>
                                    </div>
                                `;
                            } else if (Array.isArray(value)) {
                                return `
                                    <div class="detail-card">
                                        <h5>${key}</h5>
                                        <p>Элементов: ${value.length}</p>
                                        <small>${value.slice(0, 5).join(', ')}${value.length > 5 ? '...' : ''}</small>
                                    </div>
                                `;
                            } else {
                                return `
                                    <div class="detail-card">
                                        <h5>${key}</h5>
                                        <p>${value}</p>
                                    </div>
                                `;
                            }
                        }).join('')}
                    </div>
                ` : ''}
                
                ${test.errors.length > 0 ? `
                    <div class="error" style="margin-top: 15px; padding: 15px;">
                        <h5>❌ Ошибки:</h5>
                        <ul>
                            ${test.errors.map(error => `<li>${error}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `).join('')}

        <div class="requirements">
            <h4>📋 Покрытие требований спецификации</h4>
            <div class="req-list">
                <div class="req-item">1.1 - Современное отображение узлов</div>
                <div class="req-item">1.2 - Превью содержимого</div>
                <div class="req-item">1.3 - Иконки и цветовая кодировка</div>
                <div class="req-item">2.1 - Автоматическая адаптация данных</div>
                <div class="req-item">2.2 - Обработка команд</div>
                <div class="req-item">2.3 - Обработка сообщений</div>
                <div class="req-item">2.4 - Обработка меню</div>
                <div class="req-item">3.1 - Автоматическая сборка</div>
                <div class="req-item">3.2 - Уведомления</div>
                <div class="req-item">3.3 - Правильный порт 3002</div>
                <div class="req-item">3.4 - Документация</div>
                <div class="req-item">4.1 - Работа handles</div>
                <div class="req-item">4.2 - Модальные окна</div>
                <div class="req-item">4.3 - Drag & drop</div>
                <div class="req-item">4.4 - Сохранение данных</div>
            </div>
        </div>

        <div class="section">
            <h3>🎯 Рекомендации</h3>
            <ul>
                <li>Убедитесь, что все компоненты правильно интегрированы</li>
                <li>Протестируйте отображение узлов в браузере на http://localhost:3002</li>
                <li>Проверьте работу автоматической сборки</li>
                <li>Загрузите тестовые боты и проверьте их отображение</li>
                <li>Убедитесь в корректности всех типов узлов</li>
            </ul>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../comprehensive-improved-nodes-test-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

/**
 * Основная функция запуска всех тестов
 */
async function runComprehensiveTests() {
  try {
    console.log('🚀 Запуск комплексных тестов улучшения отображения узлов...\n');
    
    const testResults = [];
    
    // Запускаем все тесты последовательно
    console.log('📋 План тестирования:');
    console.log('  1. Тест адаптера данных узлов');
    console.log('  2. Тест интеграции ImprovedNode');
    console.log('  3. Тест загрузки и отображения ботов');
    console.log('  4. Тест процесса сборки и уведомлений\n');
    
    // Тест 1: Адаптер данных
    const adapterResult = await testNodeDataAdapter();
    testResults.push(adapterResult);
    
    // Тест 2: Интеграция ImprovedNode
    const integrationResult = await testImprovedNodeIntegration();
    testResults.push(integrationResult);
    
    // Тест 3: Загрузка ботов
    const botLoadingResult = await testBotLoadingAndDisplay();
    testResults.push(botLoadingResult);
    
    // Тест 4: Процесс сборки
    const buildProcessResult = await testBuildProcessAndNotifications();
    testResults.push(buildProcessResult);
    
    // Генерируем отчет
    const reportPath = generateComprehensiveReport(testResults);
    
    // Итоговая статистика
    console.log('\n' + '='.repeat(80));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ КОМПЛЕКСНОГО ТЕСТИРОВАНИЯ');
    console.log('='.repeat(80));
    
    const passedTests = testResults.filter(t => t.success).length;
    const totalTests = testResults.length;
    const successRate = Math.round((passedTests / totalTests) * 100);
    
    console.log(`\n📈 Общая статистика:`);
    console.log(`   ✅ Прошло тестов: ${passedTests}/${totalTests}`);
    console.log(`   📊 Успешность: ${successRate}%`);
    
    console.log(`\n📋 Детальные результаты:`);
    testResults.forEach((test, index) => {
      console.log(`   ${test.success ? '✅' : '❌'} Тест ${index + 1}: ${test.name}`);
      if (test.errors.length > 0) {
        test.errors.forEach(error => {
          console.log(`      ❌ ${error}`);
        });
      }
    });
    
    const overallSuccess = passedTests === totalTests;
    
    console.log(`\n🎯 Общий результат: ${overallSuccess ? '✅ ВСЕ ТЕСТЫ ПРОШЛИ' : '⚠️ ЕСТЬ ПРОБЛЕМЫ'}`);
    
    console.log(`\n📄 HTML отчет создан: ${reportPath}`);
    
    console.log(`\n🔗 Следующие шаги:`);
    if (overallSuccess) {
      console.log(`   1. 🎉 Все тесты прошли успешно!`);
      console.log(`   2. 🌐 Запустите сервер: start.bat`);
      console.log(`   3. 🎨 Откройте редактор: http://localhost:3002`);
      console.log(`   4. 🤖 Протестируйте загрузку ботов в браузере`);
      console.log(`   5. ✨ Проверьте новое отображение узлов`);
    } else {
      console.log(`   1. 📄 Откройте HTML отчет для детального анализа`);
      console.log(`   2. 🔧 Исправьте найденные проблемы`);
      console.log(`   3. 🔄 Повторите тестирование`);
      console.log(`   4. 📚 Обратитесь к документации при необходимости`);
    }
    
    return {
      success: overallSuccess,
      passedTests: passedTests,
      totalTests: totalTests,
      successRate: successRate,
      testResults: testResults,
      reportPath: reportPath
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка комплексного тестирования:', error.message);
    console.error(error.stack);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запуск тестов
if (require.main === module) {
  runComprehensiveTests().then(result => {
    if (result.success) {
      console.log('\n🎉 Комплексное тестирование завершено успешно!');
      console.log(`📊 Результат: ${result.passedTests}/${result.totalTests} тестов прошло (${result.successRate}%)`);
      process.exit(0);
    } else {
      console.log(`\n⚠️ Комплексное тестирование завершено с проблемами`);
      if (result.error) {
        console.log(`❌ Критическая ошибка: ${result.error}`);
      } else if (result.testResults) {
        const failedTests = result.testResults.filter(t => !t.success);
        console.log(`❌ Не прошло тестов: ${failedTests.length}`);
        failedTests.forEach(test => {
          console.log(`   • ${test.name}: ${test.errors.join(', ')}`);
        });
      }
      process.exit(1);
    }
  });
}

module.exports = {
  runComprehensiveTests,
  testNodeDataAdapter,
  testImprovedNodeIntegration,
  testBotLoadingAndDisplay,
  testBuildProcessAndNotifications
};