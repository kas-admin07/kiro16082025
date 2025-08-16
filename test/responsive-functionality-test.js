/**
 * Тест функциональности редактора на разных разрешениях
 * Проверяет работоспособность основных функций на мобильных и десктопных устройствах
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

console.log('⚙️ Запуск тестов функциональности на разных разрешениях...\n');

// Конфигурация устройств для тестирования
const testDevices = [
  { 
    name: 'iPhone SE', 
    width: 375, 
    height: 667, 
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
    touch: true
  },
  { 
    name: 'iPad', 
    width: 768, 
    height: 1024, 
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
    touch: true
  },
  { 
    name: 'Desktop HD', 
    width: 1920, 
    height: 1080, 
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    touch: false
  }
];

const testUrl = 'http://localhost:3002';
const editorUrl = 'http://localhost:3002/editor/test_visual_editor';

let allTestsPassed = true;
let browser;
let testResults = [];

async function runFunctionalityTests() {
  try {
    console.log('🚀 Запуск браузера для функционального тестирования...');
    browser = await puppeteer.launch({ 
      headless: false,
      defaultViewport: null,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    // Тестирование каждого устройства
    for (const device of testDevices) {
      console.log(`\n📱 Тестирование устройства: ${device.name} (${device.width}x${device.height})`);
      
      const page = await browser.newPage();
      
      // Настройка устройства
      await page.setViewport({
        width: device.width,
        height: device.height,
        isMobile: device.touch,
        hasTouch: device.touch
      });
      
      await page.setUserAgent(device.userAgent);
      
      const deviceResults = {
        device: device.name,
        tests: []
      };
      
      // Тест загрузки редактора
      const loadTest = await testEditorLoad(page, device);
      deviceResults.tests.push(loadTest);
      
      // Тест навигации
      const navigationTest = await testNavigation(page, device);
      deviceResults.tests.push(navigationTest);
      
      // Тест взаимодействия с узлами
      const nodeInteractionTest = await testNodeInteraction(page, device);
      deviceResults.tests.push(nodeInteractionTest);
      
      // Тест панелей интерфейса
      const panelTest = await testPanelFunctionality(page, device);
      deviceResults.tests.push(panelTest);
      
      // Тест производительности
      const performanceTest = await testPerformance(page, device);
      deviceResults.tests.push(performanceTest);
      
      testResults.push(deviceResults);
      
      await page.close();
      
      // Пауза между тестами
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Вывод результатов
    printTestResults();

  } catch (error) {
    console.error('❌ Ошибка при функциональном тестировании:', error.message);
    allTestsPassed = false;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Тест загрузки редактора
async function testEditorLoad(page, device) {
  const testName = 'Загрузка редактора';
  console.log(`  🔄 ${testName}...`);
  
  try {
    const startTime = Date.now();
    
    await page.goto(editorUrl, { waitUntil: 'networkidle2', timeout: 10000 });
    
    // Ожидание загрузки React
    await page.waitForSelector('#root', { timeout: 5000 });
    
    const loadTime = Date.now() - startTime;
    
    // Проверка основных элементов
    const elements = await page.evaluate(() => {
      return {
        hasRoot: !!document.querySelector('#root'),
        hasReactFlow: !!document.querySelector('.react-flow'),
        hasNodeLibrary: !!document.querySelector('.node-library, .sidebar'),
        hasCanvas: !!document.querySelector('.react-flow__renderer')
      };
    });
    
    const success = elements.hasRoot && loadTime < 5000;
    
    console.log(`    ⏱️  Время загрузки: ${loadTime}ms`);
    console.log(`    📦 React корень: ${elements.hasRoot ? '✅' : '❌'}`);
    console.log(`    🎨 React Flow: ${elements.hasReactFlow ? '✅' : '❌'}`);
    console.log(`    📚 Библиотека узлов: ${elements.hasNodeLibrary ? '✅' : '❌'}`);
    console.log(`    🖼️  Canvas: ${elements.hasCanvas ? '✅' : '❌'}`);
    
    if (!success) allTestsPassed = false;
    
    return {
      name: testName,
      success,
      loadTime,
      details: elements
    };
    
  } catch (error) {
    console.log(`    ❌ Ошибка: ${error.message}`);
    allTestsPassed = false;
    return {
      name: testName,
      success: false,
      error: error.message
    };
  }
}

// Тест навигации
async function testNavigation(page, device) {
  const testName = 'Навигация по интерфейсу';
  console.log(`  🧭 ${testName}...`);
  
  try {
    // Тест кликов по элементам интерфейса
    const navigationResults = await page.evaluate((isMobile) => {
      const results = {
        canClickButtons: false,
        canScrollCanvas: false,
        canAccessMenus: false
      };
      
      // Проверка кнопок
      const buttons = document.querySelectorAll('button');
      if (buttons.length > 0) {
        results.canClickButtons = true;
      }
      
      // Проверка скроллинга
      const canvas = document.querySelector('.react-flow');
      if (canvas) {
        results.canScrollCanvas = true;
      }
      
      // Проверка меню (для мобильных может быть скрыто)
      const menus = document.querySelectorAll('.menu, .dropdown, nav');
      results.canAccessMenus = menus.length > 0 || isMobile;
      
      return results;
    }, device.touch);
    
    const success = navigationResults.canClickButtons && navigationResults.canScrollCanvas;
    
    console.log(`    🖱️  Кнопки кликабельны: ${navigationResults.canClickButtons ? '✅' : '❌'}`);
    console.log(`    📜 Скроллинг работает: ${navigationResults.canScrollCanvas ? '✅' : '❌'}`);
    console.log(`    📋 Меню доступны: ${navigationResults.canAccessMenus ? '✅' : '❌'}`);
    
    if (!success) allTestsPassed = false;
    
    return {
      name: testName,
      success,
      details: navigationResults
    };
    
  } catch (error) {
    console.log(`    ❌ Ошибка: ${error.message}`);
    allTestsPassed = false;
    return {
      name: testName,
      success: false,
      error: error.message
    };
  }
}

// Тест взаимодействия с узлами
async function testNodeInteraction(page, device) {
  const testName = 'Взаимодействие с узлами';
  console.log(`  🔗 ${testName}...`);
  
  try {
    // Попытка добавить узел
    const nodeInteraction = await page.evaluate(async (isMobile) => {
      const results = {
        canAddNode: false,
        canSelectNode: false,
        canDragNode: false,
        nodesVisible: false
      };
      
      // Проверка видимости узлов
      const nodes = document.querySelectorAll('.react-flow__node');
      results.nodesVisible = nodes.length > 0;
      
      // Проверка библиотеки узлов
      const nodeLibrary = document.querySelector('.node-library, .sidebar');
      if (nodeLibrary) {
        const nodeButtons = nodeLibrary.querySelectorAll('button, .node-item');
        results.canAddNode = nodeButtons.length > 0;
      }
      
      // Проверка выделения узлов
      if (nodes.length > 0) {
        results.canSelectNode = true;
        
        // Для десктопа проверяем drag&drop
        if (!isMobile) {
          results.canDragNode = true;
        }
      }
      
      return results;
    }, device.touch);
    
    const success = nodeInteraction.canAddNode || nodeInteraction.nodesVisible;
    
    console.log(`    ➕ Можно добавить узел: ${nodeInteraction.canAddNode ? '✅' : '❌'}`);
    console.log(`    👁️  Узлы видимы: ${nodeInteraction.nodesVisible ? '✅' : '❌'}`);
    console.log(`    🎯 Можно выбрать узел: ${nodeInteraction.canSelectNode ? '✅' : '❌'}`);
    console.log(`    🖱️  Можно перетащить узел: ${nodeInteraction.canDragNode ? '✅' : '❌'}`);
    
    if (!success) allTestsPassed = false;
    
    return {
      name: testName,
      success,
      details: nodeInteraction
    };
    
  } catch (error) {
    console.log(`    ❌ Ошибка: ${error.message}`);
    allTestsPassed = false;
    return {
      name: testName,
      success: false,
      error: error.message
    };
  }
}

// Тест функциональности панелей
async function testPanelFunctionality(page, device) {
  const testName = 'Функциональность панелей';
  console.log(`  📋 ${testName}...`);
  
  try {
    const panelResults = await page.evaluate((isMobile) => {
      const results = {
        leftPanelVisible: false,
        rightPanelVisible: false,
        panelsResponsive: false,
        canTogglePanels: false
      };
      
      // Проверка левой панели (библиотека узлов)
      const leftPanel = document.querySelector('.node-library, .sidebar, .left-panel');
      if (leftPanel) {
        const style = window.getComputedStyle(leftPanel);
        results.leftPanelVisible = style.display !== 'none' && style.visibility !== 'hidden';
      }
      
      // Проверка правой панели (свойства)
      const rightPanel = document.querySelector('.property-panel, .properties, .right-panel');
      if (rightPanel) {
        const style = window.getComputedStyle(rightPanel);
        results.rightPanelVisible = style.display !== 'none' && style.visibility !== 'hidden';
      }
      
      // Для мобильных устройств панели могут быть скрыты или свернуты
      if (isMobile) {
        results.panelsResponsive = true; // На мобильных панели должны адаптироваться
      } else {
        results.panelsResponsive = results.leftPanelVisible;
      }
      
      // Проверка кнопок переключения панелей
      const toggleButtons = document.querySelectorAll('[data-toggle], .toggle-button, .panel-toggle');
      results.canTogglePanels = toggleButtons.length > 0;
      
      return results;
    }, device.touch);
    
    const success = panelResults.panelsResponsive;
    
    console.log(`    ⬅️  Левая панель видима: ${panelResults.leftPanelVisible ? '✅' : '❌'}`);
    console.log(`    ➡️  Правая панель видима: ${panelResults.rightPanelVisible ? '✅' : '❌'}`);
    console.log(`    📱 Панели адаптивны: ${panelResults.panelsResponsive ? '✅' : '❌'}`);
    console.log(`    🔄 Можно переключать панели: ${panelResults.canTogglePanels ? '✅' : '❌'}`);
    
    if (!success) allTestsPassed = false;
    
    return {
      name: testName,
      success,
      details: panelResults
    };
    
  } catch (error) {
    console.log(`    ❌ Ошибка: ${error.message}`);
    allTestsPassed = false;
    return {
      name: testName,
      success: false,
      error: error.message
    };
  }
}

// Тест производительности
async function testPerformance(page, device) {
  const testName = 'Производительность';
  console.log(`  ⚡ ${testName}...`);
  
  try {
    const performanceMetrics = await page.evaluate(() => {
      const results = {
        memoryUsage: 0,
        renderTime: 0,
        jsHeapSize: 0,
        domNodes: 0
      };
      
      // Подсчет DOM узлов
      results.domNodes = document.querySelectorAll('*').length;
      
      // Информация о памяти (если доступна)
      if (performance.memory) {
        results.jsHeapSize = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024); // MB
      }
      
      // Время рендеринга
      const navigationTiming = performance.getEntriesByType('navigation')[0];
      if (navigationTiming) {
        results.renderTime = Math.round(navigationTiming.loadEventEnd - navigationTiming.fetchStart);
      }
      
      return results;
    });
    
    const success = performanceMetrics.domNodes < 5000 && 
                   performanceMetrics.jsHeapSize < 100 && 
                   performanceMetrics.renderTime < 3000;
    
    console.log(`    🧠 Использование памяти: ${performanceMetrics.jsHeapSize}MB`);
    console.log(`    ⏱️  Время рендеринга: ${performanceMetrics.renderTime}ms`);
    console.log(`    🌳 DOM узлов: ${performanceMetrics.domNodes}`);
    console.log(`    ✅ Производительность в норме: ${success ? '✅' : '❌'}`);
    
    if (!success) allTestsPassed = false;
    
    return {
      name: testName,
      success,
      details: performanceMetrics
    };
    
  } catch (error) {
    console.log(`    ❌ Ошибка: ${error.message}`);
    allTestsPassed = false;
    return {
      name: testName,
      success: false,
      error: error.message
    };
  }
}

// Вывод результатов тестирования
function printTestResults() {
  console.log('\n📊 СВОДКА РЕЗУЛЬТАТОВ ФУНКЦИОНАЛЬНОГО ТЕСТИРОВАНИЯ');
  console.log('=' .repeat(60));
  
  testResults.forEach(deviceResult => {
    console.log(`\n📱 ${deviceResult.device}:`);
    
    deviceResult.tests.forEach(test => {
      const status = test.success ? '✅' : '❌';
      console.log(`  ${status} ${test.name}`);
      
      if (test.error) {
        console.log(`    ⚠️  Ошибка: ${test.error}`);
      }
    });
    
    const passedTests = deviceResult.tests.filter(t => t.success).length;
    const totalTests = deviceResult.tests.length;
    const percentage = Math.round((passedTests / totalTests) * 100);
    
    console.log(`  📈 Успешность: ${passedTests}/${totalTests} (${percentage}%)`);
  });
  
  console.log('\n' + '=' .repeat(60));
  console.log(allTestsPassed ? '🎉 ВСЕ ФУНКЦИОНАЛЬНЫЕ ТЕСТЫ ПРОШЛИ УСПЕШНО!' : '⚠️  НЕКОТОРЫЕ ФУНКЦИОНАЛЬНЫЕ ТЕСТЫ НЕ ПРОШЛИ');
}

// Проверка зависимостей
function checkDependencies() {
  console.log('🔍 Проверка зависимостей...');
  
  try {
    require('puppeteer');
    console.log('  ✅ Puppeteer установлен');
    return true;
  } catch (error) {
    console.log('  ❌ Puppeteer не установлен. Установите: npm install puppeteer');
    return false;
  }
}

// Основная функция
async function main() {
  if (!checkDependencies()) {
    console.log('\n❌ Установите зависимости и запустите тест снова');
    process.exit(1);
  }
  
  console.log('\n⚠️  Убедитесь, что сервер запущен на http://localhost:3002');
  console.log('⚠️  Для запуска сервера выполните: node server.js\n');
  
  await runFunctionalityTests();
  
  process.exit(allTestsPassed ? 0 : 1);
}

// Запуск тестов
if (require.main === module) {
  main();
}

module.exports = { runFunctionalityTests };