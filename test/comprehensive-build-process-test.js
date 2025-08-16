/**
 * Комплексный тест процесса сборки и уведомлений
 * Проверяет автоматизированный процесс сборки фронтенда
 * 
 * Требования: 3.1, 3.2, 3.3, 3.4
 */

const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');

console.log('🧪 Комплексный тест процесса сборки и уведомлений');
console.log('==================================================');

// Конфигурация тестирования
const TEST_CONFIG = {
  frontendPath: './frontend',
  buildScript: 'build-and-notify.js',
  serverPort: 3002,
  testTimeout: 60000, // 60 секунд
  watchTestDuration: 10000 // 10 секунд для теста отслеживания
};

// Функция проверки наличия необходимых файлов
function checkRequiredFiles() {
  console.log('\n📁 Проверка необходимых файлов:');
  
  const requiredFiles = [
    'build-and-notify.js',
    'frontend/package.json',
    'frontend/src',
    'AUTO_BUILD_GUIDE.md',
    'DEVELOPMENT_PROCESS.md'
  ];
  
  const results = [];
  
  requiredFiles.forEach(file => {
    const exists = fs.existsSync(file);
    console.log(`${exists ? '✅' : '❌'} ${file}`);
    results.push({ file, exists });
  });
  
  return results;
}

// Функция проверки содержимого build-and-notify.js
function checkBuildScriptContent() {
  console.log('\n🔍 Проверка содержимого скрипта сборки:');
  
  try {
    const scriptContent = fs.readFileSync('build-and-notify.js', 'utf8');
    
    const checks = [
      { name: 'Функция buildFrontend', pattern: /function buildFrontend|const buildFrontend/ },
      { name: 'Функция checkServerStatus', pattern: /function checkServerStatus|const checkServerStatus/ },
      { name: 'Функция notifyUser', pattern: /function notifyUser|const notifyUser/ },
      { name: 'Функция watchForChanges', pattern: /function watchForChanges|const watchForChanges/ },
      { name: 'Использование порта 3002', pattern: /3002/ },
      { name: 'Обработка npm run build', pattern: /npm.*run.*build/ },
      { name: 'Отслеживание файлов', pattern: /watch|chokidar/ },
      { name: 'Обработка ошибок', pattern: /catch|error/ }
    ];
    
    let passedChecks = 0;
    
    checks.forEach(check => {
      const found = check.pattern.test(scriptContent);
      console.log(`${found ? '✅' : '❌'} ${check.name}`);
      if (found) passedChecks++;
    });
    
    return {
      totalChecks: checks.length,
      passedChecks: passedChecks,
      success: passedChecks === checks.length
    };
    
  } catch (error) {
    console.log(`❌ Ошибка чтения скрипта: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Функция проверки package.json фронтенда
function checkFrontendPackageJson() {
  console.log('\n📦 Проверка package.json фронтенда:');
  
  try {
    const packagePath = path.join(TEST_CONFIG.frontendPath, 'package.json');
    const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    const checks = [
      { name: 'Скрипт build существует', test: () => packageData.scripts && packageData.scripts.build },
      { name: 'Зависимости определены', test: () => packageData.dependencies || packageData.devDependencies },
      { name: 'Название проекта', test: () => packageData.name },
      { name: 'Версия определена', test: () => packageData.version }
    ];
    
    let passedChecks = 0;
    
    checks.forEach(check => {
      const passed = check.test();
      console.log(`${passed ? '✅' : '❌'} ${check.name}`);
      if (passed) passedChecks++;
    });
    
    console.log(`\n📊 Информация о проекте:`);
    console.log(`   Название: ${packageData.name || 'не указано'}`);
    console.log(`   Версия: ${packageData.version || 'не указана'}`);
    console.log(`   Скрипт сборки: ${packageData.scripts?.build || 'не найден'}`);
    
    return {
      totalChecks: checks.length,
      passedChecks: passedChecks,
      success: passedChecks === checks.length,
      packageData: packageData
    };
    
  } catch (error) {
    console.log(`❌ Ошибка чтения package.json: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Функция тестирования одноразовой сборки
function testSingleBuild() {
  console.log('\n🔨 Тест одноразовой сборки:');
  
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const buildProcess = spawn('node', ['build-and-notify.js'], {
      stdio: 'pipe',
      shell: true
    });
    
    let output = '';
    let errorOutput = '';
    let buildCompleted = false;
    
    buildProcess.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      console.log(`  📝 ${text.trim()}`);
      
      // Проверяем ключевые сообщения
      if (text.includes('Сборка успешна') || text.includes('✅')) {
        buildCompleted = true;
      }
    });
    
    buildProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
      console.log(`  ❌ ${data.toString().trim()}`);
    });
    
    buildProcess.on('close', (code) => {
      const duration = Date.now() - startTime;
      
      console.log(`\n  ⏱️ Сборка завершена за ${duration}мс с кодом ${code}`);
      
      const result = {
        success: code === 0 && buildCompleted,
        duration: duration,
        output: output,
        errorOutput: errorOutput,
        exitCode: code
      };
      
      // Анализируем вывод
      const outputChecks = [
        { name: 'Запуск сборки фронтенда', pattern: /сборки фронтенда|building|build/ },
        { name: 'Уведомление пользователя', pattern: /Уведомление|notification/ },
        { name: 'Инструкции по перезапуску', pattern: /перезапуск|restart|start\.bat/ },
        { name: 'Правильный порт 3002', pattern: /3002/ }
      ];
      
      let passedOutputChecks = 0;
      outputChecks.forEach(check => {
        const found = check.pattern.test(output.toLowerCase());
        console.log(`  ${found ? '✅' : '❌'} ${check.name}`);
        if (found) passedOutputChecks++;
      });
      
      result.outputChecks = {
        total: outputChecks.length,
        passed: passedOutputChecks
      };
      
      resolve(result);
    });
    
    // Таймаут для предотвращения зависания
    setTimeout(() => {
      if (!buildCompleted) {
        console.log('  ⏰ Таймаут сборки, завершаем процесс');
        buildProcess.kill();
        resolve({
          success: false,
          error: 'Timeout',
          duration: Date.now() - startTime
        });
      }
    }, TEST_CONFIG.testTimeout);
  });
}

