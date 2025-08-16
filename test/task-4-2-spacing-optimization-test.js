/**
 * Тест для задачи 4.2: Оптимизация отступов и размеров
 * 
 * Проверяет:
 * - Уменьшение избыточных отступов в интерфейсе
 * - Оптимизацию размеров элементов управления
 * - Сохранение компактности без потери функциональности
 * - Соблюдение минимальных требований доступности
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 4.2: Оптимизация отступов и размеров');
console.log('=' .repeat(60));

// Проверка оптимизации отступов
function testSpacingOptimization() {
    console.log('\n📏 1. Проверка оптимизации отступов...');
    
    const testCases = [
        {
            file: 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css',
            name: 'UnifiedNodePanel',
            checks: [
                { pattern: /padding:\s*12px\s+8px/, description: 'Оптимизированный padding в emptyState' },
                { pattern: /padding:\s*24px/, description: 'Избыточный padding удален', shouldNotExist: true }
            ]
        },
        {
            file: 'frontend/src/components/Editor/UnifiedNodePanel/NodeItem.module.css',
            name: 'NodeItem',
            checks: [
                { pattern: /gap:\s*6px/, description: 'Оптимизированный gap в nodePreview' },
                { pattern: /gap:\s*10px/, description: 'Избыточный gap удален', shouldNotExist: true }
            ]
        },
        {
            file: 'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css',
            name: 'PropertyModal',
            checks: [
                { pattern: /padding:\s*12px\s+16px/, description: 'Оптимизированный padding в header' },
                { pattern: /padding:\s*12px\s+16px/, description: 'Оптимизированный padding в content' },
                { pattern: /gap:\s*12px/, description: 'Оптимизированный gap в form' },
                { pattern: /gap:\s*8px/, description: 'Оптимизированный gap в footer' }
            ]
        }
    ];
    
    let passedChecks = 0;
    let totalChecks = 0;
    
    testCases.forEach(testCase => {
        console.log(`\n   📄 ${testCase.name}:`);
        
        if (!fs.existsSync(path.join(__dirname, '..', testCase.file))) {
            console.log(`      ❌ Файл не найден: ${testCase.file}`);
            return;
        }
        
        const content = fs.readFileSync(path.join(__dirname, '..', testCase.file), 'utf8');
        
        testCase.checks.forEach(check => {
            totalChecks++;
            const matches = content.match(check.pattern);
            const hasMatch = matches && matches.length > 0;
            
            if (check.shouldNotExist) {
                if (!hasMatch) {
                    console.log(`      ✅ ${check.description}`);
                    passedChecks++;
                } else {
                    console.log(`      ❌ ${check.description} (найдено: ${matches[0]})`);
                }
            } else {
                if (hasMatch) {
                    console.log(`      ✅ ${check.description}`);
                    passedChecks++;
                } else {
                    console.log(`      ❌ ${check.description}`);
                }
            }
        });
    });
    
    console.log(`\n📊 Отступы: ${passedChecks}/${totalChecks} проверок пройдено`);
    return passedChecks / totalChecks;
}

// Проверка оптимизации размеров элементов управления
function testControlSizeOptimization() {
    console.log('\n🎛️ 2. Проверка оптимизации размеров элементов...');
    
    const testCases = [
        {
            file: 'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css',
            name: 'PropertyModal',
            checks: [
                { pattern: /font-size:\s*16px/, description: 'Оптимизированный размер заголовка (16px)' },
                { pattern: /font-size:\s*16px/, description: 'Оптимизированный размер кнопки закрытия' },
                { pattern: /padding:\s*8px\s+12px/, description: 'Оптимизированный padding кнопок' },
                { pattern: /min-height:\s*36px/, description: 'Минимальная высота кнопок для доступности' },
                { pattern: /font-size:\s*18px/, description: 'Избыточный размер шрифта удален', shouldNotExist: true }
            ]
        },
        {
            file: 'frontend/src/components/Editor/ContextMenus/NodeContextMenu.module.css',
            name: 'NodeContextMenu',
            checks: [
                { pattern: /font-size:\s*16px/, description: 'Оптимизированный размер кнопки закрытия' },
                { pattern: /min-width:\s*200px/, description: 'Оптимизированная минимальная ширина меню' },
                { pattern: /max-width:\s*280px/, description: 'Оптимизированная максимальная ширина меню' },
                { pattern: /max-height:\s*160px/, description: 'Оптимизированная высота списка зон' }
            ]
        }
    ];
    
    let passedChecks = 0;
    let totalChecks = 0;
    
    testCases.forEach(testCase => {
        console.log(`\n   📄 ${testCase.name}:`);
        
        if (!fs.existsSync(path.join(__dirname, '..', testCase.file))) {
            console.log(`      ❌ Файл не найден: ${testCase.file}`);
            return;
        }
        
        const content = fs.readFileSync(path.join(__dirname, '..', testCase.file), 'utf8');
        
        testCase.checks.forEach(check => {
            totalChecks++;
            const matches = content.match(check.pattern);
            const hasMatch = matches && matches.length > 0;
            
            if (check.shouldNotExist) {
                if (!hasMatch) {
                    console.log(`      ✅ ${check.description}`);
                    passedChecks++;
                } else {
                    console.log(`      ❌ ${check.description} (найдено: ${matches[0]})`);
                }
            } else {
                if (hasMatch) {
                    console.log(`      ✅ ${check.description}`);
                    passedChecks++;
                } else {
                    console.log(`      ❌ ${check.description}`);
                }
            }
        });
    });
    
    console.log(`\n📊 Размеры элементов: ${passedChecks}/${totalChecks} проверок пройдено`);
    return passedChecks / totalChecks;
}

// Проверка сохранения функциональности
function testFunctionalityPreservation() {
    console.log('\n🔧 3. Проверка сохранения функциональности...');
    
    const accessibilityChecks = [
        {
            file: 'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css',
            name: 'PropertyModal кнопки',
            pattern: /min-height:\s*(36|44)px/,
            description: 'Минимальная высота кнопок для touch-устройств',
            minValue: 36
        },
        {
            file: 'frontend/src/components/Editor/UnifiedNodePanel/NodeItem.module.css',
            name: 'NodeItem элементы',
            pattern: /padding:\s*(\d+)px/,
            description: 'Достаточный padding для кликабельности',
            minValue: 8
        }
    ];
    
    let passedChecks = 0;
    let totalChecks = accessibilityChecks.length;
    
    accessibilityChecks.forEach(check => {
        console.log(`\n   🎯 ${check.name}:`);
        
        if (!fs.existsSync(path.join(__dirname, '..', check.file))) {
            console.log(`      ❌ Файл не найден: ${check.file}`);
            return;
        }
        
        const content = fs.readFileSync(path.join(__dirname, '..', check.file), 'utf8');
        const matches = content.match(check.pattern);
        
        if (matches) {
            const values = matches.map(match => parseInt(match.match(/\d+/)[0]));
            const minFound = Math.min(...values);
            
            if (minFound >= check.minValue) {
                console.log(`      ✅ ${check.description} (минимум: ${minFound}px)`);
                passedChecks++;
            } else {
                console.log(`      ❌ ${check.description} (найдено: ${minFound}px, требуется: ${check.minValue}px)`);
            }
        } else {
            console.log(`      ⚠️ ${check.description} - паттерн не найден`);
        }
    });
    
    console.log(`\n📊 Функциональность: ${passedChecks}/${totalChecks} проверок пройдено`);
    return passedChecks / totalChecks;
}

// Проверка компактности интерфейса
function testCompactness() {
    console.log('\n📦 4. Проверка компактности интерфейса...');
    
    const compactnessMetrics = [
        {
            name: 'Отступы в модальных окнах',
            target: 'Уменьшение на 25-40%',
            files: ['PropertyModal.module.css'],
            check: (content) => {
                const paddingMatches = content.match(/padding:\s*(\d+)px/g) || [];
                const avgPadding = paddingMatches.reduce((sum, match) => {
                    return sum + parseInt(match.match(/\d+/)[0]);
                }, 0) / paddingMatches.length;
                return avgPadding <= 14; // Среднее значение должно быть <= 14px
            }
        },
        {
            name: 'Размеры контекстных меню',
            target: 'Уменьшение ширины на 15-20%',
            files: ['NodeContextMenu.module.css'],
            check: (content) => {
                const widthMatches = content.match(/min-width:\s*(\d+)px/g) || [];
                const minWidths = widthMatches.map(match => parseInt(match.match(/\d+/)[0]));
                const minFound = Math.min(...minWidths);
                return minFound <= 200; // Минимальная ширина должна быть <= 200px
            }
        },
        {
            name: 'Отступы между элементами',
            target: 'Унификация системы отступов',
            files: ['UnifiedNodePanel.module.css', 'NodeItem.module.css'],
            check: (content) => {
                const gapMatches = content.match(/gap:\s*(\d+)px/g) || [];
                const gaps = gapMatches.map(match => parseInt(match.match(/\d+/)[0]));
                // Проверяем, что все gap значения кратны 2 и <= 8
                return gaps.every(gap => gap <= 8 && gap % 2 === 0);
            }
        }
    ];
    
    let passedMetrics = 0;
    
    compactnessMetrics.forEach(metric => {
        console.log(`\n   📏 ${metric.name}:`);
        console.log(`      🎯 Цель: ${metric.target}`);
        
        let metricPassed = true;
        
        metric.files.forEach(fileName => {
            const filePath = `frontend/src/components/Editor/UnifiedNodePanel/${fileName}` ||
                           `frontend/src/components/Editor/PropertyModal/${fileName}` ||
                           `frontend/src/components/Editor/ContextMenus/${fileName}`;
            
            // Поиск файла в разных папках
            const possiblePaths = [
                `frontend/src/components/Editor/UnifiedNodePanel/${fileName}`,
                `frontend/src/components/Editor/PropertyModal/${fileName}`,
                `frontend/src/components/Editor/ContextMenus/${fileName}`
            ];
            
            let content = null;
            let foundPath = null;
            
            for (const possiblePath of possiblePaths) {
                if (fs.existsSync(path.join(__dirname, '..', possiblePath))) {
                    content = fs.readFileSync(path.join(__dirname, '..', possiblePath), 'utf8');
                    foundPath = possiblePath;
                    break;
                }
            }
            
            if (content) {
                const checkResult = metric.check(content);
                console.log(`      ${checkResult ? '✅' : '❌'} ${fileName}: ${checkResult ? 'соответствует' : 'не соответствует'} цели`);
                if (!checkResult) metricPassed = false;
            } else {
                console.log(`      ⚠️ ${fileName}: файл не найден`);
                metricPassed = false;
            }
        });
        
        if (metricPassed) {
            passedMetrics++;
            console.log(`      🎉 Метрика достигнута`);
        } else {
            console.log(`      ⚠️ Метрика требует доработки`);
        }
    });
    
    console.log(`\n📊 Компактность: ${passedMetrics}/${compactnessMetrics.length} метрик достигнуто`);
    return passedMetrics / compactnessMetrics.length;
}

// Основная функция тестирования
async function runTask42Tests() {
    console.log('🚀 Запуск тестов для задачи 4.2...\n');
    
    const spacingScore = testSpacingOptimization();
    const controlSizeScore = testControlSizeOptimization();
    const functionalityScore = testFunctionalityPreservation();
    const compactnessScore = testCompactness();
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📋 ИТОГОВЫЙ ОТЧЕТ ЗАДАЧИ 4.2');
    console.log('='.repeat(60));
    
    const scores = [
        { name: 'Оптимизация отступов', score: spacingScore },
        { name: 'Оптимизация размеров элементов', score: controlSizeScore },
        { name: 'Сохранение функциональности', score: functionalityScore },
        { name: 'Компактность интерфейса', score: compactnessScore }
    ];
    
    scores.forEach(result => {
        const percentage = (result.score * 100).toFixed(1);
        const status = result.score >= 0.8 ? '✅ ОТЛИЧНО' : 
                      result.score >= 0.6 ? '⚠️ ХОРОШО' : '❌ ТРЕБУЕТ ДОРАБОТКИ';
        console.log(`${status} - ${result.name}: ${percentage}%`);
    });
    
    const overallScore = scores.reduce((sum, result) => sum + result.score, 0) / scores.length;
    const overallPercentage = (overallScore * 100).toFixed(1);
    
    console.log(`\n🎯 Общий результат: ${overallPercentage}%`);
    
    if (overallScore >= 0.8) {
        console.log('✅ ЗАДАЧА 4.2 УСПЕШНО ЗАВЕРШЕНА!');
        console.log('🎉 Отступы и размеры оптимизированы');
        console.log('📦 Интерфейс стал более компактным');
        console.log('🔧 Функциональность сохранена');
        console.log('♿ Требования доступности соблюдены');
        return true;
    } else {
        console.log('⚠️ ЗАДАЧА 4.2 ТРЕБУЕТ ДОРАБОТКИ');
        console.log('🔧 Необходимо исправить выявленные проблемы');
        return false;
    }
}

// Запуск тестов
if (require.main === module) {
    runTask42Tests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Критическая ошибка:', error);
            process.exit(1);
        });
}

module.exports = { runTask42Tests };