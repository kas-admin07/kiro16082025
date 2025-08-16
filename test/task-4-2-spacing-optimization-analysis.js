/**
 * Анализ текущих отступов и размеров для задачи 4.2
 * 
 * Выявляет избыточные отступы и размеры элементов управления
 * для последующей оптимизации без потери функциональности
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Анализ отступов и размеров для задачи 4.2');
console.log('=' .repeat(60));

// Анализ CSS файлов на предмет избыточных отступов
function analyzeSpacing() {
    console.log('\n📏 1. Анализ текущих отступов...');
    
    const cssFiles = [
        'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css',
        'frontend/src/components/Editor/UnifiedNodePanel/NodeItem.module.css',
        'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css',
        'frontend/src/components/Editor/ContextMenus/NodeContextMenu.module.css'
    ];
    
    const spacingIssues = [];
    
    cssFiles.forEach(filePath => {
        if (!fs.existsSync(path.join(__dirname, '..', filePath))) {
            console.log(`   ⚠️ Файл не найден: ${filePath}`);
            return;
        }
        
        const content = fs.readFileSync(path.join(__dirname, '..', filePath), 'utf8');
        const fileName = path.basename(filePath);
        
        console.log(`\n   📄 ${fileName}:`);
        
        // Поиск избыточных отступов
        const paddingMatches = content.match(/padding:\s*(\d+)px/g) || [];
        const marginMatches = content.match(/margin:\s*(\d+)px/g) || [];
        const gapMatches = content.match(/gap:\s*(\d+)px/g) || [];
        
        // Анализ padding
        const largePaddings = paddingMatches.filter(match => {
            const value = parseInt(match.match(/\d+/)[0]);
            return value > 16; // Считаем избыточным padding > 16px
        });
        
        if (largePaddings.length > 0) {
            console.log(`      🔸 Большие padding: ${largePaddings.join(', ')}`);
            spacingIssues.push({
                file: fileName,
                type: 'padding',
                values: largePaddings
            });
        }
        
        // Анализ margin
        const largeMargins = marginMatches.filter(match => {
            const value = parseInt(match.match(/\d+/)[0]);
            return value > 12; // Считаем избыточным margin > 12px
        });
        
        if (largeMargins.length > 0) {
            console.log(`      🔸 Большие margin: ${largeMargins.join(', ')}`);
            spacingIssues.push({
                file: fileName,
                type: 'margin',
                values: largeMargins
            });
        }
        
        // Анализ gap
        const largeGaps = gapMatches.filter(match => {
            const value = parseInt(match.match(/\d+/)[0]);
            return value > 8; // Считаем избыточным gap > 8px
        });
        
        if (largeGaps.length > 0) {
            console.log(`      🔸 Большие gap: ${largeGaps.join(', ')}`);
            spacingIssues.push({
                file: fileName,
                type: 'gap',
                values: largeGaps
            });
        }
        
        if (largePaddings.length === 0 && largeMargins.length === 0 && largeGaps.length === 0) {
            console.log(`      ✅ Отступы оптимальны`);
        }
    });
    
    return spacingIssues;
}

// Анализ размеров элементов управления
function analyzeControlSizes() {
    console.log('\n🎛️ 2. Анализ размеров элементов управления...');
    
    const cssFiles = [
        'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css',
        'frontend/src/components/Editor/ContextMenus/NodeContextMenu.module.css'
    ];
    
    const sizeIssues = [];
    
    cssFiles.forEach(filePath => {
        if (!fs.existsSync(path.join(__dirname, '..', filePath))) {
            return;
        }
        
        const content = fs.readFileSync(path.join(__dirname, '..', filePath), 'utf8');
        const fileName = path.basename(filePath);
        
        console.log(`\n   📄 ${fileName}:`);
        
        // Поиск размеров кнопок
        const buttonSizes = content.match(/padding:\s*(\d+)px\s+(\d+)px/g) || [];
        const fontSizes = content.match(/font-size:\s*(\d+)px/g) || [];
        const widthHeights = content.match(/(width|height):\s*(\d+)px/g) || [];
        
        // Анализ размеров кнопок
        const largeButtonPaddings = buttonSizes.filter(match => {
            const values = match.match(/\d+/g);
            const vertical = parseInt(values[0]);
            const horizontal = parseInt(values[1]);
            return vertical > 12 || horizontal > 20; // Избыточные размеры кнопок
        });
        
        if (largeButtonPaddings.length > 0) {
            console.log(`      🔸 Большие кнопки: ${largeButtonPaddings.join(', ')}`);
            sizeIssues.push({
                file: fileName,
                type: 'button-padding',
                values: largeButtonPaddings
            });
        }
        
        // Анализ размеров шрифтов
        const largeFonts = fontSizes.filter(match => {
            const value = parseInt(match.match(/\d+/)[0]);
            return value > 16; // Избыточные размеры шрифтов
        });
        
        if (largeFonts.length > 0) {
            console.log(`      🔸 Большие шрифты: ${largeFonts.join(', ')}`);
            sizeIssues.push({
                file: fileName,
                type: 'font-size',
                values: largeFonts
            });
        }
        
        // Анализ фиксированных размеров
        const largeFixedSizes = widthHeights.filter(match => {
            const value = parseInt(match.match(/\d+/)[0]);
            return value > 40 && !match.includes('width: 100') && !match.includes('height: 100'); // Избыточные фиксированные размеры
        });
        
        if (largeFixedSizes.length > 0) {
            console.log(`      🔸 Большие фиксированные размеры: ${largeFixedSizes.join(', ')}`);
            sizeIssues.push({
                file: fileName,
                type: 'fixed-size',
                values: largeFixedSizes
            });
        }
        
        if (largeButtonPaddings.length === 0 && largeFonts.length === 0 && largeFixedSizes.length === 0) {
            console.log(`      ✅ Размеры элементов оптимальны`);
        }
    });
    
    return sizeIssues;
}

// Рекомендации по оптимизации
function generateOptimizationPlan(spacingIssues, sizeIssues) {
    console.log('\n📋 3. План оптимизации...');
    
    const optimizations = [];
    
    // Оптимизация отступов
    if (spacingIssues.length > 0) {
        console.log('\n   🎯 Отступы для оптимизации:');
        
        spacingIssues.forEach(issue => {
            console.log(`      📄 ${issue.file}:`);
            
            switch (issue.type) {
                case 'padding':
                    console.log(`         • Уменьшить padding с ${issue.values.join(', ')} до 8-12px`);
                    optimizations.push({
                        file: issue.file,
                        type: 'reduce-padding',
                        current: issue.values,
                        recommended: '8-12px'
                    });
                    break;
                    
                case 'margin':
                    console.log(`         • Уменьшить margin с ${issue.values.join(', ')} до 6-8px`);
                    optimizations.push({
                        file: issue.file,
                        type: 'reduce-margin',
                        current: issue.values,
                        recommended: '6-8px'
                    });
                    break;
                    
                case 'gap':
                    console.log(`         • Уменьшить gap с ${issue.values.join(', ')} до 4-6px`);
                    optimizations.push({
                        file: issue.file,
                        type: 'reduce-gap',
                        current: issue.values,
                        recommended: '4-6px'
                    });
                    break;
            }
        });
    }
    
    // Оптимизация размеров элементов
    if (sizeIssues.length > 0) {
        console.log('\n   🎛️ Размеры элементов для оптимизации:');
        
        sizeIssues.forEach(issue => {
            console.log(`      📄 ${issue.file}:`);
            
            switch (issue.type) {
                case 'button-padding':
                    console.log(`         • Уменьшить padding кнопок с ${issue.values.join(', ')} до 8px 12px`);
                    optimizations.push({
                        file: issue.file,
                        type: 'reduce-button-padding',
                        current: issue.values,
                        recommended: '8px 12px'
                    });
                    break;
                    
                case 'font-size':
                    console.log(`         • Уменьшить размер шрифта с ${issue.values.join(', ')} до 14px`);
                    optimizations.push({
                        file: issue.file,
                        type: 'reduce-font-size',
                        current: issue.values,
                        recommended: '14px'
                    });
                    break;
                    
                case 'fixed-size':
                    console.log(`         • Оптимизировать фиксированные размеры ${issue.values.join(', ')}`);
                    optimizations.push({
                        file: issue.file,
                        type: 'optimize-fixed-size',
                        current: issue.values,
                        recommended: 'responsive'
                    });
                    break;
            }
        });
    }
    
    // Общие рекомендации
    console.log('\n   💡 Общие рекомендации:');
    console.log('      • Использовать rem/em вместо px для лучшей адаптивности');
    console.log('      • Применить единую систему отступов (4px, 8px, 12px, 16px)');
    console.log('      • Оптимизировать размеры для touch-устройств (минимум 44px для кнопок)');
    console.log('      • Использовать CSS переменные для консистентности');
    
    return optimizations;
}

// Проверка компактности без потери функциональности
function checkFunctionalityPreservation() {
    console.log('\n🔧 4. Проверка сохранения функциональности...');
    
    const functionalRequirements = [
        {
            element: 'Кнопки',
            minSize: '44px',
            reason: 'Доступность на touch-устройствах'
        },
        {
            element: 'Текстовые поля',
            minHeight: '36px',
            reason: 'Удобство ввода'
        },
        {
            element: 'Элементы списка',
            minHeight: '32px',
            reason: 'Читаемость и кликабельность'
        },
        {
            element: 'Отступы между секциями',
            minGap: '8px',
            reason: 'Визуальное разделение'
        }
    ];
    
    console.log('   📏 Минимальные требования для сохранения функциональности:');
    functionalRequirements.forEach(req => {
        console.log(`      • ${req.element}: ${req.minSize || req.minHeight || req.minGap} (${req.reason})`);
    });
    
    return functionalRequirements;
}

// Основная функция анализа
async function runSpacingAnalysis() {
    console.log('🚀 Запуск анализа отступов и размеров...\n');
    
    const spacingIssues = analyzeSpacing();
    const sizeIssues = analyzeControlSizes();
    const optimizations = generateOptimizationPlan(spacingIssues, sizeIssues);
    const functionalRequirements = checkFunctionalityPreservation();
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📋 ИТОГОВЫЙ ОТЧЕТ АНАЛИЗА');
    console.log('='.repeat(60));
    
    console.log(`\n🔍 Найдено проблем с отступами: ${spacingIssues.length}`);
    console.log(`🎛️ Найдено проблем с размерами: ${sizeIssues.length}`);
    console.log(`💡 Рекомендаций по оптимизации: ${optimizations.length}`);
    
    if (optimizations.length > 0) {
        console.log('\n🎯 ПРИОРИТЕТНЫЕ ОПТИМИЗАЦИИ:');
        
        // Группировка по файлам
        const fileGroups = {};
        optimizations.forEach(opt => {
            if (!fileGroups[opt.file]) {
                fileGroups[opt.file] = [];
            }
            fileGroups[opt.file].push(opt);
        });
        
        Object.keys(fileGroups).forEach(file => {
            console.log(`\n📄 ${file}:`);
            fileGroups[file].forEach(opt => {
                console.log(`   • ${opt.type}: ${opt.current.join(', ')} → ${opt.recommended}`);
            });
        });
        
        console.log('\n✅ ГОТОВ К РЕАЛИЗАЦИИ ОПТИМИЗАЦИЙ');
        return true;
    } else {
        console.log('\n✅ ВСЕ ОТСТУПЫ И РАЗМЕРЫ УЖЕ ОПТИМАЛЬНЫ');
        return false;
    }
}

// Запуск анализа
if (require.main === module) {
    runSpacingAnalysis()
        .then(needsOptimization => {
            console.log(`\n🎉 Анализ завершен. Требуется оптимизация: ${needsOptimization ? 'ДА' : 'НЕТ'}`);
            process.exit(0);
        })
        .catch(error => {
            console.error('💥 Ошибка анализа:', error);
            process.exit(1);
        });
}

module.exports = { runSpacingAnalysis };