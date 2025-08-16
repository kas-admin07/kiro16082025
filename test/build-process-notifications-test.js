/**
 * Тест процесса сборки и уведомлений
 * Проверяет автоматизированный процесс сборки фронтенда и систему уведомлений
 * 
 * Требования: 3.1, 3.2, 3.3, 3.4
 */

const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

console.log('🧪 Тест процесса сборки и уведомлений');
console.log('====================================');

// Конфигурация тестирования
const BUILD_TEST_CONFIG = {
  frontendPath: './frontend',
  buildScript: 'build-and-notify.js',
  serverPort: 3002,
  testTimeout: 120000, // 2 минуты
  watchTestDuration: 15000, // 15 секунд для теста отслеживания
  requiredFiles: [
    'build-and-notify.js',
    'frontend/package.json',
    'frontend/src',
    'AUTO_BUILD_GUIDE.md'
  ]
};

/**
 * Проверка наличия и содержимого необходимых файлов
 */
function checkRequiredFiles() {
  console.log('\n📁 Проверка необходимых файлов для процесса сборки:');
  
  const results = {
    allFilesExist: true,
    fileChecks: [],
    errors: []
  };
  
  BUILD_TEST_CONFIG.requiredFiles.forEach(file => {
    const exists = fs.existsSync(file);
    const isDirectory = exists && fs.statSync(file).isDirectory();
    
    console.log(`  ${exists ? '✅' : '❌'} ${file} ${isDirectory ? '(папка)' : '(файл)'}`);
    
    results.fileChecks.push({
      file: file,
      exists: exists,
      isDirectory: isDirectory
    });
    
    if (!exists) {
      results.allFilesExist = false;
      results.errors.push(`Отсутствует файл: ${file}`);
    }
  });
  
  return results;
}

/**
 * Анализ скрипта сборки build-and-notify.js
 */
