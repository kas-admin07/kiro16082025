/**
 * Автоматизированный процесс сборки фронтенда с уведомлениями
 * Запускает сборку, отслеживает изменения и уведомляет о необходимости перезапуска
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Автоматизированная сборка Bot Constructor');
console.log('============================================');

// Конфигурация
const CONFIG = {
  frontendPath: './frontend',
  serverPort: 3002,
  buildCommand: 'npm run build',
  watchPaths: [
    'frontend/src/**/*.tsx',
    'frontend/src/**/*.ts',
    'frontend/src/**/*.css'
  ]
};

// Функция сборки фронтенда
async function buildFrontend() {
  console.log('\n📦 Запуск сборки фронтенда...');
  const startTime = Date.now();
  
  return new Promise((resolve, reject) => {
    const buildProcess = spawn('npm', ['run', 'build'], {
      cwd: CONFIG.frontendPath,
      stdio: 'pipe',
      shell: true
    });

    let output = '';
    let errorOutput = '';

    buildProcess.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      // Показываем прогресс
      if (text.includes('building') || text.includes('✓')) {
        process.stdout.write('.');
      }
    });

    buildProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    buildProcess.on('close', (code) => {
      const duration = Date.now() - startTime;
      console.log(`\n⏱️  Сборка завершена за ${duration}мс`);
      
      if (code === 0) {
        console.log('✅ Сборка успешна!');
        resolve({ success: true, duration, output });
      } else {
        console.log('❌ Ошибка сборки:');
        console.log(errorOutput);
        reject({ success: false, duration, error: errorOutput });
      }
    });
  });
}

// Функция проверки статуса сервера
function checkServerStatus() {
  return new Promise((resolve) => {
    exec(`netstat -an | findstr :${CONFIG.serverPort}`, (error, stdout) => {
      const isRunning = stdout.includes(`:${CONFIG.serverPort}`);
      resolve(isRunning);
    });
  });
}

// Функция уведомления
async function notifyUser(buildResult) {
  console.log('\n🔔 Уведомление:');
  console.log('================');
  
  if (buildResult.success) {
    console.log('✅ Фронтенд успешно собран!');
    
    const serverRunning = await checkServerStatus();
    
    if (serverRunning) {
      console.log('🔄 Сервер запущен. Для применения изменений:');
      console.log('   1. Остановите сервер (Ctrl+C)');
      console.log('   2. Запустите: start.bat');
      console.log(`   3. Откройте: http://localhost:${CONFIG.serverPort}/editor/test_visual_editor`);
    } else {
      console.log('🚀 Запустите сервер:');
      console.log('   start.bat');
      console.log(`   Затем откройте: http://localhost:${CONFIG.serverPort}/editor/test_visual_editor`);
    }
    
    console.log('\n📝 Что изменилось:');
    console.log('   • Узлы теперь отображаются в улучшенном стиле');
    console.log('   • Добавлено превью содержимого узлов');
    console.log('   • Цветовая кодировка по типам узлов');
    console.log('   • Понятные русские названия');
    
  } else {
    console.log('❌ Ошибка сборки. Проверьте код и попробуйте снова.');
  }
}

// Функция отслеживания изменений
function watchForChanges() {
  console.log('\n👀 Отслеживание изменений...');
  console.log('Нажмите Ctrl+C для остановки');
  
  try {
    const chokidar = require('chokidar');
  } catch (error) {
    console.log('❌ Модуль chokidar не найден. Установите его:');
    console.log('   npm install chokidar --save-dev');
    return;
  }
  
  const chokidar = require('chokidar');
  
  const watcher = chokidar.watch(CONFIG.watchPaths, {
    ignored: /node_modules/,
    persistent: true
  });

  let buildTimeout;
  
  watcher.on('change', (filePath) => {
    console.log(`\n📝 Изменен файл: ${filePath}`);
    
    // Дебаунс - ждем 1 секунду после последнего изменения
    clearTimeout(buildTimeout);
    buildTimeout = setTimeout(async () => {
      try {
        const result = await buildFrontend();
        await notifyUser(result);
      } catch (error) {
        await notifyUser(error);
      }
    }, 1000);
  });

  watcher.on('error', (error) => {
    console.log('❌ Ошибка отслеживания:', error);
  });
}

// Основная функция
async function main() {
  try {
    // Проверяем наличие frontend папки
    if (!fs.existsSync(CONFIG.frontendPath)) {
      console.log('❌ Папка frontend не найдена!');
      return;
    }

    // Проверяем package.json
    const packagePath = path.join(CONFIG.frontendPath, 'package.json');
    if (!fs.existsSync(packagePath)) {
      console.log('❌ package.json не найден в папке frontend!');
      return;
    }

    console.log(`📂 Рабочая папка: ${CONFIG.frontendPath}`);
    console.log(`🌐 Порт сервера: ${CONFIG.serverPort}`);
    
    // Первоначальная сборка
    const result = await buildFrontend();
    await notifyUser(result);
    
    // Запускаем отслеживание изменений
    if (process.argv.includes('--watch')) {
      watchForChanges();
    } else {
      console.log('\n💡 Для автоматического отслеживания изменений запустите:');
      console.log('   node build-and-notify.js --watch');
    }
    
  } catch (error) {
    console.log('❌ Критическая ошибка:', error.message);
    await notifyUser({ success: false, error: error.message });
  }
}

// Обработка сигналов завершения
process.on('SIGINT', () => {
  console.log('\n👋 Остановка автоматической сборки...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Остановка автоматической сборки...');
  process.exit(0);
});

// Запуск
main();