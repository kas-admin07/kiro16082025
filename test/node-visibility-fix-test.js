/**
 * Экстренное исправление видимости узлов
 * Проверяем и исправляем проблемы с отображением узлов
 */

const fs = require('fs');
const path = require('path');

console.log('🚨 ЭКСТРЕННОЕ ИСПРАВЛЕНИЕ ВИДИМОСТИ УЗЛОВ');
console.log('==========================================');

// Проверяем основные файлы
const files = [
    'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
    'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css',
    'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx'
];

files.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - существует`);
    } else {
        console.log(`❌ ${file} - НЕ НАЙДЕН!`);
    }
});

// Проверяем собранные файлы
console.log('\n🏗️ ПРОВЕРКА СБОРКИ:');
if (fs.existsSync('public/dist')) {
    const distFiles = fs.readdirSync('public/dist');
    console.log('Файлы в dist:', distFiles.length);
    
    // Проверяем наличие CSS файлов
    const cssFiles = distFiles.filter(f => f.endsWith('.css'));
    console.log('CSS файлы:', cssFiles.length);
    
    // Проверяем наличие JS файлов
    const jsFiles = distFiles.filter(f => f.endsWith('.js'));
    console.log('JS файлы:', jsFiles.length);
} else {
    console.log('❌ Папка public/dist не найдена!');
}

console.log('\n🎯 ВОЗМОЖНЫЕ ПРИЧИНЫ:');
console.log('1. Узлы скрыты CSS стилями');
console.log('2. Проблема с nodeTypes в ReactFlow');
console.log('3. Ошибка в ImprovedNode компоненте');
console.log('4. Проблема с данными узлов');

console.log('\n🔧 РЕКОМЕНДУЕМЫЕ ДЕЙСТВИЯ:');
console.log('1. Проверить консоль браузера на ошибки');
console.log('2. Убедиться что узлы загружаются в ReactFlow');
console.log('3. Проверить CSS стили на скрытие элементов');
console.log('4. Проверить данные узлов в состоянии');