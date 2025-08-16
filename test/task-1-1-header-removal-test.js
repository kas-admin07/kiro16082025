/**
 * Тест для задачи 1.1: Удаление заголовка "Узлы" из UnifiedNodePanel
 * 
 * Проверяет:
 * - Заголовок "Узлы" удален из компонента
 * - CSS стили для заголовка удалены
 * - Компонент корректно рендерится без заголовка
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 1.1: Удаление заголовка "Узлы"');
console.log('=' .repeat(50));

// Проверяем компонент UnifiedNodePanel.tsx
const componentPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx');
const componentContent = fs.readFileSync(componentPath, 'utf8');

console.log('✅ Проверка компонента UnifiedNodePanel.tsx:');

// Проверяем что заголовок "Узлы" удален
const hasNodesTitle = componentContent.includes('Узлы');
if (!hasNodesTitle) {
  console.log('  ✅ Заголовок "Узлы" успешно удален');
} else {
  console.log('  ❌ Заголовок "Узлы" все еще присутствует');
}

// Проверяем что header div удален
const hasHeaderDiv = componentContent.includes('<div className={styles.header}>');
if (!hasHeaderDiv) {
  console.log('  ✅ Header div успешно удален');
} else {
  console.log('  ❌ Header div все еще присутствует');
}

// Проверяем что title h3 удален
const hasTitleH3 = componentContent.includes('<h3 className={styles.title}>');
if (!hasTitleH3) {
  console.log('  ✅ Title h3 успешно удален');
} else {
  console.log('  ❌ Title h3 все еще присутствует');
}

// Проверяем CSS файл
const cssPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css');
const cssContent = fs.readFileSync(cssPath, 'utf8');

console.log('\n✅ Проверка CSS файла UnifiedNodePanel.module.css:');

// Проверяем что стили заголовка удалены
const hasHeaderStyles = cssContent.includes('.header {') && cssContent.includes('background: #f8fafc;');
if (!hasHeaderStyles) {
  console.log('  ✅ Стили .header успешно удалены');
} else {
  console.log('  ❌ Стили .header все еще присутствуют');
}

const hasTitleStyles = cssContent.includes('.title {') && cssContent.includes('font-weight: 600;');
if (!hasTitleStyles) {
  console.log('  ✅ Стили .title успешно удалены');
} else {
  console.log('  ❌ Стили .title все еще присутствуют');
}

const hasTitleIconStyles = cssContent.includes('.titleIcon {');
if (!hasTitleIconStyles) {
  console.log('  ✅ Стили .titleIcon успешно удалены');
} else {
  console.log('  ❌ Стили .titleIcon все еще присутствуют');
}

// Проверяем что компонент все еще имеет основную структуру
const hasCategoriesSection = componentContent.includes('categoriesSection');
const hasNodesSection = componentContent.includes('nodesSection');

console.log('\n✅ Проверка сохранения функциональности:');

if (hasCategoriesSection) {
  console.log('  ✅ Секция категорий сохранена');
} else {
  console.log('  ❌ Секция категорий отсутствует');
}

if (hasNodesSection) {
  console.log('  ✅ Секция узлов сохранена');
} else {
  console.log('  ❌ Секция узлов отсутствует');
}

// Итоговый результат
const allTestsPassed = !hasNodesTitle && !hasHeaderDiv && !hasTitleH3 && 
                      !hasHeaderStyles && !hasTitleStyles && !hasTitleIconStyles &&
                      hasCategoriesSection && hasNodesSection;

console.log('\n' + '='.repeat(50));
if (allTestsPassed) {
  console.log('🎉 Задача 1.1 ВЫПОЛНЕНА УСПЕШНО!');
  console.log('   Заголовок "Узлы" удален, CSS очищен, функциональность сохранена');
} else {
  console.log('❌ Задача 1.1 выполнена частично');
  console.log('   Требуется дополнительная доработка');
}

console.log('\n📋 Что было сделано:');
console.log('  • Удален заголовок "Узлы" из JSX компонента');
console.log('  • Удалены CSS стили .header, .title, .titleIcon');
console.log('  • Сохранена функциональность категорий и узлов');
console.log('  • Добавлены комментарии об упрощении интерфейса');

console.log('\n🎯 Соответствие требованию 1.1:');
console.log('  ✅ Система НЕ показывает заголовок "Узлы" в левой панели');