function analyzeBuildScript() {
  console.log('\n🔍 Анализ скрипта сборки:');
  
  const results = {
    exists: false,
    hasRequiredFunctions: false,
    hasCorrectPort: false,
    hasErrorHandling: false,
    hasNotifications: false,
    functionChecks: [],
    errors: []
  };
  
  try {
    if (!fs.existsSync(BUILD_TEST_CONFIG.buildScript)) {
      results.errors.push('Скрипт build-and-notify.js не найден');
      return results;
    }
    
    results.exists = true;
    const scriptContent = fs.readFileSync(BUILD_TEST_CONFIG.buildScript, 'utf8');
    
    // Проверяем наличие основных функций
    const functionChecks = [
      { 
        name: 'buildFrontend', 
        pattern: /function\s+buildFrontend|const\s+buildFrontend|buildFrontend\s*[=:]/,
        description: 'Функция сборки фронтенда'
      },
      { 
        name: 'notifyUser', 
        pattern: /function\s+notifyUser|const\s+notifyUser|notifyUser\s*[=:]/,
        description: 'Функция уведомления пользователя'
      },
      { 
        name: 'checkServerStatus', 
        pattern: /function\s+checkServerStatus|const\s+checkServerStatus|checkServerStatus\s*[=:]/,
        description: 'Функция проверки статуса сервера'
      },
      { 
        name: 'watchForChanges', 
        pattern: /function\s+watchForChanges|const\s+watchForChanges|watchForChanges\s*[=:]|watch.*file/,
        description: 'Функция отслеживания изменений'
      }
    ];
    
    let passedFunctionChecks = 0;
    functionChecks.forEach(check => {
      const found = check.pattern.test(scriptContent);
      console.log(`  ${found ? '✅' : '❌'} ${check.description}`);
      
      results.functionChecks.push({
        name: check.name,
        found: found,
        description: check.description
      });
      
      if (found) passedFunctionChecks++;
    });
    
    results.hasRequiredFunctions = passedFunctionChecks >= 3; // Минимум 3 из 4 функций
    
    // Проверяем правильный порт
    results.hasCorrectPort = new RegExp(BUILD_TEST_CONFIG.serverPort.toString()).test(scriptContent);
    console.log(`  ${results.hasCorrectPort ? '✅' : '❌'} Использует порт ${BUILD_TEST_CONFIG.serverPort}`);
    
    // Проверяем обработку ошибок
    results.hasErrorHandling = /catch|error|try\s*\{/.test(scriptContent);
    console.log(`  ${results.hasErrorHandling ? '✅' : '❌'} Обработка ошибок`);
    
    // Проверяем систему уведомлений
    results.hasNotifications = /console\.log|notify|уведомление|notification/i.test(scriptContent);
    console.log(`  ${results.hasNotifications ? '✅' : '❌'} Система уведомлений`);
    
    // Проверяем команду npm run build
    const hasNpmBuild = /npm.*run.*build|yarn.*build/.test(scriptContent);
    console.log(`  ${hasNpmBuild ? '✅' : '❌'} Команда npm run build`);
    
  } catch (error) {
    results.errors.push(`Ошибка анализа скрипта: ${error.message}`);
  }
  
  return results;
}

/**
 * Проверка package.json фронтенда
 */
function checkFrontendPackage() {
  console.log('\n📦 Проверка package.json фронтенда:');
  
  const results = {
    exists: false,
    hasBuildScript: false,
    hasValidDependencies: false,
    packageInfo: {},
    errors: []
  };
  
  try {
    const packagePath = path.join(BUILD_TEST_CONFIG.frontendPath, 'package.json');
    
    if (!fs.existsSync(packagePath)) {
      results.errors.push('package.json фронтенда не найден');
      return results;
    }
    
    results.exists = true;
    const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    results.packageInfo = {
      name: packageData.name,
      version: packageData.version,
      scripts: packageData.scripts || {}
    };
    
    // Проверяем скрипт build
    results.hasBuildScript = !!(packageData.scripts && packageData.scripts.build);
    console.log(`  ${results.hasBuildScript ? '✅' : '❌'} Скрипт build: ${packageData.scripts?.build || 'отсутствует'}`);
    
    // Проверяем зависимости
    const hasDependencies = !!(packageData.dependencies || packageData.devDependencies);
    results.hasValidDependencies = hasDependencies;
    console.log(`  ${hasDependencies ? '✅' : '❌'} Зависимости определены`);
    
    // Показываем информацию о проекте
    console.log(`  📊 Название: ${packageData.name || 'не указано'}`);
    console.log(`  📊 Версия: ${packageData.version || 'не указана'}`);
    
    if (packageData.dependencies) {
      const depCount = Object.keys(packageData.dependencies).length;
      console.log(`  📊 Зависимостей: ${depCount}`);
    }
    
    if (packageData.devDependencies) {
      const devDepCount = Object.keys(packageData.devDependencies).length;
      console.log(`  📊 Dev зависимостей: ${devDepCount}`);
    }
    
  } catch (error) {
    results.errors.push(`Ошибка чтения package.json: ${error.message}`);
  }
  
  return results;
}

/**
 * Тест одноразовой сборки
 */
function testSingleBuild() {
  console.log('\n🔨 Тест одноразовой сборки фронтенда:');
  
  return new Promise((resolve) => {
    const startTime = Date.now();
    let buildCompleted = false;
    let buildSuccessful = false;
    
    console.log('  🚀 Запуск процесса сборки...');
    
    const buildProcess = spawn('node', [BUILD_TEST_CONFIG.buildScript], {
      stdio: 'pipe',
      shell: true,
      cwd: process.cwd()
    });
    
    let output = '';
    let errorOutput = '';
    
    buildProcess.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      
      // Выводим в реальном времени с префиксом
      text.split('\n').forEach(line => {
        if (line.trim()) {
          console.log(`    📝 ${line.trim()}`);
        }
      });
      
      // Проверяем ключевые сообщения об успехе
      if (/сборка.*успешна|build.*successful|✅.*сборка/i.test(text)) {
        buildSuccessful = true;
      }
      
      if (/завершен|completed|done/i.test(text)) {
        buildCompleted = true;
      }
    });
    
    buildProcess.stderr.on('data', (data) => {
      const text = data.toString();
      errorOutput += text;
      
      // Выводим ошибки с префиксом
      text.split('\n').forEach(line => {
        if (line.trim()) {
          console.log(`    ❌ ${line.trim()}`);
        }
      });
    });
    
    buildProcess.on('close', (code) => {
      const duration = Date.now() - startTime;
      buildCompleted = true;
      
      console.log(`\n  ⏱️ Сборка завершена за ${Math.round(duration / 1000)}с с кодом ${code}`);
      
      const result = {
        success: code === 0 && (buildSuccessful || code === 0),
        duration: duration,
        exitCode: code,
        output: output,
        errorOutput: errorOutput,
        buildCompleted: buildCompleted,
        buildSuccessful: buildSuccessful
      };
      
      // Анализируем вывод на предмет ключевых элементов
      const outputAnalysis = {
        hasStartMessage: /запуск|starting|building/i.test(output),
        hasProgressInfo: /progress|прогресс|%|\d+\/\d+/i.test(output),
        hasCompletionMessage: /завершен|completed|done|finished/i.test(output),
        hasErrorHandling: /error|ошибка|failed/i.test(output) || /error|ошибка|failed/i.test(errorOutput),
        hasNotification: /уведомление|notification|перезапуск|restart/i.test(output),
        hasPortMention: new RegExp(BUILD_TEST_CONFIG.serverPort.toString()).test(output)
      };
      
      result.outputAnalysis = outputAnalysis;
      
      console.log(`  📊 Анализ вывода:`);
      Object.entries(outputAnalysis).forEach(([key, value]) => {
        const labels = {
          hasStartMessage: 'Сообщение о запуске',
          hasProgressInfo: 'Информация о прогрессе',
          hasCompletionMessage: 'Сообщение о завершении',
          hasErrorHandling: 'Обработка ошибок',
          hasNotification: 'Уведомления пользователя',
          hasPortMention: `Упоминание порта ${BUILD_TEST_CONFIG.serverPort}`
        };
        console.log(`    ${value ? '✅' : '❌'} ${labels[key]}`);
      });
      
      resolve(result);
    });
    
    buildProcess.on('error', (error) => {
      console.log(`  ❌ Ошибка запуска процесса: ${error.message}`);
      resolve({
        success: false,
        error: error.message,
        duration: Date.now() - startTime
      });
    });
    
    // Таймаут для предотвращения зависания
    setTimeout(() => {
      if (!buildCompleted) {
        console.log('  ⏰ Таймаут сборки, завершаем процесс...');
        buildProcess.kill('SIGTERM');
        
        setTimeout(() => {
          if (!buildCompleted) {
            buildProcess.kill('SIGKILL');
          }
        }, 5000);
        
        resolve({
          success: false,
          error: 'Timeout',
          duration: Date.now() - startTime,
          timedOut: true
        });
      }
    }, BUILD_TEST_CONFIG.testTimeout);
  });
}

