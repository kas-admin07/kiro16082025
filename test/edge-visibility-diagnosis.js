/**
 * Диагностика видимости связей (edges) в редакторе
 * Проверяем почему edges не отображаются
 */

const fs = require('fs');
const path = require('path');

console.log('🔗 ДИАГНОСТИКА ВИДИМОСТИ СВЯЗЕЙ (EDGES)');
console.log('=====================================');

// Проверяем основные файлы edges
function checkEdgeFiles() {
    console.log('\n📋 Проверка файлов edges...');
    
    const edgeFiles = [
        'frontend/src/components/Editor/BidirectionalEdge/BidirectionalEdge.tsx',
        'frontend/src/components/Editor/BidirectionalEdge/BidirectionalEdge.module.css',
        'frontend/src/components/Editor/BidirectionalEdge/EdgeTypes.tsx',
        'frontend/src/components/Editor/BidirectionalEdge/types.ts'
    ];
    
    let allExist = true;
    
    edgeFiles.forEach(file => {
        if (fs.existsSync(file)) {
            console.log(`✅ ${file} - существует`);
        } else {
            console.log(`❌ ${file} - НЕ НАЙДЕН!`);
            allExist = false;
        }
    });
    
    return allExist;
}

// Проверяем настройки edgeTypes в IntegratedEditor
function checkEdgeTypesConfig() {
    console.log('\n📋 Проверка edgeTypes конфигурации...');
    
    const editorFile = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
    
    if (!fs.existsSync(editorFile)) {
        console.log('❌ IntegratedEditor.tsx не найден!');
        return false;
    }
    
    const content = fs.readFileSync(editorFile, 'utf8');
    
    // Проверяем ключевые элементы
    const checks = [
        {
            name: 'edgeTypes prop в ReactFlow',
            pattern: /edgeTypes=\{edgeTypesConfig\}/,
            required: true
        },
        {
            name: 'edgeTypesConfig определение',
            pattern: /const edgeTypesConfig = useMemo/,
            required: true
        },
        {
            name: 'BidirectionalEdge импорт',
            pattern: /import.*BidirectionalEdge.*from/,
            required: true
        },
        {
            name: 'defaultEdgeOptions',
            pattern: /defaultEdgeOptions=\{defaultEdgeOptions\}/,
            required: true
        },
        {
            name: 'onEdgesChange handler',
            pattern: /onEdgesChange=\{.*\}/,
            required: true
        }
    ];
    
    let allGood = true;
    
    checks.forEach(check => {
        const found = check.pattern.test(content);
        
        if (check.required && !found) {
            console.log(`❌ ОТСУТСТВУЕТ: ${check.name}`);
            allGood = false;
        } else if (check.required && found) {
            console.log(`✅ OK: ${check.name}`);
        }
    });
    
    return allGood;
}

// Проверяем CSS стили edges
function checkEdgeStyles() {
    console.log('\n📋 Проверка CSS стилей edges...');
    
    const cssFile = 'frontend/src/components/Editor/BidirectionalEdge/BidirectionalEdge.module.css';
    
    if (!fs.existsSync(cssFile)) {
        console.log('❌ CSS файл edges не найден!');
        return false;
    }
    
    const cssContent = fs.readFileSync(cssFile, 'utf8');
    
    // Проверяем опасные стили
    const dangerousPatterns = [
        {
            name: 'display: none',
            pattern: /display:\s*none/,
            dangerous: true
        },
        {
            name: 'visibility: hidden',
            pattern: /visibility:\s*hidden/,
            dangerous: true
        },
        {
            name: 'opacity: 0',
            pattern: /opacity:\s*0/,
            dangerous: true
        }
    ];
    
    let hasProblems = false;
    
    dangerousPatterns.forEach(check => {
        const found = check.pattern.test(cssContent);
        
        if (found) {
            console.log(`⚠️  ОПАСНО: Найдено ${check.name} в CSS edges`);
            hasProblems = true;
        }
    });
    
    if (!hasProblems) {
        console.log('✅ CSS стили edges выглядят безопасно');
    }
    
    return !hasProblems;
}

