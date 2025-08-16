/**
 * Тест исправления скроллинга редактора
 * Проверяет что редактор корректно адаптируется к размеру окна и поддерживает прокрутку
 */

const fs = require('fs');
const path = require('path');

console.log('📱 Тестирование исправления скроллинга...\n');

// Проверяем измененные CSS файлы
const cssFiles = [
  'frontend/src/App.css',
  'frontend/src/components/Editor/Editor.module.css',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css'
];

console.log('📁 Проверка CSS файлов:');

cssFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    
    if (file.includes('App.css')) {
      // Проверяем глобальные стили
      if (content.includes('min-height: 100vh') && content.includes('height: auto')) {
        console.log(`✅ ${file} - адаптивная высота`);
      } else {
        console.log(`❌ ${file} - фиксированная высота`);
      }
      
      if (content.includes('overflow-y: auto')) {
        console.log(`✅ ${file} - поддержка вертикальной прокрутки`);
      } else {
        console.log(`❌ ${file} - нет поддержки прокрутки`);
      }
      
      if (content.includes('::-webkit-scrollbar')) {
        console.log(`✅ ${file} - кастомные стили скроллбара`);
      } else {
        console.log(`❌ ${file} - нет стилей скроллбара`);
      }
    }
    
    if (file.includes('Editor.module.css')) {
      // Проверяем стили основного редактора
      if (content.includes('min-height: 100vh') && content.includes('height: auto')) {
        console.log(`✅ ${file} - адаптивная высота редактора`);
      } else {
        console.log(`❌ ${file} - фиксированная высота редактора`);
      }
    }
    
    if (file.includes('IntegratedEditor.module.css')) {
      // Проверяем стили интегрированного редактора
      if (content.includes('min-height: 100vh') && content.includes('height: auto')) {
        console.log(`✅ ${file} - адаптивная высота интегрированного редактора`);
      } else {
        console.log(`❌ ${file} - фиксированная высота интегрированного редактора`);
      }
      
      if (content.includes('overflow: auto')) {
        console.log(`✅ ${file} - поддержка прокрутки контейнера`);
      } else {
        console.log(`❌ ${file} - нет прокрутки контейнера`);
      }
      
      // Проверяем адаптивные стили
      const mediaQueries = [
        '@media (max-width: 1024px)',
        '@media (max-width: 768px)', 
        '@media (max-width: 480px)'
      ];
      
      let mediaQueriesFound = 0;
      mediaQueries.forEach(query => {
        if (content.includes(query)) {
          mediaQueriesFound++;
        }
      });
      
      if (mediaQueriesFound >= 3) {
        console.log(`✅ ${file} - полная адаптивность (${mediaQueriesFound} breakpoints)`);
      } else {
        console.log(`⚠️ ${file} - частичная адаптивность (${mediaQueriesFound} breakpoints)`);
      }
      
      // Проверяем overflow-y: auto для панелей
      if (content.includes('overflow-y: auto')) {
        console.log(`✅ ${file} - прокрутка для панелей`);
      } else {
        console.log(`❌ ${file} - нет прокрутки для панелей`);
      }
    }
  } else {
    console.log(`❌ ${file} - файл не найден`);
  }
});

console.log('\n🔍 Проверка ключевых изменений:');

// Проверяем App.css
const appCssPath = 'frontend/src/App.css';
if (fs.existsSync(appCssPath)) {
  const content = fs.readFileSync(appCssPath, 'utf8');
  
  // Проверяем основные изменения
  const checks = [
    { pattern: 'min-height: 100vh', name: 'Минимальная высота вместо фиксированной' },
    { pattern: 'height: auto', name: 'Автоматическая высота' },
    { pattern: 'overflow-y: auto', name: 'Вертикальная прокрутка' },
    { pattern: 'scroll-behavior: smooth', name: 'Плавная прокрутка' },
    { pattern: '::-webkit-scrollbar', name: 'Кастомные стили скроллбара' }
  ];
  
  checks.forEach(check => {
    if (content.includes(check.pattern)) {
      console.log(`✅ App.css: ${check.name}`);
    } else {
      console.log(`❌ App.css: ${check.name} - не найдено`);
    }
  });
}

// Проверяем IntegratedEditor.module.css
const integratedEditorCssPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css';
if (fs.existsSync(integratedEditorCssPath)) {
  const content = fs.readFileSync(integratedEditorCssPath, 'utf8');
  
  // Проверяем адаптивные изменения
  const responsiveChecks = [
    { pattern: 'min-height: 100vh', name: 'Адаптивная высота редактора' },
    { pattern: 'overflow: auto', name: 'Прокрутка основного контейнера' },
    { pattern: 'max-height: 200px', name: 'Ограничение высоты панелей' },
    { pattern: 'overflow-y: auto', name: 'Прокрутка панелей' },
    { pattern: '@media (max-width: 480px)', name: 'Поддержка мобильных устройств' }
  ];
  
  responsiveChecks.forEach(check => {
    if (content.includes(check.pattern)) {
      console.log(`✅ IntegratedEditor: ${check.name}`);
    } else {
      console.log(`❌ IntegratedEditor: ${check.name} - не найдено`);
    }
  });
}

console.log('\n📋 Инструкции для ручного тестирования:');
console.log('1. Запустите приложение: npm run dev');
console.log('2. Откройте визуальный редактор');
console.log('3. Проверьте адаптивность:');
console.log('   - Уменьшите размер окна браузера');
console.log('   - Проверьте что появляется прокрутка');
console.log('   - Убедитесь что все панели остаются доступными');
console.log('4. Проверьте на разных размерах экрана:');
console.log('   - Desktop (>1024px)');
console.log('   - Tablet (768px-1024px)');
console.log('   - Mobile (480px-768px)');
console.log('   - Small Mobile (<480px)');
console.log('5. Проверьте что прокрутка работает плавно');

console.log('\n✅ Тест скроллинга завершен.');