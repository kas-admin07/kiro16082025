/**
 * Диагностика видимости узлов на канвасе
 * Проверяем основные компоненты узлов
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 ДИАГНОСТИКА ВИДИМОСТИ УЗЛОВ');
console.log('================================');

// Проверяем основные файлы узлов
const nodeFiles = [
    'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
    'frontend/src/components/Editor/CustomNodes/CustomNodes.module.css',
    'frontend/src/components/Editor/CustomNodes/index.ts',
    'frontend/src/components/Editor/Editor.tsx'
];

nodeFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - существует`);
        const content = fs.readFileSync(file, 'utf8');
        
        if (file.includes('ImprovedNode.tsx')) {
            // Проверяем основные стили
            if (content.includes('display:')) {
                console.log('   📋 Найдены display стили');
            }
            if (content.includes('visibility:')) {
                console.log('   📋 Найдены visibility стили');
            }
            if (content.includes('opacity:')) {
                console.log('   📋 Найдены opacity стили');
            }
        }
        
        if (file.includes('Editor.tsx')) {
            // Проверяем импорт ImprovedNode
            if (content.includes('ImprovedNode')) {
                console.log('   📋 ImprovedNode импортирован в Editor');
            } else {
                console.log('   ❌ ImprovedNode НЕ импортирован в Editor');
            }
        }
    } else {
        console.log(`❌ ${file} - НЕ НАЙДЕН`);
    }
});

// Проверяем собранные файлы
console.log('\n🏗️ ПРОВЕРКА СОБРАННЫХ ФАЙЛОВ:');
const distFiles = [
    'public/dist/index.html',
    'public/dist/assets'
];

distFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - существует`);
        if (file.includes('index.html')) {
            const content = fs.readFileSync(file, 'utf8');
            console.log('   📋 HTML файл содержит:', content.length, 'символов');
        }
    } else {
        console.log(`❌ ${file} - НЕ НАЙДЕН`);
    }
});

console.log('\n🎯 РЕКОМЕНДАЦИИ:');
console.log('1. Проверить импорт ImprovedNode в Editor.tsx');
console.log('2. Проверить CSS стили узлов');
console.log('3. Проверить nodeTypes в ReactFlow');
console.log('4. Убедиться что узлы не скрыты CSS');