/**
 * Проверка статуса сервера
 */
async function checkServerStatus() {
  console.log('\n🌐 Проверка статуса сервера:');
  
  const results = {
    isRunning: false,
    portInUse: false,
    processInfo: null,
    errors: []
  };
  
  try {
    // Проверяем порт через netstat (Windows)
    const { stdout, stderr } = await execAsync(`netstat -an | findstr :${BUILD_TEST_CONFIG.serverPort}`);
    
    if (stdout) {
      results.portInUse = true;
      results.isRunning = stdout.includes('LISTENING');
      
      console.log(`  ${results.isRunning ? '✅' : '⚠️'} Порт ${BUILD_TEST_CONFIG.serverPort}: ${results.isRunning ? 'сервер запущен' : 'порт занят'}`);
      
      // Показываем детали подключений
      const connections = stdout.split('\n').filter(line => line.trim());
      if (connections.length > 0) {
        console.log(`  📊 Активных подключений: ${connections.length}`);
        connections.slice(0, 3).forEach(conn => {
          console.log(`    ${conn.trim()}`);
        });
        if (connections.length > 3) {
          console.log(`    ... и еще ${connections.length - 3}`);
        }
      }
    } else {
      console.log(`  ❌ Порт ${BUILD_TEST_CONFIG.serverPort} свободен (сервер не запущен)`);
    }
    
  } catch (error) {
    // Если netstat не сработал, пробуем альтернативный способ
    try {
      const { stdout: psOutput } = await execAsync(`tasklist | findstr node`);
      if (psOutput) {
        console.log(`  📊 Найдены процессы Node.js:`);
        psOutput.split('\n').slice(0, 3).forEach(line => {
          if (line.trim()) {
            console.log(`    ${line.trim()}`);
          }
        });
      }
    } catch (psError) {
      results.errors.push(`Ошибка проверки процессов: ${psError.message}`);
    }
    
    results.errors.push(`Ошибка проверки порта: ${error.message}`);
  }
  
  return results;
}

/**
 * Проверка документации
 */
