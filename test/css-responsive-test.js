/**
 * Тест CSS адаптивности без браузера
 * Проверяет медиа-запросы и адаптивные стили в CSS файлах
 */

const fs = require('fs');
const path = require('path');

console.log('🎨 Запуск тестов CSS адаптивности...\n');

let allTestsPassed = true;
const testResults = [];

// Пути к CSS файлам для проверки
const cssFiles = [
  'frontend/src/App.css',
  'frontend/src/index.css',
  'frontend/src/components/Editor/MultiNode/MultiNode.module.css',
  'frontend/src/components/Dashboard/Dashboard.module.css',
  'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css',
  'frontend/src/components/Editor/ButtonLayout/ButtonLayoutRenderer.module.css',
  'frontend/src/components/Editor/BidirectionalEdge/BidirectionalEdge.module.css',
  'frontend/src/components/Editor/ColorZones/ColorZone.module.css'
];

// Обязательные медиа-запросы для адаптивности
const requiredMediaQueries = [
  { query: '@media.*max-width.*768px', description: 'Планшетные устройства' },
  { query: '@media.*max-width.*480px', description: 'Мобильные устройства' },
  { query: '@media.*min-width.*1024px', description: 'Десктопные устройства' }
];

// Адаптивные CSS свойства
const responsiveProperties = [
  'flex-direction',
  'display: none',
  'display: block',
  'width: 100%',
  'max-width',
  'min-width',
  'overflow',
  'font-size'
];

function runCSSResponsiveTests() {
  console.log('🔍 Анализ CSS файлов на адаптивность...');
  
  cssFiles.forEach(filePath => {
    const fullPath = path.join(process.cwd(), filePath);
    
    if (!fs.existsSync(fullPath)) {
      console.log(`⚠️  Файл не найден: ${filePath}`);
      return;
    }
    
    console.log(`\n📄 Анализ файла: ${filePath}`);
    
    const cssContent = fs.readFileSync(fullPath, 'utf8');
    const fileResults = analyzeCSSFile(cssContent, filePath);
    testResults.push(fileResults);
  });
  
  // Проверка общих требований к адаптивности
  checkOverallResponsiveness();
  
  // Вывод результатов
  printCSSTestResults();
}

function analyzeCSSFile(cssContent, filePath) {
  const results = {
    file: filePath,
    hasMediaQueries: false,
    mediaQueries: [],
    responsiveProperties: [],
    issues: [],
    score: 0
  };
  
  // Поиск медиа-запросов
  const mediaQueryRegex = /@media[^{]+\{[^}]*\}/g;
  const mediaQueries = cssContent.match(mediaQueryRegex) || [];
  
  results.hasMediaQueries = mediaQueries.length > 0;
  results.mediaQueries = mediaQueries;
  
  console.log(`  📱 Медиа-запросы найдены: ${results.hasMediaQueries ? '✅' : '❌'} (${mediaQueries.length})`);
  
  // Проверка обязательных медиа-запросов
  requiredMediaQueries.forEach(required => {
    const regex = new RegExp(required.query, 'i');
    const found = cssContent.match(regex);
    
    if (found) {
      console.log(`    ✅ ${required.description}: найден`);
      results.score += 20;
    } else {
      console.log(`    ❌ ${required.description}: не найден`);
      results.issues.push(`Отсутствует медиа-запрос для ${required.description}`);
      allTestsPassed = false;
    }
  });
  
  // Поиск адаптивных свойств
  responsiveProperties.forEach(property => {
    if (cssContent.includes(property)) {
      results.responsiveProperties.push(property);
      results.score += 5;
    }
  });
  
  console.log(`  🎯 Адаптивные свойства: ${results.responsiveProperties.length}`);
  results.responsiveProperties.forEach(prop => {
    console.log(`    ✅ ${prop}`);
  });
  
  // Проверка проблемных паттернов
  checkProblematicPatterns(cssContent, results);
  
  // Финальная оценка
  results.score = Math.min(100, results.score);
  console.log(`  📊 Оценка адаптивности: ${results.score}/100`);
  
  return results;
}

function checkProblematicPatterns(cssContent, results) {
  const problematicPatterns = [
    { pattern: /width:\s*\d+px(?!.*@media)/g, issue: 'Фиксированная ширина без медиа-запросов' },
    { pattern: /height:\s*\d+px(?!.*@media)/g, issue: 'Фиксированная высота без медиа-запросов' },
    { pattern: /font-size:\s*\d+px(?!.*@media)/g, issue: 'Фиксированный размер шрифта' },
    { pattern: /overflow:\s*hidden/g, issue: 'Скрытый overflow (может обрезать контент на мобильных)' }
  ];
  
  console.log(`  ⚠️  Проверка проблемных паттернов:`);
  
  problematicPatterns.forEach(({ pattern, issue }) => {
    const matches = cssContent.match(pattern);
    if (matches && matches.length > 0) {
      console.log(`    ⚠️  ${issue}: ${matches.length} случаев`);
      results.issues.push(`${issue}: ${matches.length} случаев`);
      results.score -= 10;
    } else {
      console.log(`    ✅ ${issue}: не найдено`);
    }
  });
}