// Проверяем defaultEdgeOptions
function checkDefaultEdgeOptions() {
    console.log('\n📋 Проверка defaultEdgeOptions...');
    
    const editorFile = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
    const content = fs.readFileSync(editorFile, 'utf8');
    
    // Ищем определение defaultEdgeOptions
    const defaultEdgeMatch = content.match(/const defaultEdgeOptions = \{([^}]+)\}/s);
    
    if (defaultEdgeMatch) {
        console.log('✅ defaultEdgeOptions найдены');
        console.log('   Содержимое:', defaultEdgeMatch[1].trim());
        
        // Проверяем ключевые свойства
        const options = defaultEdgeMatch[1];
        const hasStroke = /stroke/.test(options);
        const hasStrokeWidth = /strokeWidth/.test(options);
        const hasMarkerEnd = /markerEnd/.test(options);
        
        console.log(`   stroke: ${hasStroke ? '✅' : '❌'}`);
        console.log(`   strokeWidth: ${hasStrokeWidth ? '✅' : '❌'}`);
        console.log(`   markerEnd: ${hasMarkerEnd ? '✅' : '❌'}`);
        
        return hasStroke && hasStrokeWidth;
    } else {
        console.log('❌ defaultEdgeOptions не найдены');
        return false;
    }
}

// Проверяем ReactFlow импорты
function checkReactFlowImports() {
    console.log('\n📋 Проверка ReactFlow импортов...');
    
    const editorFile = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
    const content = fs.readFileSync(editorFile, 'utf8');
    
    // Проверяем импорты
    const imports = [
        'ReactFlow',
        'Edge',
        'MarkerType',
        'BaseEdge'
    ];
    
    let allImported = true;
    
    imports.forEach(imp => {
        const pattern = new RegExp(`\\b${imp}\\b`);
        const found = pattern.test(content);
        
        if (found) {
            console.log(`✅ ${imp} импортирован`);
        } else {
            console.log(`❌ ${imp} НЕ импортирован`);
            allImported = false;
        }
    });
    
    return allImported;
}

// Основная функция диагностики
function runEdgeVisibilityDiagnosis() {
    console.log('Запуск диагностики видимости edges...\n');
    
    const results = {
        files: checkEdgeFiles(),
        config: checkEdgeTypesConfig(),
        styles: checkEdgeStyles(),
        options: checkDefaultEdgeOptions(),
        imports: checkReactFlowImports()
    };
    
    console.log('\n📊 РЕЗУЛЬТАТЫ ДИАГНОСТИКИ:');
    console.log('===========================');
    
    Object.entries(results).forEach(([test, result]) => {
        const status = result ? '✅ OK' : '❌ ПРОБЛЕМА';
        const testNames = {
            files: 'Файлы edges',
            config: 'Конфигурация edgeTypes',
            styles: 'CSS стили',
            options: 'defaultEdgeOptions',
            imports: 'ReactFlow импорты'
        };
        console.log(`${testNames[test]}: ${status}`);
    });
    
    const allPassed = Object.values(results).every(r => r);
    
    console.log('\n🎯 ОБЩИЙ РЕЗУЛЬТАТ:');
    if (allPassed) {
        console.log('✅ ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ - Проблема может быть в данных edges');
        console.log('\n🔧 ДОПОЛНИТЕЛЬНЫЕ ПРОВЕРКИ:');
        console.log('1. Проверьте консоль браузера на ошибки JavaScript');
        console.log('2. Убедитесь что edges передаются в ReactFlow');
        console.log('3. Проверьте что edges имеют правильную структуру данных');
        console.log('4. Убедитесь что узлы имеют правильные handles');
    } else {
        console.log('❌ НАЙДЕНЫ ПРОБЛЕМЫ - Требуется исправление');
        console.log('\n🔧 РЕКОМЕНДАЦИИ:');
        if (!results.files) console.log('- Проверить наличие всех файлов edges');
        if (!results.config) console.log('- Исправить конфигурацию edgeTypes');
        if (!results.styles) console.log('- Убрать опасные CSS стили');
        if (!results.options) console.log('- Добавить правильные defaultEdgeOptions');
        if (!results.imports) console.log('- Добавить недостающие ReactFlow импорты');
    }
    
    return allPassed;
}

// Запуск диагностики
if (require.main === module) {
    const success = runEdgeVisibilityDiagnosis();
    process.exit(success ? 0 : 1);
}

module.exports = { runEdgeVisibilityDiagnosis };