/**
 * Тест защиты видимости узлов
 * Автоматически проверяет что узлы остаются видимыми
 */

const fs = require('fs');
const path = require('path');

console.log('🛡️ ТЕСТ ЗАЩИТЫ ВИДИМОСТИ УЗЛОВ');
console.log('===============================');

// Проверяем критические CSS свойства
function checkCSSVisibility() {
    console.log('\n📋 Проверка CSS стилей...');
    
    const cssFile = 'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css';
    
    if (!fs.existsSync(cssFile)) {
        console.log('❌ CSS файл не найден!');
        return false;
    }
    
    const cssContent = fs.readFileSync(cssFile, 'utf8');
    
    // Критические проверки
    const checks = [
        {
            name: 'opacity: 1 !important',
            pattern: /opacity:\s*1\s*!important/,
            required: true
        },
        {
            name: 'visibility: visible !important',
            pattern: /visibility:\s*visible\s*!important/,
            required: true
        },
        {
            name: 'display: block !important',
            pattern: /display:\s*block\s*!important/,
            required: true
        },
        {
            name: 'z-index: 10 !important',
            pattern: /z-index:\s*10\s*!important/,
            required: true
        },
        {
            name: 'Опасное display: none',
            pattern: /display:\s*none/,
            required: false,
            dangerous: true
        },
        {
            name: 'Опасное visibility: hidden на узлах',
            pattern: /\.improvedNode\s*\{[^}]*visibility:\s*hidden/,
            required: false,
            dangerous: true
        }
    ];
    
    let allGood = true;
    
    checks.forEach(check => {
        const found = check.pattern.test(cssContent);
        
        if (check.dangerous && found) {
            console.log(`⚠️  ОПАСНО: Найдено ${check.name}`);
            allGood = false;
        } else if (check.required && !found) {
            console.log(`❌ ОТСУТСТВУЕТ: ${check.name}`);
            allGood = false;
        } else if (check.required && found) {
            console.log(`✅ OK: ${check.name}`);
        }
    });
    
    return allGood;
}

// Проверяем компонент на inline стили
function checkComponentInlineStyles() {
    console.log('\n📋 Проверка inline стилей компонента...');
    
    const componentFile = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
    
    if (!fs.existsSync(componentFile)) {
        console.log('❌ Компонент не найден!');
        return false;
    }
    
    const componentContent = fs.readFileSync(componentFile, 'utf8');
    
    // Проверяем наличие защитных inline стилей
    const hasInlineStyles = componentContent.includes('opacity: 1') && 
                           componentContent.includes('visibility: \'visible\'') &&
                           componentContent.includes('display: \'block\'');
    
    if (hasInlineStyles) {
        console.log('✅ Защитные inline стили присутствуют');
        return true;
    } else {
        console.log('❌ Защитные inline стили отсутствуют');
        return false;
    }
}

// Проверяем отладочное логирование
function checkDebugLogging() {
    console.log('\n📋 Проверка отладочного логирования...');
    
    const componentFile = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
    const componentContent = fs.readFileSync(componentFile, 'utf8');
    
    const hasLogging = componentContent.includes('console.log(\'ImprovedNode рендерится:\'');
    
    if (hasLogging) {
        console.log('✅ Отладочное логирование активно');
        return true;
    } else {
        console.log('⚠️  Отладочное логирование отключено');
        return false;
    }
}

// Проверяем сборку
function checkBuildFiles() {
    console.log('\n📋 Проверка файлов сборки...');
    
    const distDir = 'public/dist';
    
    if (!fs.existsSync(distDir)) {
        console.log('❌ Папка dist не найдена! Запустите npm run build');
        return false;
    }
    
    const files = fs.readdirSync(distDir);
    
    // Проверяем файлы в assets
    const assetsDir = path.join(distDir, 'assets');
    let cssFiles = [];
    let jsFiles = [];
    
    if (fs.existsSync(assetsDir)) {
        const assetFiles = fs.readdirSync(assetsDir);
        cssFiles = assetFiles.filter(f => f.includes('.css'));
        jsFiles = assetFiles.filter(f => f.includes('.js'));
    }
    
    console.log(`✅ CSS файлов: ${cssFiles.length}`);
    console.log(`✅ JS файлов: ${jsFiles.length}`);
    
    // Проверяем наличие основных файлов
    const hasIndexHtml = files.includes('index.html');
    const hasAssets = files.some(f => f.startsWith('assets'));
    
    console.log(`✅ index.html: ${hasIndexHtml ? 'есть' : 'нет'}`);
    console.log(`✅ assets папка: ${hasAssets ? 'есть' : 'нет'}`);
    
    return hasIndexHtml && (cssFiles.length > 0 || jsFiles.length > 0);
}

// Основная функция тестирования
function runVisibilityProtectionTest() {
    console.log('Запуск тестов защиты видимости узлов...\n');
    
    const results = {
        css: checkCSSVisibility(),
        inline: checkComponentInlineStyles(),
        debug: checkDebugLogging(),
        build: checkBuildFiles()
    };
    
    console.log('\n📊 РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    console.log('============================');
    
    Object.entries(results).forEach(([test, result]) => {
        const status = result ? '✅ ПРОЙДЕН' : '❌ ПРОВАЛЕН';
        const testNames = {
            css: 'CSS стили защиты',
            inline: 'Inline стили',
            debug: 'Отладочное логирование',
            build: 'Файлы сборки'
        };
        console.log(`${testNames[test]}: ${status}`);
    });
    
    const allPassed = Object.values(results).every(r => r);
    
    console.log('\n🎯 ОБЩИЙ РЕЗУЛЬТАТ:');
    if (allPassed) {
        console.log('✅ ВСЕ ТЕСТЫ ПРОЙДЕНЫ - Узлы защищены от невидимости');
    } else {
        console.log('❌ ЕСТЬ ПРОБЛЕМЫ - Требуется внимание к защите узлов');
        console.log('\n🔧 РЕКОМЕНДАЦИИ:');
        if (!results.css) console.log('- Добавить принудительные CSS стили !important');
        if (!results.inline) console.log('- Добавить защитные inline стили в компонент');
        if (!results.debug) console.log('- Включить отладочное логирование');
        if (!results.build) console.log('- Пересобрать фронтенд: npm run build');
    }
    
    return allPassed;
}

// Запуск тестов
if (require.main === module) {
    const success = runVisibilityProtectionTest();
    process.exit(success ? 0 : 1);
}

module.exports = { runVisibilityProtectionTest };