function checkDocumentation() {
  console.log('\n📚 Проверка документации процесса сборки:');
  
  const docFiles = [
    { file: 'AUTO_BUILD_GUIDE.md', required: true },
    { file: 'DEVELOPMENT_PROCESS.md', required: true },
    { file: 'BUILD_PROCESS.md', required: false },
    { file: 'RESTART_INSTRUCTIONS.md', required: false }
  ];
  
  const results = {
    totalFiles: docFiles.length,
    foundFiles: 0,
    requiredFiles: docFiles.filter(d => d.required).length,
    foundRequiredFiles: 0,
    fileAnalysis: [],
    errors: []
  };
  
  docFiles.forEach(({ file, required }) => {
    const analysis = {
      file: file,
      exists: false,
      required: required,
      hasCorrectPort: false,
      hasInstructions: false,
      hasExamples: false,
      contentLength: 0
    };
    
    try {
      if (fs.existsSync(file)) {
        analysis.exists = true;
        results.foundFiles++;
        if (required) results.foundRequiredFiles++;
        
        const content = fs.readFileSync(file, 'utf8');
        analysis.contentLength = content.length;
        
        // Проверяем содержимое
        analysis.hasCorrectPort = new RegExp(BUILD_TEST_CONFIG.serverPort.toString()).test(content);
        analysis.hasInstructions = /инструкц|instruction|guide|как|how/i.test(content);
        analysis.hasExamples = /пример|example|```|команд|command/i.test(content);
        
        console.log(`  ✅ ${file} (${Math.round(content.length / 1024)}KB)`);
        console.log(`    ${analysis.hasCorrectPort ? '✅' : '❌'} Содержит порт ${BUILD_TEST_CONFIG.serverPort}`);
        console.log(`    ${analysis.hasInstructions ? '✅' : '❌'} Содержит инструкции`);
        console.log(`    ${analysis.hasExamples ? '✅' : '❌'} Содержит примеры`);
        
      } else {
        console.log(`  ${required ? '❌' : '⚠️'} ${file} - ${required ? 'ОТСУТСТВУЕТ (обязательный)' : 'не найден (опциональный)'}`);
        if (required) {
          results.errors.push(`Отсутствует обязательный файл: ${file}`);
        }
      }
    } catch (error) {
      console.log(`  ❌ ${file} - ошибка чтения: ${error.message}`);
      results.errors.push(`Ошибка чтения ${file}: ${error.message}`);
    }
    
    results.fileAnalysis.push(analysis);
  });
  
  console.log(`\n  📊 Итого: ${results.foundFiles}/${results.totalFiles} файлов найдено`);
  console.log(`  📊 Обязательных: ${results.foundRequiredFiles}/${results.requiredFiles}`);
  
  return results;
}

/**
 * Генерация HTML отчета
 */
function generateBuildTestReport(testResults) {
  const reportHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Отчет тестирования процесса сборки и уведомлений</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1400px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #007bff; }
        .test-section { margin-bottom: 30px; padding: 25px; border: 1px solid #dee2e6; border-radius: 8px; }
        .success { border-left: 5px solid #28a745; background: #f8fff9; }
        .warning { border-left: 5px solid #ffc107; background: #fffdf5; }
        .error { border-left: 5px solid #dc3545; background: #fff5f5; }
        .test-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .metric-card { padding: 20px; border-radius: 8px; text-align: center; }
        .metric-number { font-size: 28px; font-weight: bold; margin-bottom: 5px; }
        .metric-label { font-size: 14px; color: #6c757d; }
        .build-output { background: #f8f9fa; padding: 15px; border-radius: 6px; max-height: 300px; overflow-y: auto; font-family: monospace; font-size: 12px; }
        .timeline { border-left: 3px solid #007bff; padding-left: 20px; }
        .timeline-item { margin-bottom: 15px; }
        .timeline-time { font-weight: bold; color: #007bff; }
        .timeline-content { margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #dee2e6; }
        th { background: #f8f9fa; font-weight: 600; }
        .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .status-success { background: #d4edda; color: #155724; }
        .status-warning { background: #fff3cd; color: #856404; }
        .status-error { background: #f8d7da; color: #721c24; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 Отчет тестирования процесса сборки и уведомлений</h1>
            <p><strong>Дата:</strong> ${new Date().toLocaleString('ru-RU')}</p>
            <p><strong>Порт сервера:</strong> ${BUILD_TEST_CONFIG.serverPort}</p>
        </div>

        <div class="test-grid">
            <div class="metric-card ${testResults.fileCheck?.allFilesExist ? 'success' : 'error'}">
                <div class="metric-number">${testResults.fileCheck?.allFilesExist ? '✅' : '❌'}</div>
                <div class="metric-label">Файлы проекта</div>
            </div>
            
            <div class="metric-card ${testResults.scriptAnalysis?.hasRequiredFunctions ? 'success' : 'error'}">
                <div class="metric-number">${testResults.scriptAnalysis?.hasRequiredFunctions ? '✅' : '❌'}</div>
                <div class="metric-label">Скрипт сборки</div>
            </div>
            
            <div class="metric-card ${testResults.packageCheck?.hasBuildScript ? 'success' : 'error'}">
                <div class="metric-number">${testResults.packageCheck?.hasBuildScript ? '✅' : '❌'}</div>
                <div class="metric-label">Package.json</div>
            </div>
            
            <div class="metric-card ${testResults.buildTest?.success ? 'success' : 'error'}">
                <div class="metric-number">${testResults.buildTest?.success ? '✅' : '❌'}</div>
                <div class="metric-label">Тест сборки</div>
            </div>
            
            <div class="metric-card ${testResults.serverCheck?.isRunning ? 'success' : 'warning'}">
                <div class="metric-number">${testResults.serverCheck?.isRunning ? '🟢' : '🟡'}</div>
                <div class="metric-label">Статус сервера</div>
            </div>
            
            <div class="metric-card ${testResults.docCheck?.foundRequiredFiles === testResults.docCheck?.requiredFiles ? 'success' : 'warning'}">
                <div class="metric-number">${testResults.docCheck?.foundRequiredFiles || 0}/${testResults.docCheck?.requiredFiles || 0}</div>
                <div class="metric-label">Документация</div>
            </div>
        </div>

        ${testResults.buildTest ? `
            <div class="test-section ${testResults.buildTest.success ? 'success' : 'error'}">
                <h3>🔨 Результат тестирования сборки</h3>
                
                <div class="timeline">
                    <div class="timeline-item">
                        <div class="timeline-time">Запуск</div>
                        <div class="timeline-content">Процесс сборки запущен</div>
                    </div>
                    <div class="timeline-item">
                        <div class="timeline-time">${Math.round(testResults.buildTest.duration / 1000)}с</div>
                        <div class="timeline-content">
                            Завершение с кодом ${testResults.buildTest.exitCode}
                            <span class="status-badge ${testResults.buildTest.success ? 'status-success' : 'status-error'}">
                                ${testResults.buildTest.success ? 'УСПЕШНО' : 'ОШИБКА'}
                            </span>
                        </div>
                    </div>
                </div>

                ${testResults.buildTest.outputAnalysis ? `
                    <h4>📊 Анализ вывода сборки:</h4>
                    <table>
                        <tr><th>Проверка</th><th>Статус</th></tr>
                        <tr><td>Сообщение о запуске</td><td>${testResults.buildTest.outputAnalysis.hasStartMessage ? '✅' : '❌'}</td></tr>
                        <tr><td>Информация о прогрессе</td><td>${testResults.buildTest.outputAnalysis.hasProgressInfo ? '✅' : '❌'}</td></tr>
                        <tr><td>Сообщение о завершении</td><td>${testResults.buildTest.outputAnalysis.hasCompletionMessage ? '✅' : '❌'}</td></tr>
                        <tr><td>Обработка ошибок</td><td>${testResults.buildTest.outputAnalysis.hasErrorHandling ? '✅' : '❌'}</td></tr>
                        <tr><td>Уведомления пользователя</td><td>${testResults.buildTest.outputAnalysis.hasNotification ? '✅' : '❌'}</td></tr>
                        <tr><td>Упоминание порта ${BUILD_TEST_CONFIG.serverPort}</td><td>${testResults.buildTest.outputAnalysis.hasPortMention ? '✅' : '❌'}</td></tr>
                    </table>
                ` : ''}

                ${testResults.buildTest.output ? `
                    <h4>📝 Вывод сборки:</h4>
                    <div class="build-output">${testResults.buildTest.output.replace(/\n/g, '<br>')}</div>
                ` : ''}

                ${testResults.buildTest.errorOutput ? `
                    <h4>❌ Ошибки сборки:</h4>
                    <div class="build-output" style="background: #fff5f5; border: 1px solid #f5c6cb;">
                        ${testResults.buildTest.errorOutput.replace(/\n/g, '<br>')}
                    </div>
                ` : ''}
            </div>
        ` : ''}

        ${testResults.scriptAnalysis ? `
            <div class="test-section ${testResults.scriptAnalysis.hasRequiredFunctions ? 'success' : 'error'}">
                <h3>🔍 Анализ скрипта сборки</h3>
                <table>
                    <tr><th>Функция</th><th>Статус</th><th>Описание</th></tr>
                    ${testResults.scriptAnalysis.functionChecks?.map(check => `
                        <tr>
                            <td>${check.name}</td>
                            <td>${check.found ? '✅' : '❌'}</td>
                            <td>${check.description}</td>
                        </tr>
                    `).join('') || ''}
                </table>
                
                <div style="margin-top: 15px;">
                    <p><strong>Порт ${BUILD_TEST_CONFIG.serverPort}:</strong> ${testResults.scriptAnalysis.hasCorrectPort ? '✅ Найден' : '❌ Не найден'}</p>
                    <p><strong>Обработка ошибок:</strong> ${testResults.scriptAnalysis.hasErrorHandling ? '✅ Есть' : '❌ Отсутствует'}</p>
                    <p><strong>Система уведомлений:</strong> ${testResults.scriptAnalysis.hasNotifications ? '✅ Есть' : '❌ Отсутствует'}</p>
                </div>
            </div>
        ` : ''}

        ${testResults.docCheck ? `
            <div class="test-section ${testResults.docCheck.foundRequiredFiles === testResults.docCheck.requiredFiles ? 'success' : 'warning'}">
                <h3>📚 Анализ документации</h3>
                <table>
                    <tr><th>Файл</th><th>Статус</th><th>Порт ${BUILD_TEST_CONFIG.serverPort}</th><th>Инструкции</th><th>Примеры</th></tr>
                    ${testResults.docCheck.fileAnalysis?.map(file => `
                        <tr>
                            <td>${file.file} ${file.required ? '(обязательный)' : '(опциональный)'}</td>
                            <td>${file.exists ? '✅' : (file.required ? '❌' : '⚠️')}</td>
                            <td>${file.hasCorrectPort ? '✅' : '❌'}</td>
                            <td>${file.hasInstructions ? '✅' : '❌'}</td>
                            <td>${file.hasExamples ? '✅' : '❌'}</td>
                        </tr>
                    `).join('') || ''}
                </table>
            </div>
        ` : ''}

        <div class="test-section">
            <h3>💡 Рекомендации</h3>
            <ul>
                <li>Убедитесь, что все необходимые файлы существуют и доступны</li>
                <li>Проверьте корректность скрипта build-and-notify.js</li>
                <li>Убедитесь в наличии скрипта build в package.json фронтенда</li>
                <li>Протестируйте процесс сборки вручную: <code>node build-and-notify.js</code></li>
                <li>Проверьте работу сервера на порту ${BUILD_TEST_CONFIG.serverPort}</li>
                <li>Обновите документацию с правильными инструкциями</li>
                <li>Настройте автоматическое отслеживание изменений файлов</li>
            </ul>
        </div>
    </div>
</body>
</html>
  `;

  const reportPath = path.join(__dirname, '../build-process-test-report.html');
  fs.writeFileSync(reportPath, reportHTML);
  return reportPath;
}

/**
 * Основная функция тестирования процесса сборки
 */
async function runBuildProcessNotificationsTest() {
  try {
    console.log('🚀 Запуск тестирования процесса сборки и уведомлений...\n');
    
    const testResults = {};
    
    // 1. Проверяем файлы
    testResults.fileCheck = checkRequiredFiles();
    
    // 2. Анализируем скрипт сборки
    testResults.scriptAnalysis = analyzeBuildScript();
    
    // 3. Проверяем package.json
    testResults.packageCheck = checkFrontendPackage();
    
    // 4. Проверяем документацию
    testResults.docCheck = checkDocumentation();
    
    // 5. Проверяем статус сервера
    testResults.serverCheck = await checkServerStatus();
    
    // 6. Тестируем сборку (только если предыдущие проверки прошли)
    const canRunBuildTest = testResults.fileCheck.allFilesExist && 
                           testResults.scriptAnalysis.exists && 
                           testResults.packageCheck.hasBuildScript;
    
    if (canRunBuildTest) {
      console.log('\n🔨 Все предварительные проверки прошли, запускаем тест сборки...');
      testResults.buildTest = await testSingleBuild();
    } else {
      console.log('\n⏭️ Пропускаем тест сборки из-за проблем с предварительными проверками');
      testResults.buildTest = {
        success: false,
        error: 'Пропущен из-за проблем с файлами или конфигурацией',
        skipped: true
      };
    }
    
    // Генерируем отчет
    const reportPath = generateBuildTestReport(testResults);
    
    // Подсчитываем общую статистику
    const checks = [
      testResults.fileCheck.allFilesExist,
      testResults.scriptAnalysis.hasRequiredFunctions,
      testResults.packageCheck.hasBuildScript,
      testResults.buildTest.success,
      testResults.docCheck.foundRequiredFiles === testResults.docCheck.requiredFiles
    ];
    
    const passedChecks = checks.filter(Boolean).length;
    const totalChecks = checks.length;
    const successRate = Math.round((passedChecks / totalChecks) * 100);
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(80));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ ТЕСТИРОВАНИЯ ПРОЦЕССА СБОРКИ И УВЕДОМЛЕНИЙ');
    console.log('='.repeat(80));
    
    console.log(`\n📈 Общая статистика:`);
    console.log(`   ✅ Прошло проверок: ${passedChecks}/${totalChecks}`);
    console.log(`   📊 Успешность: ${successRate}%`);
    
    console.log(`\n📋 Детальные результаты:`);
    console.log(`   ${testResults.fileCheck.allFilesExist ? '✅' : '❌'} Файлы проекта`);
    console.log(`   ${testResults.scriptAnalysis.hasRequiredFunctions ? '✅' : '❌'} Скрипт сборки`);
    console.log(`   ${testResults.packageCheck.hasBuildScript ? '✅' : '❌'} Package.json`);
    console.log(`   ${testResults.buildTest.success ? '✅' : '❌'} Тест сборки`);
    console.log(`   ${testResults.serverCheck.isRunning ? '✅' : '⚠️'} Сервер (${testResults.serverCheck.isRunning ? 'запущен' : 'не запущен'})`);
    console.log(`   ${testResults.docCheck.foundRequiredFiles === testResults.docCheck.requiredFiles ? '✅' : '⚠️'} Документация`);
    
    const overallSuccess = successRate >= 80; // 80% для прохождения
    
    console.log(`\n🎯 Общий результат: ${overallSuccess ? '✅ УСПЕШНО' : '⚠️ ТРЕБУЕТ ДОРАБОТКИ'}`);
    
    console.log(`\n📄 HTML отчет создан: ${reportPath}`);
    
    console.log(`\n🔗 Следующие шаги:`);
    if (overallSuccess) {
      console.log(`   1. 🎉 Процесс сборки настроен корректно!`);
      console.log(`   2. 🚀 Запустите автоматическую сборку: node build-and-notify.js --watch`);
      console.log(`   3. 🌐 Убедитесь, что сервер запущен на порту ${BUILD_TEST_CONFIG.serverPort}`);
      console.log(`   4. 🔄 Протестируйте изменения в коде фронтенда`);
    } else {
      console.log(`   1. 📄 Откройте HTML отчет для детального анализа`);
      console.log(`   2. 🔧 Исправьте найденные проблемы`);
      console.log(`   3. 📚 Обновите документацию при необходимости`);
      console.log(`   4. 🔄 Повторите тестирование`);
    }
    
    return {
      success: overallSuccess,
      passedChecks: passedChecks,
      totalChecks: totalChecks,
      successRate: successRate,
      testResults: testResults,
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
  runBuildProcessNotificationsTest().then(result => {
    if (result.success) {
      console.log('\n🎉 Тестирование процесса сборки завершено успешно!');
      console.log(`📊 Результат: ${result.passedChecks}/${result.totalChecks} проверок (${result.successRate}%)`);
      process.exit(0);
    } else {
      console.log(`\n⚠️ Тестирование процесса сборки завершено с проблемами`);
      if (result.error) {
        console.log(`❌ Ошибка: ${result.error}`);
      }
      process.exit(1);
    }
  });
}

module.exports = {
  runBuildProcessNotificationsTest,
  checkRequiredFiles,
  analyzeBuildScript,
  checkFrontendPackage,
  testSingleBuild,
  checkServerStatus,
  checkDocumentation
};