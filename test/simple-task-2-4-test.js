/**
 * Простой тест для задачи 2.4: Оптимизация размеров узлов
 */
const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 2.4: Оптимизация размеров узлов');
console.log('='.repeat(60));

try {
  // Проверяем CSS файл
  const cssPath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/CustomNodes.module.css');
  const cssContent = fs.readFileSync(cssPath, 'utf8');
  
  let tests = 0;
  let passed = 0;
  
  // Тест 1: Компактные размеры
  tests++;
  if (cssContent.includes('min-width: 160px') && cssContent.includes('max-width: 220px')) {
    console.log('✅ Компактные размеры узлов');
    passed++;
  } else {
    console.log('❌ Компактные размеры узлов');
  }
  
  // Тест 2: Компактные отступы
  tests++;
  if (cssContent.includes('padding: 10px 12px') && cssContent.includes('padding: 8px 12px')) {
    console.log('✅ Компактные отступы');
    passed++;
  } else {
    console.log('❌ Компактные отступы');
  }
  
  // Тест 3: Компактные шрифты
  tests++;
  if (cssContent.includes('font-size: 11px') && cssContent.includes('font-size: 8px')) {
    console.log('✅ Компактные размеры шрифтов');
    passed++;
  } else {
    console.log('❌ Компактные размеры шрифтов');
  }
  
  // Тест 4: Адаптивность
  tests++;
  if (cssContent.includes('@media (max-width: 768px)')) {
    console.log('✅ Адаптивные размеры для мобильных');
    passed++;
  } else {
    console.log('❌ Адаптивные размеры для мобильных');
  }
  
  // Тест 5: Оптимизированные handles
  tests++;
  if (cssContent.includes('width: 14px') && cssContent.includes('height: 14px')) {
    console.log('✅ Оптимизированные точки соединения');
    passed++;
  } else {
    console.log('❌ Оптимизированные точки соединения');
  }
  
  console.log('\\n' + '='.repeat(60));
  console.log(`📊 Результат: ${passed}/${tests} тестов пройдено`);
  
  if (passed === tests) {
    console.log('🎉 Все тесты пройдены! Задача 2.4 выполнена.');
    console.log('\\n📏 Оптимизации:');
    console.log('   📦 Узлы: 160px-220px (компактные размеры)');
    console.log('   📄 Отступы: 10px 12px, 8px 12px (оптимизированы)');
    console.log('   🔤 Шрифты: 8px-13px (читаемые и компактные)');
    console.log('   📱 Адаптивность: поддержка мобильных устройств');
    console.log('   🔗 Handles: 14x14px (оптимальные для соединений)');
  } else {
    console.log('❌ Некоторые тесты не пройдены.');
  }
  
} catch (error) {
  console.log('❌ Ошибка при выполнении теста:', error.message);
}

console.log('\\n🔄 Для проверки в браузере:');
console.log('   1. npm run dev');
console.log('   2. Откройте редактор ботов');
console.log('   3. Проверьте компактность узлов');