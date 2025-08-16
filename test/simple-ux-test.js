// Простой тест UX улучшений
const fs = require('fs');
const path = require('path');

console.log('Тест UX улучшений...');

// Проверка NodeLibrary
const nodeLibraryPath = path.join(__dirname, '../frontend/src/components/Editor/NodeLibrary/NodeLibrary.tsx');
if (fs.existsSync(nodeLibraryPath)) {
    const content = fs.readFileSync(nodeLibraryPath, 'utf8');
    if (content.includes('🚀 Точка входа')) {
        console.log('✅ NodeLibrary: Технические названия заменены');
    } else {
        console.log('❌ NodeLibrary: Технические названия не заменены');
    }
} else {
    console.log('❌ NodeLibrary файл не найден');
}

// Проверка Dashboard
const dashboardPath = path.join(__dirname, '../frontend/src/components/Dashboard/Dashboard.tsx');
if (fs.existsSync(dashboardPath)) {
    const content = fs.readFileSync(dashboardPath, 'utf8');
    if (content.includes('🤖 Конструктор ботов')) {
        console.log('✅ Dashboard: Заголовок переведен');
    } else {
        console.log('❌ Dashboard: Заголовок не переведен');
    }
} else {
    console.log('❌ Dashboard файл не найден');
}

// Проверка переводов ошибок
const errorTranslationsPath = path.join(__dirname, '../frontend/src/utils/errorTranslations.ts');
if (fs.existsSync(errorTranslationsPath)) {
    console.log('✅ Система переводов ошибок создана');
} else {
    console.log('❌ Система переводов ошибок не найдена');
}

console.log('Тест завершен');