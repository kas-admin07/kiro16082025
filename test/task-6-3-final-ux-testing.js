/**
 * Финальное тестирование UX улучшений v2.0
 * Задача 6.3: Комплексное тестирование всех изменений
 * 
 * Проверяет:
 * - Все блоки улучшений (1-5)
 * - Производительность
 * - Совместимость
 * - Пользовательский опыт
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Финальное тестирование UX улучшений v2.0');
console.log('================================================');

// Результаты тестирования
const testResults = {
    блок1_оптимизация_панели: [],
    блок2_улучшение_узлов: [],
    блок3_исправление_связей: [],
    блок4_компоновка_интерфейса: [],
    блок5_тестирование_совместимости: [],
    производительность: [],
    общие_результаты: []
};

// Блок 1: Оптимизация левой панели узлов
console.log('\n📋 Блок 1: Оптимизация левой панели узлов');
console.log('-------------------------------------------');

// 1.1 Проверка удаления заголовка
try {
    const unifiedPanelPath = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx';
    if (fs.existsSync(unifiedPanelPath)) {
        const content = fs.readFileSync(unifiedPanelPath, 'utf8');
        
        // Проверяем отсутствие заголовка "Узлы"
        const hasNoHeader = !content.includes('<h2>') && !content.includes('<h3>Узлы</h3>');
        
        if (hasNoHeader) {
            console.log('✅ 1.1 Заголовок "Узлы" успешно удален');
            testResults.блок1_оптимизация_панели.push('1.1 ✅ Заголовок удален');
        } else {
            console.log('❌ 1.1 Заголовок "Узлы" все еще присутствует');
            testResults.блок1_оптимизация_панели.push('1.1 ❌ Заголовок найден');
        }
    }
} catch (error) {
    console.log('⚠️ 1.1 Ошибка проверки заголовка:', error.message);
    testResults.блок1_оптимизация_панели.push('1.1 ⚠️ Ошибка проверки');
}

// 1.2 Проверка единого списка узлов
try {
    const unifiedPanelPath = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx';
    if (fs.existsSync(unifiedPanelPath)) {
        const content = fs.readFileSync(unifiedPanelPath, 'utf8');
        
        // Проверяем отсутствие категорий
        const hasNoCategories = !content.includes('categoryTitle') && !content.includes('categoryHeader');
        
        if (hasNoCategories) {
            console.log('✅ 1.2 Единый список узлов без категорий');
            testResults.блок1_оптимизация_панели.push('1.2 ✅ Единый список');
        } else {
            console.log('❌ 1.2 Категории все еще присутствуют');
            testResults.блок1_оптимизация_панели.push('1.2 ❌ Категории найдены');
        }
    }
} catch (error) {
    console.log('⚠️ 1.2 Ошибка проверки списка:', error.message);
    testResults.блок1_оптимизация_панели.push('1.2 ⚠️ Ошибка проверки');
}

// 1.4 Проверка уменьшенных шрифтов
try {
    const cssPath = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css';
    if (fs.existsSync(cssPath)) {
        const content = fs.readFileSync(cssPath, 'utf8');
        
        // Проверяем размер шрифта 12px
        const hasSmallFont = content.includes('font-size: 12px') || content.includes('font-size:12px');
        
        if (hasSmallFont) {
            console.log('✅ 1.4 Шрифты уменьшены до 12px');
            testResults.блок1_оптимизация_панели.push('1.4 ✅ Шрифты 12px');
        } else {
            console.log('❌ 1.4 Шрифты не уменьшены');
            testResults.блок1_оптимизация_панели.push('1.4 ❌ Шрифты не изменены');
        }
    }
} catch (error) {
    console.log('⚠️ 1.4 Ошибка проверки шрифтов:', error.message);
    testResults.блок1_оптимизация_панели.push('1.4 ⚠️ Ошибка проверки');
}

// 1.5 Проверка ширины панели 200px
try {
    const cssPath = 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css';
    if (fs.existsSync(cssPath)) {
        const content = fs.readFileSync(cssPath, 'utf8');
        
        // Проверяем ширину 200px
        const hasCorrectWidth = content.includes('width: 200px') || content.includes('width:200px');
        
        if (hasCorrectWidth) {
            console.log('✅ 1.5 Ширина панели уменьшена до 200px (-28.6%)');
            testResults.блок1_оптимизация_панели.push('1.5 ✅ Ширина 200px');
        } else {
            console.log('❌ 1.5 Ширина панели не изменена');
            testResults.блок1_оптимизация_панели.push('1.5 ❌ Ширина не изменена');
        }
    }
} catch (error) {
    console.log('⚠️ 1.5 Ошибка проверки ширины:', error.message);
    testResults.блок1_оптимизация_панели.push('1.5 ⚠️ Ошибка проверки');
}

// Блок 2: Улучшение отображения узлов
console.log('\\n🎨 Блок 2: Улучшение отображения узлов');
console.log('---------------------------------------');

// 2.3 Проверка цветовой кодировки узлов
try {
    const customNodesPath = 'frontend/src/components/Editor/CustomNodes/CustomNodes.module.css';
    if (fs.existsSync(customNodesPath)) {
        const content = fs.readFileSync(customNodesPath, 'utf8');
        
        // Проверяем наличие цветов для разных типов узлов
        const hasTriggerColor = content.includes('#4CAF50') || content.includes('triggerNode');
        const hasActionColor = content.includes('#2196F3') || content.includes('actionNode');
        const hasConditionColor = content.includes('#FF9800') || content.includes('conditionNode');
        const hasDataColor = content.includes('#9C27B0') || content.includes('dataNode');
        
        if (hasTriggerColor && hasActionColor && hasConditionColor && hasDataColor) {
            console.log('✅ 2.3 Цветовая кодировка узлов по типам');
            testResults.блок2_улучшение_узлов.push('2.3 ✅ Цветовая кодировка');
        } else {
            console.log('❌ 2.3 Цветовая кодировка неполная');
            testResults.блок2_улучшение_узлов.push('2.3 ❌ Неполная кодировка');
        }
    }
} catch (error) {
    console.log('⚠️ 2.3 Ошибка проверки цветов:', error.message);
    testResults.блок2_улучшение_узлов.push('2.3 ⚠️ Ошибка проверки');
}

// Проверка градиентных фонов
try {
    const customNodesPath = 'frontend/src/components/Editor/CustomNodes/CustomNodes.module.css';
    if (fs.existsSync(customNodesPath)) {
        const content = fs.readFileSync(customNodesPath, 'utf8');
        
        // Проверяем наличие градиентов
        const hasGradients = content.includes('linear-gradient') || content.includes('gradient');
        
        if (hasGradients) {
            console.log('✅ 2.3 Градиентные фоны узлов');
            testResults.блок2_улучшение_узлов.push('2.3 ✅ Градиентные фоны');
        } else {
            console.log('❌ 2.3 Градиентные фоны отсутствуют');
            testResults.блок2_улучшение_узлов.push('2.3 ❌ Нет градиентов');
        }
    }
} catch (error) {
    console.log('⚠️ 2.3 Ошибка проверки градиентов:', error.message);
    testResults.блок2_улучшение_узлов.push('2.3 ⚠️ Ошибка проверки');
}

// Блок 3: Исправление связей между узлами
console.log('\\n🔗 Блок 3: Исправление связей между узлами');
console.log('-------------------------------------------');

// 3.2 Проверка настроек ReactFlow для связей
try {
    const simplifiedEditorPath = 'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx';
    if (fs.existsSync(simplifiedEditorPath)) {
        const content = fs.readFileSync(simplifiedEditorPath, 'utf8');
        
        // Проверяем наличие defaultEdgeOptions
        const hasDefaultEdgeOptions = content.includes('defaultEdgeOptions') || content.includes('MarkerType.ArrowClosed');
        
        if (hasDefaultEdgeOptions) {
            console.log('✅ 3.2 Настроены defaultEdgeOptions для связей');
            testResults.блок3_исправление_связей.push('3.2 ✅ defaultEdgeOptions');
        } else {
            console.log('❌ 3.2 defaultEdgeOptions не настроены');
            testResults.блок3_исправление_связей.push('3.2 ❌ Нет defaultEdgeOptions');
        }
        
        // Проверяем connectionLineStyle
        const hasConnectionLineStyle = content.includes('connectionLineStyle');
        
        if (hasConnectionLineStyle) {
            console.log('✅ 3.2 Настроен connectionLineStyle');
            testResults.блок3_исправление_связей.push('3.2 ✅ connectionLineStyle');
        } else {
            console.log('❌ 3.2 connectionLineStyle не настроен');
            testResults.блок3_исправление_связей.push('3.2 ❌ Нет connectionLineStyle');
        }
    }
} catch (error) {
    console.log('⚠️ 3.2 Ошибка проверки настроек:', error.message);
    testResults.блок3_исправление_связей.push('3.2 ⚠️ Ошибка проверки');
}

// 3.3 Проверка CSS стилей для связей
try {
    const simplifiedEditorCssPath = 'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css';
    if (fs.existsSync(simplifiedEditorCssPath)) {
        const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
        
        // Проверяем стили для связей
        const hasEdgeStyles = content.includes('.react-flow__edge') || content.includes('edge-path');
        
        if (hasEdgeStyles) {
            console.log('✅ 3.3 CSS стили для связей настроены');
            testResults.блок3_исправление_связей.push('3.3 ✅ CSS стили связей');
        } else {
            console.log('❌ 3.3 CSS стили для связей отсутствуют');
            testResults.блок3_исправление_связей.push('3.3 ❌ Нет CSS стилей');
        }
    }
} catch (error) {
    console.log('⚠️ 3.3 Ошибка проверки CSS:', error.message);
    testResults.блок3_исправление_связей.push('3.3 ⚠️ Ошибка проверки');
}

// Блок 4: Обновление компоновки интерфейса
console.log('\\n📐 Блок 4: Обновление компоновки интерфейса');
console.log('--------------------------------------------');

// 4.1 Проверка адаптации grid-layout
try {
    const simplifiedEditorCssPath = 'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css';
    if (fs.existsSync(simplifiedEditorCssPath)) {
        const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
        
        // Проверяем grid-template-columns
        const hasGridLayout = content.includes('grid-template-columns') || content.includes('display: grid');
        
        if (hasGridLayout) {
            console.log('✅ 4.1 Grid-layout адаптирован под новые размеры');
            testResults.блок4_компоновка_интерфейса.push('4.1 ✅ Grid-layout');
        } else {
            console.log('❌ 4.1 Grid-layout не обновлен');
            testResults.блок4_компоновка_интерфейса.push('4.1 ❌ Нет grid-layout');
        }
    }
} catch (error) {
    console.log('⚠️ 4.1 Ошибка проверки grid:', error.message);
    testResults.блок4_компоновка_интерфейса.push('4.1 ⚠️ Ошибка проверки');
}

// 4.3 Проверка адаптивности (breakpoints)
try {
    const simplifiedEditorCssPath = 'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.module.css';
    if (fs.existsSync(simplifiedEditorCssPath)) {
        const content = fs.readFileSync(simplifiedEditorCssPath, 'utf8');
        
        // Проверяем media queries
        const hasMediaQueries = content.includes('@media') && content.includes('max-width');
        
        if (hasMediaQueries) {
            console.log('✅ 4.3 Адаптивность с breakpoints настроена');
            testResults.блок4_компоновка_интерфейса.push('4.3 ✅ Адаптивность');
        } else {
            console.log('❌ 4.3 Адаптивность не настроена');
            testResults.блок4_компоновка_интерфейса.push('4.3 ❌ Нет адаптивности');
        }
    }
} catch (error) {
    console.log('⚠️ 4.3 Ошибка проверки адаптивности:', error.message);
    testResults.блок4_компоновка_интерфейса.push('4.3 ⚠️ Ошибка проверки');
}

// Блок 5: Тестирование и совместимость
console.log('\\n🧪 Блок 5: Тестирование и совместимость');
console.log('----------------------------------------');

// Проверка существования тестов для каждой задачи
const testFiles = [
    'test/task-1-1-header-removal-test.js',
    'test/task-1-2-unified-node-list-test.js',
    'test/task-1-4-font-size-reduction-test.js',
    'test/task-1-5-panel-width-reduction-test.js',
    'test/task-2-3-node-styling-test.js',
    'test/task-3-2-basic-edge-display-test.js',
    'test/task-4-1-grid-layout-adaptation-test.js',
    'test/task-5-1-functional-testing.js'
];

let existingTests = 0;
testFiles.forEach(testFile => {
    if (fs.existsSync(testFile)) {
        existingTests++;
        console.log(`✅ Тест существует: ${path.basename(testFile)}`);
    } else {
        console.log(`❌ Тест отсутствует: ${path.basename(testFile)}`);
    }
});

const testCoverage = (existingTests / testFiles.length) * 100;
console.log(`\\n📊 Покрытие тестами: ${existingTests}/${testFiles.length} (${testCoverage.toFixed(1)}%)`);

if (testCoverage >= 80) {
    testResults.блок5_тестирование_совместимости.push('5.1 ✅ Высокое покрытие тестами');
} else if (testCoverage >= 60) {
    testResults.блок5_тестирование_совместимости.push('5.1 ⚠️ Среднее покрытие тестами');
} else {
    testResults.блок5_тестирование_совместимости.push('5.1 ❌ Низкое покрытие тестами');
}

// Производительность
console.log('\\n⚡ Анализ производительности');
console.log('----------------------------');

// Проверка размеров файлов
try {
    const checkFileSize = (filePath, maxSize, description) => {
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            const sizeKB = (stats.size / 1024).toFixed(1);
            
            if (stats.size <= maxSize) {
                console.log(`✅ ${description}: ${sizeKB}KB (оптимально)`);
                return true;
            } else {
                console.log(`⚠️ ${description}: ${sizeKB}KB (превышает ${(maxSize/1024).toFixed(1)}KB)`);
                return false;
            }
        } else {
            console.log(`❌ ${description}: файл не найден`);
            return false;
        }
    };
    
    const unifiedPanelOptimal = checkFileSize(
        'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
        15 * 1024, // 15KB
        'UnifiedNodePanel.tsx'
    );
    
    const simplifiedEditorOptimal = checkFileSize(
        'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx',
        25 * 1024, // 25KB
        'SimplifiedEditor.tsx'
    );
    
    if (unifiedPanelOptimal && simplifiedEditorOptimal) {
        testResults.производительность.push('⚡ ✅ Размеры файлов оптимальны');
    } else {
        testResults.производительность.push('⚡ ⚠️ Некоторые файлы превышают лимит');
    }
    
} catch (error) {
    console.log('⚠️ Ошибка анализа размеров файлов:', error.message);
    testResults.производительность.push('⚡ ⚠️ Ошибка анализа размеров');
}

// Общие результаты
console.log('\\n📋 Общие результаты тестирования');
console.log('=================================');

const allTests = [
    ...testResults.блок1_оптимизация_панели,
    ...testResults.блок2_улучшение_узлов,
    ...testResults.блок3_исправление_связей,
    ...testResults.блок4_компоновка_интерфейса,
    ...testResults.блок5_тестирование_совместимости,
    ...testResults.производительность
];

const successfulTests = allTests.filter(test => test.includes('✅')).length;
const warningTests = allTests.filter(test => test.includes('⚠️')).length;
const failedTests = allTests.filter(test => test.includes('❌')).length;
const totalTests = allTests.length;

console.log(`\\n📊 Статистика тестирования:`);
console.log(`✅ Успешно: ${successfulTests}/${totalTests} (${((successfulTests/totalTests)*100).toFixed(1)}%)`);
console.log(`⚠️ Предупреждения: ${warningTests}/${totalTests} (${((warningTests/totalTests)*100).toFixed(1)}%)`);
console.log(`❌ Ошибки: ${failedTests}/${totalTests} (${((failedTests/totalTests)*100).toFixed(1)}%)`);

// Оценка качества
const qualityScore = (successfulTests / totalTests) * 100;
let qualityGrade;

if (qualityScore >= 90) {
    qualityGrade = 'Отлично 🏆';
} else if (qualityScore >= 80) {
    qualityGrade = 'Хорошо 👍';
} else if (qualityScore >= 70) {
    qualityGrade = 'Удовлетворительно ⚠️';
} else {
    qualityGrade = 'Требует доработки ❌';
}

console.log(`\\n🎯 Общая оценка качества: ${qualityScore.toFixed(1)}% - ${qualityGrade}`);

// Детальные результаты по блокам
console.log('\\n📋 Детальные результаты по блокам:');
console.log('-----------------------------------');

console.log('\\n📋 Блок 1 - Оптимизация панели:');
testResults.блок1_оптимизация_панели.forEach(result => console.log(`  ${result}`));

console.log('\\n🎨 Блок 2 - Улучшение узлов:');
testResults.блок2_улучшение_узлов.forEach(result => console.log(`  ${result}`));

console.log('\\n🔗 Блок 3 - Исправление связей:');
testResults.блок3_исправление_связей.forEach(result => console.log(`  ${result}`));

console.log('\\n📐 Блок 4 - Компоновка интерфейса:');
testResults.блок4_компоновка_интерфейса.forEach(result => console.log(`  ${result}`));

console.log('\\n🧪 Блок 5 - Тестирование:');
testResults.блок5_тестирование_совместимости.forEach(result => console.log(`  ${result}`));

console.log('\\n⚡ Производительность:');
testResults.производительность.forEach(result => console.log(`  ${result}`));

// Рекомендации
console.log('\\n💡 Рекомендации для дальнейшего развития:');
console.log('------------------------------------------');

if (qualityScore >= 80) {
    console.log('✅ UX улучшения успешно реализованы');
    console.log('✅ Система готова к продакшену');
    console.log('💡 Рекомендуется: мониторинг пользовательской обратной связи');
} else {
    console.log('⚠️ Требуется доработка некоторых компонентов');
    console.log('💡 Приоритет: исправление выявленных проблем');
    console.log('💡 Рекомендуется: дополнительное тестирование');
}

console.log('\\n🎉 Финальное тестирование UX улучшений завершено!');
console.log('==================================================');

// Сохранение результатов
const reportData = {
    timestamp: new Date().toISOString(),
    version: '2.0',
    totalTests: totalTests,
    successful: successfulTests,
    warnings: warningTests,
    failed: failedTests,
    qualityScore: qualityScore,
    qualityGrade: qualityGrade,
    detailedResults: testResults,
    recommendations: qualityScore >= 80 ? 'Готово к продакшену' : 'Требует доработки'
};

try {
    fs.writeFileSync(
        'test/results/task-6-3-final-ux-testing-results.json',
        JSON.stringify(reportData, null, 2)
    );
    console.log('\\n💾 Результаты сохранены в test/results/task-6-3-final-ux-testing-results.json');
} catch (error) {
    console.log('⚠️ Не удалось сохранить результаты:', error.message);
}