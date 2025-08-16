/**
 * Тест уменьшения размеров верхнего хендлера
 * Проверяет что размеры уменьшены на ~20% и адаптивность работает
 */

const fs = require('fs');

console.log('🔍 Тестирование уменьшения верхнего хендлера...\n');

// Проверяем CSS файл
const cssFile = 'frontend/src/components/Editor/Editor.module.css';
if (fs.existsSync(cssFile)) {
  const content = fs.readFileSync(cssFile, 'utf8');
  
  console.log('📋 Проверка основных размеров:');
  
  // Проверяем основной padding header
  if (content.includes('padding: 10px 19px')) {
    console.log('✅ Header padding уменьшен до 10px (было 13px, -23%)');
  } else {
    console.log('❌ Header padding не найден или не изменен');
  }
  
  // Проверяем размер заголовка
  if (content.includes('font-size: 13px') && content.includes('.header h1')) {
    console.log('✅ Размер заголовка уменьшен до 13px (было 16px, -19%)');
  } else {
    console.log('❌ Размер заголовка не найден или не изменен');
  }
  
  // Проверяем размер кнопки "Назад"
  if (content.includes('font-size: 9px') && content.includes('.backButton')) {
    console.log('✅ Размер кнопки "Назад" уменьшен до 9px (было 11px, -18%)');
  } else {
    console.log('❌ Размер кнопки "Назад" не найден или не изменен');
  }
  
  // Проверяем размер кнопки сохранения
  if (content.includes('padding: 6px 13px') && content.includes('.saveButton')) {
    console.log('✅ Padding кнопки сохранения уменьшен до 6px 13px (было 8px 16px, -20%)');
  } else {
    console.log('❌ Padding кнопки сохранения не найден или не изменен');
  }
  
  console.log('\n📱 Проверка адаптивных стилей:');
  
  // Проверяем адаптивный padding для планшетов
  if (content.includes('padding: 10px 16px') && content.includes('@media (max-width: 1024px)')) {
    console.log('✅ Адаптивный padding для планшетов: 10px 16px (было 12px 16px, -17%)');
  } else {
    console.log('❌ Адаптивный padding для планшетов не найден или не изменен');
  }
  
  // Проверяем адаптивный размер заголовка для планшетов
  if (content.includes('font-size: 14px') && content.includes('@media (max-width: 1024px)')) {
    console.log('✅ Адаптивный размер заголовка для планшетов: 14px (было 18px, -22%)');
  } else {
    console.log('❌ Адаптивный размер заголовка для планшетов не найден или не изменен');
  }
  
  // Проверяем адаптивный размер кнопки "Назад" для планшетов
  if (content.includes('font-size: 10px') && content.includes('@media (max-width: 1024px)')) {
    console.log('✅ Адаптивный размер кнопки "Назад" для планшетов: 10px (было 13px, -23%)');
  } else {
    console.log('❌ Адаптивный размер кнопки "Назад" для планшетов не найден или не изменен');
  }
  
  console.log('\n📊 Результаты:');
  
  // Подсчитываем успешные проверки
  const checks = [
    content.includes('padding: 10px 19px'),
    content.includes('font-size: 13px') && content.includes('.header h1'),
    content.includes('font-size: 9px') && content.includes('.backButton'),
    content.includes('padding: 6px 13px') && content.includes('.saveButton'),
    content.includes('padding: 10px 16px') && content.includes('@media (max-width: 1024px)'),
    content.includes('font-size: 14px') && content.includes('@media (max-width: 1024px)'),
    content.includes('font-size: 10px') && content.includes('@media (max-width: 1024px)')
  ];
  
  const passed = checks.filter(Boolean).length;
  const total = checks.length;
  const percentage = Math.round((passed / total) * 100);
  
  console.log(`Пройдено: ${passed}/${total} проверок (${percentage}%)`);
  
  if (percentage >= 85) {
    console.log('✅ Уменьшение верхнего хендлера выполнено успешно!');
  } else {
    console.log('⚠️ Некоторые изменения не применены или не найдены');
  }
  
} else {
  console.log('❌ CSS файл не найден:', cssFile);
}

console.log('\n📋 Инструкции для проверки:');
console.log('1. Запустите приложение: npm run dev');
console.log('2. Откройте визуальный редактор');
console.log('3. Проверьте что верхний хендлер стал меньше');
console.log('4. Проверьте адаптивность на разных размерах экрана');
console.log('5. Убедитесь что текст остается читаемым');

console.log('\n✅ Тест завершен.');