// Функция проверки статуса сервера
function checkServerStatus() {
  console.log('\n🌐 Проверка статуса сервера:');
  
  return new Promise((resolve) => {
    exec(`netstat -an | findstr :${TEST_CONFIG.serverPort}`, (error, stdout, stderr) => {
      const isRunning = stdout.includes(`:${TEST_CONFIG.serverPort}`);
      
      console.log(`  ${isRunning ? '✅' : '❌'} Сервер на порту ${TEST_CONFIG.serverPort}: ${isRunning ? 'запущен' : 'не запущен'}`);
      
      if (isRunning) {
        console.log(`  📊 Детали подключения:`);
        const lines = stdout.split('\n').filter(line => line.includes(`:${TEST_CONFIG.serverPort}`));
        lines.forEach(line => {
          console.log(`    ${line.trim()}`);
        });
      }
      
      resolve({
        isRunning: isRunning,
        details: stdout
      });
    });
  });
}

// Функция тестирования документации
function testDocumentation() {
  console.log('\n📚 Проверка документации:');
  
  const docFiles = [
    'AUTO_BUILD_GUIDE.md',
    'DEVELOPMENT_PROCESS.md',
    'BUILD_PROCESS.md',
    'RESTART_INSTRUCTIONS.md'
  ];
  
  const results = [];
  
  docFiles.forEach(docFile => {
    try {
      if (fs.existsSync(docFile)) {
        const content = fs.readFileSync(docFile, 'utf8');
        
        const checks = [
          { name: 'Содержит порт 3002', pattern: /3002/ },
          { name: 'Содержит команды запуска', pattern: /start\.bat|node.*server|npm.*run/ },
          { name: 'Содержит инструкции', pattern: /инструкц|instruction|guide/ },
          { name: 'Содержит примеры', pattern: /пример|example|```/ }
        ];
        
        let passedChecks = 0;
        checks.forEach(check => {
          if (check.pattern.test(content.toLowerCase())) {
            passedChecks++;
          }
        });
        
        console.log(`  ✅ ${docFile}: ${passedChecks}/${checks.length} проверок`);
        results.push({
          file: docFile,
          exists: true,
          passed: passedChecks,
          total: checks.length
        });
        
      } else {
        console.log(`  ❌ ${docFile}: файл не найден`);
        results.push({
          file: docFile,
          exists: false,
          passed: 0,
          total: 0
        });
      }
    } catch (error) {
      console.log(`  ❌ ${docFile}: ошибка чтения - ${error.message}`);
      results.push({
        file: docFile,
        exists: false,
        error: error.message
      });
    }
  });
  
  return results;
}

// Функция создания HTML отчета
function generateTestReport(results) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Отчет тестирования процесса сборки</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e5e5e5; }
        .section { margin-bottom: 30px; padding: 20px; border: 1px solid #ddd; border-radius: 6px; }
        .success { background-color: #d4edda; border-color: #c3e6cb; }
        .warning { background-color: #fff3cd; border-color: #ffeaa7; }
        .error { background-color: #f8d7da; border-color: #f5c6cb; }
        .test-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .test-card { padding: 15px; border: 1px solid #ddd; border-radius: 6px; background: #fafafa; }
        .test-result { font-weight: bold; margin-bottom: 10px; }
        .test-details { font-size: 14px; color: #6c757d; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f8f9fa; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Отчет тестирования процесса сборки</h1>
            <p>Дата: ${new Date().toLocaleString('ru-RU')}</p>
        </div>

        <div class="test-grid">
            <div class="test-card">
                <div class="test-result ${results.fileCheck?.success ? 'success' : 'error'}">
                    📁 Проверка файлов: ${results.fileCheck?.success ? 'УСПЕШНО' : 'ОШИБКИ'}
                </div>
                <div class="test-details">
                    Проверено наличие всех необходимых файлов для процесса сборки
                </div>
            </div>

            <div class="test-card">
                <div class="test-result ${results.scriptCheck?.success ? 'success' : 'error'}">
                    🔍 Скрипт сборки: ${results.scriptCheck?.success ? 'ВАЛИДНЫЙ' : 'ПРОБЛЕМЫ'}
                </div>
                <div class="test-details">
                    ${results.scriptCheck?.passedChecks || 0}/${results.scriptCheck?.totalChecks || 0} проверок прошло
                </div>
            </div>

            <div class="test-card">
                <div class="test-result ${results.packageCheck?.success ? 'success' : 'error'}">
                    📦 Package.json: ${results.packageCheck?.success ? 'КОРРЕКТНЫЙ' : 'ПРОБЛЕМЫ'}
                </div>
                <div class="test-details">
                    ${results.packageCheck?.passedChecks || 0}/${results.packageCheck?.totalChecks || 0} проверок прошло
                </div>
            </div>

            <div class="test-card">
                <div class="test-result ${results.buildTest?.success ? 'success' : 'error'}">
                    🔨 Тест сборки: ${results.buildTest?.success ? 'УСПЕШНО' : 'ОШИБКИ'}
                </div>
                <div class="test-details">
                    Время сборки: ${results.buildTest?.duration || 0}мс<br>
                    Код завершения: ${results.buildTest?.exitCode || 'N/A'}
                </div>
            </div>

            <div class="test-card">
                <div class="test-result ${results.serverCheck?.isRunning ? 'success' : 'warning'}">
                    🌐 Сервер: ${results.serverCheck?.isRunning ? 'ЗАПУЩЕН' : 'НЕ ЗАПУЩЕН'}
                </div>
                <div class="test-details">
                    Порт ${TEST_CONFIG.serverPort}: ${results.serverCheck?.isRunning ? 'активен' : 'свободен'}
                </div>
            </div>

            <div class="test-card">
                <div class="test-result">
                    📚 Документация: ${results.docTest ? 'ПРОВЕРЕНА' : 'НЕ ПРОВЕРЕНА'}
                </div>
                <div class="test-details">
                    ${results.docTest ? results.docTest.filter(d => d.exists).length : 0} файлов найдено
                </div>
            </div>
        </div>

        <div class="section">
            <h2>💡 Рекомендации</h2>
            <ul>
                <li>Убедитесь, что все необходимые файлы существуют</li>
                <li>Проверьте корректность скрипта build-and-notify.js</li>
                <li>Убедитесь в наличии скрипта build в package.json</li>
                <li>Протестируйте процесс сборки вручную</li>
                <li>Проверьте документацию на актуальность</li>
            </ul>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../test-build-process-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

// Основная функция тестирования
async function runComprehensiveBuildProcessTest() {
  try {
    console.log('🚀 Начало комплексного тестирования процесса сборки...\n');
    
    const results = {};
    
    // 1. Проверяем файлы
    const fileCheckResults = checkRequiredFiles();
    results.fileCheck = {
      success: fileCheckResults.every(r => r.exists),
      results: fileCheckResults
    };
    
    // 2. Проверяем скрипт сборки
    results.scriptCheck = checkBuildScriptContent();
    
    // 3. Проверяем package.json
    results.packageCheck = checkFrontendPackageJson();
    
    // 4. Тестируем сборку
    if (results.scriptCheck.success && results.packageCheck.success) {
      console.log('\n🔨 Запуск теста сборки (это может занять время)...');
      results.buildTest = await testSingleBuild();
    } else {
      console.log('\n⏭️ Пропускаем тест сборки из-за проблем с файлами');
      results.buildTest = { success: false, error: 'Пропущен из-за проблем с файлами' };
    }
    
    // 5. Проверяем статус сервера
    results.serverCheck = await checkServerStatus();
    
    // 6. Проверяем документацию
    results.docTest = testDocumentation();
    
    // Генерируем HTML отчет
    const reportPath = generateTestReport(results);
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ ТЕСТИРОВАНИЯ ПРОЦЕССА СБОРКИ');
    console.log('='.repeat(60));
    
    console.log(`\n📁 Проверка файлов: ${results.fileCheck.success ? '✅ УСПЕШНО' : '❌ ОШИБКИ'}`);
    console.log(`🔍 Скрипт сборки: ${results.scriptCheck.success ? '✅ ВАЛИДНЫЙ' : '❌ ПРОБЛЕМЫ'}`);
    console.log(`📦 Package.json: ${results.packageCheck.success ? '✅ КОРРЕКТНЫЙ' : '❌ ПРОБЛЕМЫ'}`);
    console.log(`🔨 Тест сборки: ${results.buildTest.success ? '✅ УСПЕШНО' : '❌ ОШИБКИ'}`);
    console.log(`🌐 Сервер: ${results.serverCheck.isRunning ? '✅ ЗАПУЩЕН' : '⚠️ НЕ ЗАПУЩЕН'}`);
    console.log(`📚 Документация: ${results.docTest.every(d => d.exists) ? '✅ ПОЛНАЯ' : '⚠️ НЕПОЛНАЯ'}`);
    
    const overallSuccess = results.fileCheck.success && 
                          results.scriptCheck.success && 
                          results.packageCheck.success && 
                          results.buildTest.success;
    
    console.log(`\n🎯 Общий результат: ${overallSuccess ? '✅ УСПЕШНО' : '⚠️ ТРЕБУЕТ ВНИМАНИЯ'}`);
    
    console.log(`\n📄 HTML отчет создан: ${reportPath}`);
    
    console.log(`\n🔗 Следующие шаги:`);
    if (overallSuccess) {
      console.log(`   1. Процесс сборки готов к использованию`);
      console.log(`   2. Запустите: node build-and-notify.js --watch`);
      console.log(`   3. Начните разработку с автоматической сборкой`);
    } else {
      console.log(`   1. Исправьте найденные проблемы`);
      console.log(`   2. Повторите тестирование`);
      console.log(`   3. Обратитесь к документации для решения проблем`);
    }
    
    return {
      success: overallSuccess,
      results: results,
      reportPath: reportPath
    };
    
  } catch (error) {
    console.error('❌ Критическая ошибка тестирования процесса сборки:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Запуск тестов
if (require.main === module) {
  runComprehensiveBuildProcessTest().then(result => {
    if (result.success) {
      console.log('\n🎉 Тестирование процесса сборки завершено успешно!');
      console.log(`📄 Откройте отчет: ${result.reportPath}`);
      process.exit(0);
    } else {
      console.log(`\n⚠️ Тестирование завершено с проблемами`);
      if (result.error) {
        console.log(`Ошибка: ${result.error}`);
      }
      process.exit(1);
    }
  });
}

module.exports = { runComprehensiveBuildProcessTest, checkRequiredFiles, checkBuildScriptContent };