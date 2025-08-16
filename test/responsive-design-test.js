/**
 * Тест адаптивности интерфейса редактора
 * Проверяет responsive design на разных разрешениях экрана
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

console.log('📱 Запуск тестов адаптивности интерфейса редактора...\n');

// Конфигурация тестирования
const config = {
  baseUrl: 'http://localhost:3002',
  timeout: 60000,
  navigationTimeout: 45000,
  viewports: [
    { name: 'Мобильный (320px)', width: 320, height: 568 },
    { name: 'Мобильный (375px)', width: 375, height: 667 },
    { name: 'Планшет (768px)', width: 768, height: 1024 },
    { name: 'Планшет (1024px)', width: 1024, height: 768 },
    { name: 'Десктоп (1280px)', width: 1280, height: 720 },
    { name: 'Десктоп (1920px)', width: 1920, height: 1080 }
  ]
};

// URL для тестирования
const testUrl = config.baseUrl;
const editorUrl = `${config.baseUrl}/editor/test_visual_editor`;

let allTestsPassed = true;
let browser;

async function runResponsiveTests() {
  try {
    // Запуск браузера
    console.log('🚀 Запуск браузера для тестирования...');
    browser = await puppeteer.launch({ 
      headless: false, // Показываем браузер для визуального контроля
      defaultViewport: null,
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ],
      protocolTimeout: 60000
    });

    const page = await browser.newPage();

    // Тестирование каждого разрешения
    for (const viewport of config.viewports) {
      console.log(`\n📐 Тестирование разрешения: ${viewport.name} (${viewport.width}x${viewport.height})`);
      
      await page.setViewport({
        width: viewport.width,
        height: viewport.height
      });

      // Тест главной страницы
      await testMainPage(page, viewport);
      
      // Тест редактора (только для больших экранов)
      if (viewport.width >= 768) {
        await testEditor(page, viewport);
      } else {
        console.log(`  ⏭️  Пропуск тестирования редактора для мобильного разрешения`);
      }
      
      // Пауза для визуального контроля
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n📊 Результаты тестирования адаптивности:');
    console.log(allTestsPassed ? '✅ Все тесты адаптивности прошли успешно!' : '❌ Некоторые тесты адаптивности не прошли');

  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
    allTestsPassed = false;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Тестирование главной страницы
async function testMainPage(page, viewport) {
  try {
    await page.goto(testUrl, { 
      waitUntil: 'domcontentloaded',
      timeout: config.navigationTimeout 
    });
    
    // Проверка загрузки страницы
    const title = await page.title();
    console.log(`  📄 Заголовок страницы: ${title}`);
    
    // Проверка основных элементов интерфейса
    const elements = await page.evaluate(() => {
      const header = document.querySelector('header, .header, nav');
      const main = document.querySelector('main, .main-content, #root');
      const sidebar = document.querySelector('.sidebar, .left-panel, .node-library');
      
      return {
        hasHeader: !!header,
        hasMain: !!main,
        hasSidebar: !!sidebar,
        headerVisible: header ? window.getComputedStyle(header).display !== 'none' : false,
        mainVisible: main ? window.getComputedStyle(main).display !== 'none' : false,
        sidebarVisible: sidebar ? window.getComputedStyle(sidebar).display !== 'none' : false
      };
    });
    
    console.log(`  🎯 Основные элементы:`);
    console.log(`    Header: ${elements.hasHeader ? '✅' : '❌'} (видимый: ${elements.headerVisible ? '✅' : '❌'})`);
    console.log(`    Main: ${elements.hasMain ? '✅' : '❌'} (видимый: ${elements.mainVisible ? '✅' : '❌'})`);
    console.log(`    Sidebar: ${elements.hasSidebar ? '✅' : '❌'} (видимый: ${elements.sidebarVisible ? '✅' : '❌'})`);
    
    if (!elements.hasMain || !elements.mainVisible) {
      allTestsPassed = false;
    }
    
  } catch (error) {
    console.log(`  ❌ Ошибка тестирования главной страницы: ${error.message}`);
    allTestsPassed = false;
  }
}

// Тестирование редактора
async function testEditor(page, viewport) {
  try {
    await page.goto(editorUrl, { 
      waitUntil: 'domcontentloaded',
      timeout: config.navigationTimeout 
    });
    
    // Ожидание загрузки React компонентов
    await page.waitForSelector('#root', { timeout: config.timeout });
    
    // Дополнительное ожидание для загрузки редактора
    await page.waitForTimeout(2000);
    
    // Проверка элементов редактора
    const editorElements = await page.evaluate(() => {
      const canvas = document.querySelector('.react-flow, .editor-canvas, canvas');
      const nodeLibrary = document.querySelector('.node-library, .sidebar');
      const propertyPanel = document.querySelector('.property-panel, .properties');
      const toolbar = document.querySelector('.toolbar, .editor-toolbar');
      
      return {
        hasCanvas: !!canvas,
        hasNodeLibrary: !!nodeLibrary,
        hasPropertyPanel: !!propertyPanel,
        hasToolbar: !!toolbar,
        canvasVisible: canvas ? window.getComputedStyle(canvas).display !== 'none' : false,
        nodeLibraryVisible: nodeLibrary ? window.getComputedStyle(nodeLibrary).display !== 'none' : false
      };
    });
    
    console.log(`  🎨 Элементы редактора:`);
    console.log(`    Canvas: ${editorElements.hasCanvas ? '✅' : '❌'} (видимый: ${editorElements.canvasVisible ? '✅' : '❌'})`);
    console.log(`    Библиотека узлов: ${editorElements.hasNodeLibrary ? '✅' : '❌'} (видимая: ${editorElements.nodeLibraryVisible ? '✅' : '❌'})`);
    console.log(`    Панель свойств: ${editorElements.hasPropertyPanel ? '✅' : '❌'}`);
    console.log(`    Панель инструментов: ${editorElements.hasToolbar ? '✅' : '❌'}`);
    
    // Проверка адаптивности для мобильных устройств
    if (viewport.width <= 768) {
      const mobileAdaptation = await page.evaluate(() => {
        const sidebar = document.querySelector('.sidebar, .node-library');
        const canvas = document.querySelector('.react-flow, .editor-canvas');
        
        return {
          sidebarCollapsed: sidebar ? sidebar.classList.contains('collapsed') || 
                           window.getComputedStyle(sidebar).width === '0px' : false,
          canvasFullWidth: canvas ? parseInt(window.getComputedStyle(canvas).width) > viewport.width * 0.8 : false
        };
      });
      
      console.log(`  📱 Мобильная адаптация:`);
      console.log(`    Боковая панель свернута: ${mobileAdaptation.sidebarCollapsed ? '✅' : '❌'}`);
      console.log(`    Canvas занимает полную ширину: ${mobileAdaptation.canvasFullWidth ? '✅' : '❌'}`);
    }
    
    // Проверка читаемости текста
    const textReadability = await page.evaluate(() => {
      const textElements = document.querySelectorAll('span, p, div, button, label');
      let minFontSize = Infinity;
      let hasSmallText = false;
      
      textElements.forEach(el => {
        const style = window.getComputedStyle(el);
        const fontSize = parseInt(style.fontSize);
        if (fontSize > 0 && fontSize < minFontSize) {
          minFontSize = fontSize;
        }
        if (fontSize > 0 && fontSize < 12) {
          hasSmallText = true;
        }
      });
      
      return {
        minFontSize: minFontSize === Infinity ? 0 : minFontSize,
        hasSmallText
      };
    });
    
    console.log(`  📖 Читаемость текста:`);
    console.log(`    Минимальный размер шрифта: ${textReadability.minFontSize}px`);
    console.log(`    Есть слишком мелкий текст (<12px): ${textReadability.hasSmallText ? '❌' : '✅'}`);
    
    if (!editorElements.hasCanvas || !editorElements.canvasVisible) {
      allTestsPassed = false;
    }
    
    if (textReadability.hasSmallText) {
      allTestsPassed = false;
    }
    
  } catch (error) {
    console.log(`  ❌ Ошибка тестирования редактора: ${error.message}`);
    // Попытка получить больше информации об ошибке
    try {
      const url = await page.url();
      console.log(`  🔗 Текущий URL: ${url}`);
    } catch (e) {
      // Игнорируем ошибки получения URL
    }
    allTestsPassed = false;
  }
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
  
  await runResponsiveTests();
  
  process.exit(allTestsPassed ? 0 : 1);
}

// Запуск тестов
if (require.main === module) {
  main();
}

module.exports = { runResponsiveTests };