function checkOverallResponsiveness() {
  console.log('\n🌐 Проверка общих требований к адаптивности...');
  
  const overallResults = {
    hasViewportMeta: false,
    hasFlexbox: false,
    hasGrid: false,
    hasResponsiveImages: false
  };
  
  // Проверка viewport meta в HTML
  const htmlFiles = ['frontend/index.html'];
  
  htmlFiles.forEach(htmlFile => {
    const fullPath = path.join(process.cwd(), htmlFile);
    if (fs.existsSync(fullPath)) {
      const htmlContent = fs.readFileSync(fullPath, 'utf8');
      if (htmlContent.includes('viewport')) {
        overallResults.hasViewportMeta = true;
      }
    }
  });
  
  // Проверка использования современных CSS технологий
  const allCSSContent = cssFiles
    .filter(file => fs.existsSync(path.join(process.cwd(), file)))
    .map(file => fs.readFileSync(path.join(process.cwd(), file), 'utf8'))
    .join('\n');
  
  overallResults.hasFlexbox = /display:\s*flex|flex-direction|justify-content|align-items/.test(allCSSContent);
  overallResults.hasGrid = /display:\s*grid|grid-template|grid-gap/.test(allCSSContent);
  overallResults.hasResponsiveImages = /max-width:\s*100%|width:\s*100%/.test(allCSSContent);
  
  console.log(`  📱 Viewport meta тег: ${overallResults.hasViewportMeta ? '✅' : '❌'}`);
  console.log(`  📦 Flexbox используется: ${overallResults.hasFlexbox ? '✅' : '❌'}`);
  console.log(`  🔲 CSS Grid используется: ${overallResults.hasGrid ? '✅' : '❌'}`);
  console.log(`  🖼️  Адаптивные изображения: ${overallResults.hasResponsiveImages ? '✅' : '❌'}`);
  
  if (!overallResults.hasViewportMeta) {
    allTestsPassed = false;
  }
}

function printCSSTestResults() {
  console.log('\n📊 СВОДКА РЕЗУЛЬТАТОВ CSS ТЕСТИРОВАНИЯ');
  console.log('=' .repeat(60));
  
  testResults.forEach(result => {
    console.log(`\n📄 ${result.file}:`);
    console.log(`  📊 Оценка: ${result.score}/100`);
    console.log(`  📱 Медиа-запросы: ${result.mediaQueries.length}`);
    console.log(`  🎯 Адаптивные свойства: ${result.responsiveProperties.length}`);
    
    if (result.issues.length > 0) {
      console.log(`  ⚠️  Проблемы:`);
      result.issues.forEach(issue => {
        console.log(`    - ${issue}`);
      });
    }
  });
  
  const averageScore = testResults.length > 0 
    ? Math.round(testResults.reduce((sum, r) => sum + r.score, 0) / testResults.length)
    : 0;
  
  console.log('\n' + '=' .repeat(60));
  console.log(`📈 Средняя оценка адаптивности: ${averageScore}/100`);
  console.log(allTestsPassed ? '🎉 ВСЕ CSS ТЕСТЫ ПРОШЛИ УСПЕШНО!' : '⚠️  НЕКОТОРЫЕ CSS ТЕСТЫ НЕ ПРОШЛИ');
}

// Генерация рекомендаций по улучшению
function generateRecommendations() {
  console.log('\n💡 РЕКОМЕНДАЦИИ ПО УЛУЧШЕНИЮ АДАПТИВНОСТИ:');
  console.log('=' .repeat(60));
  
  const recommendations = [];
  
  // Анализ результатов и генерация рекомендаций
  testResults.forEach(result => {
    if (result.score < 70) {
      recommendations.push(`📄 ${result.file}: Низкая оценка адаптивности (${result.score}/100)`);
      
      if (result.mediaQueries.length === 0) {
        recommendations.push(`  - Добавить медиа-запросы для мобильных устройств`);
      }
      
      if (result.responsiveProperties.length < 3) {
        recommendations.push(`  - Использовать больше адаптивных CSS свойств`);
      }
    }
  });
  
  if (recommendations.length === 0) {
    console.log('✅ Адаптивность на хорошем уровне! Дополнительные улучшения не требуются.');
  } else {
    recommendations.forEach(rec => console.log(rec));
    
    console.log('\n🔧 Общие рекомендации:');
    console.log('  1. Используйте относительные единицы (%, em, rem) вместо px');
    console.log('  2. Добавьте медиа-запросы для основных breakpoints');
    console.log('  3. Используйте Flexbox или CSS Grid для адаптивных макетов');
    console.log('  4. Тестируйте на реальных устройствах');
  }
}

// Основная функция
function main() {
  console.log('🎨 CSS Responsive Design Tester');
  console.log('Проверка адаптивности CSS без браузера\n');
  
  runCSSResponsiveTests();
  generateRecommendations();
  
  process.exit(allTestsPassed ? 0 : 1);
}

// Запуск тестов
if (require.main === module) {
  main();
}

module.exports = { runCSSResponsiveTests, analyzeCSSFile };