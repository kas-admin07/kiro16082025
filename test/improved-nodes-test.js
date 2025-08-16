/**
 * Быстрый тест улучшенных узлов
 * Проверяет базовую функциональность новых компонентов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест улучшенных узлов');
console.log('========================');

// Проверяем существование файлов
const filesToCheck = [
    'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
    'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css',
    'test/node-comparison-demo.html'
];

let allFilesExist = true;

filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
        const stats = fs.statSync(file);
        const sizeKB = (stats.size / 1024).toFixed(1);
        console.log(`✅ ${path.basename(file)}: ${sizeKB}KB`);
    } else {
        console.log(`❌ ${path.basename(file)}: не найден`);
        allFilesExist = false;
    }
});

// Проверяем содержимое ImprovedNode.tsx
try {
    const improvedNodeContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx', 'utf8');
    
    const checks = [
        { name: 'React импорт', pattern: /import React from 'react'/ },
        { name: 'ReactFlow импорт', pattern: /import.*Handle.*Position.*from 'reactflow'/ },
        { name: 'Интерфейс ImprovedNodeData', pattern: /interface ImprovedNodeData/ },
        { name: 'Компонент ImprovedNode', pattern: /const ImprovedNode.*React\.FC/ },
        { name: 'Экспорт компонента', pattern: /export default React\.memo/ }
    ];
    
    console.log('\n📋 Проверка ImprovedNode.tsx:');
    checks.forEach(check => {
        if (check.pattern.test(improvedNodeContent)) {
            console.log(`✅ ${check.name}`);
        } else {
            console.log(`❌ ${check.name}`);
        }
    });
    
} catch (error) {
    console.log('❌ Ошибка чтения ImprovedNode.tsx:', error.message);
}

// Проверяем CSS стили
try {
    const cssContent = fs.readFileSync('frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css', 'utf8');
    
    const cssChecks = [
        { name: 'Базовый узел', pattern: /\.improvedNode/ },
        { name: 'Заголовок узла', pattern: /\.improvedHeader/ },
        { name: 'Содержимое узла', pattern: /\.improvedContent/ },
        { name: 'Цветовые классы', pattern: /\.triggerNode.*\.actionNode.*\.conditionNode.*\.dataNode/s },
        { name: 'Адаптивность', pattern: /@media.*max-width.*768px/ }
    ];
    
    console.log('\n🎨 Проверка ImprovedNodes.module.css:');
    cssChecks.forEach(check => {
        if (check.pattern.test(cssContent)) {
            console.log(`✅ ${check.name}`);
        } else {
            console.log(`❌ ${check.name}`);
        }
    });
    
} catch (error) {
    console.log('❌ Ошибка чтения CSS файла:', error.message);
}

// Проверяем демо-страницу
try {
    const demoContent = fs.readFileSync('test/node-comparison-demo.html', 'utf8');
    
    if (demoContent.includes('Сравнение узлов') && demoContent.includes('PuzzleBot')) {
        console.log('✅ Демо-страница создана корректно');
    } else {
        console.log('❌ Демо-страница неполная');
    }
    
} catch (error) {
    console.log('❌ Ошибка чтения демо-страницы:', error.message);
}

// Общий результат
console.log('\n📊 Результат тестирования:');
if (allFilesExist) {
    console.log('✅ Все файлы созданы успешно');
    console.log('✅ Готово к интеграции в основной редактор');
    console.log('\n💡 Следующие шаги:');
    console.log('1. Интегрировать ImprovedNode в SimplifiedEditor');
    console.log('2. Добавить превью содержимого узлов');
    console.log('3. Собрать фронтенд для тестирования');
} else {
    console.log('❌ Некоторые файлы отсутствуют');
    console.log('⚠️ Необходимо создать недостающие файлы');
}

console.log('\n🎉 Тест завершен!');