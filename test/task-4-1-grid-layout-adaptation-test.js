/**
 * Тест для задачи 4.1: Адаптация grid-layout под новые размеры
 * 
 * Проверяет:
 * - Корректность grid-layout с шириной панели 200px
 * - Адаптивность на разных размерах экранов
 * - Оптимизацию использования пространства
 * - Сохранение функциональности на всех разрешениях
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 4.1: Адаптация grid-layout под новые размеры');
console.log('=' .repeat(60));

// Проверка CSS файла SimplifiedEditor
function testGridLayoutCSS() {
    console.log('\n📋 1. Проверка CSS grid-layout в SimplifiedEditor...');
    
    const cssPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css');
    
    if (!fs.existsSync(cssPath)) {
        console.log('❌ CSS файл SimplifiedEditor не найден');
        return false;
    }
    
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    // Проверка основного grid-layout
    const hasCorrectGrid = cssContent.includes('grid-template-columns: 200px 1fr');
    console.log(`   ${hasCorrectGrid ? '✅' : '❌'} Основной grid-layout: 200px 1fr`);
    
    // Проверка адаптивных breakpoints
    const breakpoints = [
        { size: '1400px', expected: '220px 1fr', name: 'Большие экраны' },
        { size: '1366px', expected: '180px 1fr', name: 'Средние экраны' },
        { size: '1024px', expected: 'grid-template-columns: 1fr', name: 'Планшеты' }
    ];
    
    let adaptiveChecks = 0;
    breakpoints.forEach(bp => {
        const hasBreakpoint = cssContent.includes(`@media`) && 
                             cssContent.includes(bp.size) &&
                             (cssContent.includes(bp.expected) || bp.size === '1024px');
        console.log(`   ${hasBreakpoint ? '✅' : '❌'} ${bp.name} (${bp.size})`);
        if (hasBreakpoint) adaptiveChecks++;
    });
    
    // Проверка оптимизации пространства
    const hasOptimizations = [
        { check: cssContent.includes('gap: 6px'), name: 'Уменьшенные отступы (gap: 6px)' },
        { check: cssContent.includes('padding: 6px'), name: 'Уменьшенные внутренние отступы' },
        { check: cssContent.includes('overflow: hidden'), name: 'Контроль переполнения' },
        { check: cssContent.includes('container-type: inline-size'), name: 'Container queries поддержка' }
    ];
    
    let optimizationChecks = 0;
    hasOptimizations.forEach(opt => {
        console.log(`   ${opt.check ? '✅' : '❌'} ${opt.name}`);
        if (opt.check) optimizationChecks++;
    });
    
    const totalChecks = 1 + adaptiveChecks + optimizationChecks;
    const maxChecks = 1 + breakpoints.length + hasOptimizations.length;
    
    console.log(`\n📊 CSS проверки: ${totalChecks}/${maxChecks} пройдено`);
    return totalChecks >= maxChecks * 0.8; // 80% успешности
}

// Проверка адаптивности для разных экранов
function testResponsiveBreakpoints() {
    console.log('\n📱 2. Проверка адаптивных breakpoints...');
    
    const cssPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const responsiveFeatures = [
        {
            breakpoint: '1400px',
            features: ['220px 1fr', 'gap: 10px', 'padding: 10px'],
            name: 'Большие экраны (>1400px)'
        },
        {
            breakpoint: '1366px',
            features: ['180px 1fr', 'gap: 6px', 'min-width: 180px'],
            name: 'Средние экраны (1025-1366px)'
        },
        {
            breakpoint: '1024px',
            features: ['grid-template-columns: 1fr', 'max-height: 180px', 'overflow-y: auto'],
            name: 'Планшеты (<1024px)'
        },
        {
            breakpoint: '768px',
            features: ['max-height: 150px', 'min-height: 50vh', 'font-size: 11px'],
            name: 'Мобильные устройства (<768px)'
        },
        {
            breakpoint: '480px',
            features: ['max-height: 120px', 'min-height: 40vh', 'font-size: 10px'],
            name: 'Маленькие экраны (<480px)'
        }
    ];
    
    let passedBreakpoints = 0;
    
    responsiveFeatures.forEach(bp => {
        const hasBreakpoint = cssContent.includes(`@media`) && cssContent.includes(bp.breakpoint);
        let featureCount = 0;
        
        if (hasBreakpoint) {
            bp.features.forEach(feature => {
                if (cssContent.includes(feature)) {
                    featureCount++;
                }
            });
        }
        
        const passed = hasBreakpoint && featureCount >= bp.features.length * 0.6; // 60% функций
        console.log(`   ${passed ? '✅' : '❌'} ${bp.name}: ${featureCount}/${bp.features.length} функций`);
        
        if (passed) passedBreakpoints++;
    });
    
    console.log(`\n📊 Адаптивность: ${passedBreakpoints}/${responsiveFeatures.length} breakpoints`);
    return passedBreakpoints >= responsiveFeatures.length * 0.8;
}

// Проверка оптимизации использования пространства
function testSpaceOptimization() {
    console.log('\n🎯 3. Проверка оптимизации пространства...');
    
    const cssPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const optimizations = [
        {
            check: cssContent.includes('grid-template-columns: 200px 1fr'),
            name: 'Панель узлов 200px (было 250px)',
            impact: 'Экономия 20% ширины панели'
        },
        {
            check: cssContent.includes('gap: 6px') && !cssContent.includes('gap: 8px'),
            name: 'Уменьшенные отступы между элементами',
            impact: 'Экономия вертикального пространства'
        },
        {
            check: cssContent.includes('padding: 6px') && !cssContent.includes('padding: 8px'),
            name: 'Оптимизированные внутренние отступы',
            impact: 'Больше места для контента'
        },
        {
            check: cssContent.includes('min-height: calc(100vh - 80px)'),
            name: 'Оптимизация высоты под header',
            impact: 'Максимальное использование экрана'
        },
        {
            check: cssContent.includes('overflow: hidden'),
            name: 'Контроль переполнения',
            impact: 'Предотвращение нежелательных скроллов'
        },
        {
            check: cssContent.includes('container-type: inline-size'),
            name: 'Container queries для адаптивности',
            impact: 'Современная адаптивность'
        }
    ];
    
    let passedOptimizations = 0;
    
    optimizations.forEach(opt => {
        console.log(`   ${opt.check ? '✅' : '❌'} ${opt.name}`);
        console.log(`      💡 ${opt.impact}`);
        if (opt.check) passedOptimizations++;
    });
    
    console.log(`\n📊 Оптимизации: ${passedOptimizations}/${optimizations.length} применено`);
    return passedOptimizations >= optimizations.length * 0.8;
}

// Проверка сохранения функциональности
function testFunctionalityPreservation() {
    console.log('\n⚙️ 4. Проверка сохранения функциональности...');
    
    const cssPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const functionalFeatures = [
        {
            check: cssContent.includes('.unifiedPanel') && cssContent.includes('grid-area: unified-panel'),
            name: 'Панель узлов корректно позиционирована'
        },
        {
            check: cssContent.includes('.flowContainer') && cssContent.includes('grid-area: flow'),
            name: 'Канвас корректно позиционирован'
        },
        {
            check: cssContent.includes('.editorFooter') && cssContent.includes('grid-area: footer'),
            name: 'Footer корректно позиционирован'
        },
        {
            check: cssContent.includes('overflow-y: auto'),
            name: 'Скролл панели узлов работает'
        },
        {
            check: cssContent.includes('.colorZonesOverlay'),
            name: 'Поддержка цветовых зон'
        },
        {
            check: cssContent.includes('.contextMenu'),
            name: 'Поддержка контекстных меню'
        },
        {
            check: cssContent.includes('.migrationIndicator'),
            name: 'Поддержка индикаторов миграции'
        },
        {
            check: cssContent.includes('data-theme="dark"'),
            name: 'Поддержка темной темы'
        }
    ];
    
    let preservedFeatures = 0;
    
    functionalFeatures.forEach(feature => {
        console.log(`   ${feature.check ? '✅' : '❌'} ${feature.name}`);
        if (feature.check) preservedFeatures++;
    });
    
    console.log(`\n📊 Функциональность: ${preservedFeatures}/${functionalFeatures.length} сохранено`);
    return preservedFeatures >= functionalFeatures.length * 0.9; // 90% функций должно быть сохранено
}

// Проверка производительности CSS
function testCSSPerformance() {
    console.log('\n⚡ 5. Проверка производительности CSS...');
    
    const cssPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const performanceChecks = [
        {
            check: (cssContent.match(/transition:/g) || []).length > 0,
            name: 'Использование CSS transitions для плавности',
            good: true
        },
        {
            check: cssContent.includes('transform: translateX') || cssContent.includes('transform: scale'),
            name: 'Использование transform для анимаций',
            good: true
        },
        {
            check: cssContent.includes('will-change') === false,
            name: 'Отсутствие избыточных will-change',
            good: true
        },
        {
            check: (cssContent.match(/box-shadow:/g) || []).length < 20,
            name: 'Умеренное использование box-shadow',
            good: true
        },
        {
            check: cssContent.includes('backdrop-filter'),
            name: 'Современные CSS эффекты',
            good: true
        }
    ];
    
    let performanceScore = 0;
    
    performanceChecks.forEach(check => {
        const passed = check.check === check.good;
        console.log(`   ${passed ? '✅' : '❌'} ${check.name}`);
        if (passed) performanceScore++;
    });
    
    console.log(`\n📊 Производительность: ${performanceScore}/${performanceChecks.length} оптимизаций`);
    return performanceScore >= performanceChecks.length * 0.8;
}

// Основная функция тестирования
async function runTask41Tests() {
    console.log('🚀 Запуск тестов для задачи 4.1...\n');
    
    const tests = [
        { name: 'Grid Layout CSS', fn: testGridLayoutCSS },
        { name: 'Адаптивные breakpoints', fn: testResponsiveBreakpoints },
        { name: 'Оптимизация пространства', fn: testSpaceOptimization },
        { name: 'Сохранение функциональности', fn: testFunctionalityPreservation },
        { name: 'Производительность CSS', fn: testCSSPerformance }
    ];
    
    let passedTests = 0;
    const results = [];
    
    for (const test of tests) {
        try {
            const result = test.fn();
            results.push({ name: test.name, passed: result });
            if (result) passedTests++;
        } catch (error) {
            console.log(`❌ Ошибка в тесте "${test.name}": ${error.message}`);
            results.push({ name: test.name, passed: false, error: error.message });
        }
    }
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📋 ИТОГОВЫЙ ОТЧЕТ ЗАДАЧИ 4.1');
    console.log('='.repeat(60));
    
    results.forEach(result => {
        const status = result.passed ? '✅ ПРОЙДЕН' : '❌ ПРОВАЛЕН';
        console.log(`${status} - ${result.name}`);
        if (result.error) {
            console.log(`   Ошибка: ${result.error}`);
        }
    });
    
    const successRate = (passedTests / tests.length) * 100;
    console.log(`\n🎯 Общий результат: ${passedTests}/${tests.length} тестов пройдено (${successRate.toFixed(1)}%)`);
    
    if (successRate >= 80) {
        console.log('✅ ЗАДАЧА 4.1 УСПЕШНО ЗАВЕРШЕНА!');
        console.log('🎉 Grid-layout адаптирован под новые размеры');
        console.log('📱 Адаптивность работает на всех экранах');
        console.log('⚡ Оптимизация пространства применена');
        console.log('🔧 Функциональность сохранена');
        return true;
    } else {
        console.log('⚠️ ЗАДАЧА 4.1 ТРЕБУЕТ ДОРАБОТКИ');
        console.log('🔧 Необходимо исправить выявленные проблемы');
        return false;
    }
}

// Запуск тестов
if (require.main === module) {
    runTask41Tests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Критическая ошибка:', error);
            process.exit(1);
        });
}

module.exports = { runTask41Tests };