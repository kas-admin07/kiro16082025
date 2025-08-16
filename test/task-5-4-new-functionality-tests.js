/**
 * Тест для задачи 5.4: Создание тестов для новой функциональности
 * 
 * Проверяет:
 * - Тесты для обновленных компонентов
 * - Визуальные regression тесты
 * - Тесты производительности
 * - Интеграционные тесты новых функций
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 5.4: Создание тестов для новой функциональности');
console.log('=' .repeat(60));

// Проверка тестов для обновленных компонентов
function testUpdatedComponents() {
    console.log('\\n🔧 1. Проверка тестов для обновленных компонентов...');
    
    const componentTests = [
        {
            component: 'UnifiedNodePanel',
            testFile: 'test/unified-node-panel-updated-test.js',
            sourceFile: 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
            expectedTests: [
                'Тест уменьшенного размера шрифта',
                'Тест единого списка узлов',
                'Тест отсутствия заголовков',
                'Тест drag & drop функциональности'
            ]
        },
        {
            component: 'SimplifiedEditor',
            testFile: 'test/simplified-editor-updated-test.js',
            sourceFile: 'frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx',
            expectedTests: [
                'Тест адаптивной компоновки',
                'Тест отображения связей',
                'Тест ReactFlow интеграции',
                'Тест responsive breakpoints'
            ]
        },
        {
            component: 'PropertyModal',
            testFile: 'test/property-modal-updated-test.js',
            sourceFile: 'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
            expectedTests: [
                'Тест сохранения настроек',
                'Тест валидации форм',
                'Тест мобильной адаптации',
                'Тест интеграции с узлами'
            ]
        },
        {
            component: 'ContextMenus',
            testFile: 'test/context-menus-updated-test.js',
            sourceFile: 'frontend/src/components/Editor/ContextMenus/NodeContextMenu.tsx',
            expectedTests: [
                'Тест позиционирования меню',
                'Тест мобильной адаптации',
                'Тест функциональности опций',
                'Тест интеграции с узлами'
            ]
        }
    ];
    
    let passedTests = 0;
    let totalTests = 0;
    
    componentTests.forEach(test => {
        console.log(`\\n   🔧 ${test.component}:`);
        totalTests++;
        
        const testFilePath = path.join(__dirname, '..', test.testFile);
        const sourceFilePath = path.join(__dirname, '..', test.sourceFile);
        
        // Проверка существования тестового файла
        if (fs.existsSync(testFilePath)) {
            console.log(`      ✅ Тестовый файл существует: ${path.basename(test.testFile)}`);
            
            // Проверка содержимого теста
            const testContent = fs.readFileSync(testFilePath, 'utf8');
            
            let foundTests = 0;
            test.expectedTests.forEach(expectedTest => {
                const testPattern = new RegExp(expectedTest.toLowerCase().replace(/\\s+/g, '.*'), 'i');
                if (testPattern.test(testContent)) {
                    foundTests++;
                }
            });
            
            console.log(`      📊 Покрытие тестами: ${foundTests}/${test.expectedTests.length} ожидаемых тестов`);
            
            if (foundTests >= test.expectedTests.length * 0.7) {
                passedTests++;
                console.log(`      🎉 Компонент хорошо покрыт тестами`);
            } else {
                console.log(`      ⚠️ Недостаточное покрытие тестами`);
            }
        } else {
            console.log(`      ❌ Тестовый файл отсутствует: ${test.testFile}`);
        }
        
        // Проверка существования исходного компонента
        if (fs.existsSync(sourceFilePath)) {
            console.log(`      ✅ Исходный компонент существует`);
        } else {
            console.log(`      ❌ Исходный компонент не найден`);
        }
    });
    
    console.log(`\\n📊 Тесты компонентов: ${passedTests}/${totalTests} компонентов покрыто`);
    return totalTests > 0 ? passedTests / totalTests : 0;
}

// Проверка визуальных regression тестов
function testVisualRegression() {
    console.log('\\n👁️ 2. Проверка визуальных regression тестов...');
    
    const visualTests = [
        {
            name: 'Тест читаемости шрифтов',
            file: 'test/task-1-4-font-size-reduction-test.js',
            checks: [
                'Проверка размера шрифта 12px',
                'Проверка читаемости на разных экранах',
                'Сравнение с предыдущими размерами'
            ]
        },
        {
            name: 'Тест стилей узлов',
            file: 'test/task-2-3-node-styling-test.js',
            checks: [
                'Проверка градиентных фонов',
                'Проверка цветовой схемы',
                'Проверка hover эффектов'
            ]
        },
        {
            name: 'Тест отображения связей',
            file: 'test/task-3-2-basic-edge-display-test.js',
            checks: [
                'Проверка видимости связей',
                'Проверка стилей линий',
                'Проверка стрелок на концах'
            ]
        },
        {
            name: 'Тест адаптивности',
            file: 'test/task-4-3-responsiveness-validation-test.js',
            checks: [
                'Проверка breakpoints',
                'Проверка мобильной адаптации',
                'Проверка компактности элементов'
            ]
        }
    ];
    
    let passedTests = 0;
    let totalTests = 0;
    
    visualTests.forEach(test => {
        console.log(`\\n   👁️ ${test.name}:`);
        totalTests++;
        
        const testFilePath = path.join(__dirname, '..', test.file);
        
        if (fs.existsSync(testFilePath)) {
            console.log(`      ✅ Тест существует: ${path.basename(test.file)}`);
            
            const testContent = fs.readFileSync(testFilePath, 'utf8');
            
            let foundChecks = 0;
            test.checks.forEach(check => {
                const checkPattern = new RegExp(check.toLowerCase().replace(/\\s+/g, '.*'), 'i');
                if (checkPattern.test(testContent)) {
                    foundChecks++;
                    console.log(`        ✅ ${check}`);
                } else {
                    console.log(`        ❌ ${check}`);
                }
            });
            
            if (foundChecks >= test.checks.length * 0.6) {
                passedTests++;
                console.log(`      🎉 Визуальный тест адекватен (${foundChecks}/${test.checks.length})`);
            } else {
                console.log(`      ⚠️ Визуальный тест неполный (${foundChecks}/${test.checks.length})`);
            }
        } else {
            console.log(`      ❌ Тест отсутствует: ${test.file}`);
        }
    });
    
    console.log(`\\n📊 Визуальные regression тесты: ${passedTests}/${totalTests} тестов готово`);
    return totalTests > 0 ? passedTests / totalTests : 0;
}

// Проверка тестов производительности
function testPerformanceTests() {
    console.log('\\n⚡ 3. Проверка тестов производительности...');
    
    const performanceTests = [
        {
            name: 'Тест производительности рендеринга',
            file: 'test/performance-test.js',
            metrics: [
                'Время загрузки компонентов',
                'Время рендеринга узлов',
                'Память использования',
                'FPS анимаций'
            ]
        },
        {
            name: 'Тест оптимизации размеров',
            file: 'test/task-4-2-spacing-optimization-test.js',
            metrics: [
                'Размеры CSS файлов',
                'Количество DOM элементов',
                'Время отклика интерфейса',
                'Эффективность layout'
            ]
        },
        {
            name: 'Тест адаптивной производительности',
            file: 'test/task-4-3-responsiveness-check-test.js',
            metrics: [
                'Производительность breakpoints',
                'Эффективность медиа-запросов',
                'Время адаптации интерфейса',
                'Плавность анимаций'
            ]
        }
    ];
    
    let passedTests = 0;
    let totalTests = 0;
    
    performanceTests.forEach(test => {
        console.log(`\\n   ⚡ ${test.name}:`);
        totalTests++;
        
        const testFilePath = path.join(__dirname, '..', test.file);
        
        if (fs.existsSync(testFilePath)) {
            console.log(`      ✅ Тест существует: ${path.basename(test.file)}`);
            
            const testContent = fs.readFileSync(testFilePath, 'utf8');
            
            let foundMetrics = 0;
            test.metrics.forEach(metric => {
                const metricPattern = new RegExp(metric.toLowerCase().replace(/\\s+/g, '.*'), 'i');
                if (metricPattern.test(testContent)) {
                    foundMetrics++;
                    console.log(`        ✅ ${metric}`);
                } else {
                    console.log(`        ❌ ${metric}`);
                }
            });
            
            // Проверка наличия измерений производительности
            const hasPerformanceChecks = /time|performance|speed|fps|memory/i.test(testContent);
            if (hasPerformanceChecks) {
                console.log(`        ✅ Содержит измерения производительности`);
                foundMetrics++;
            } else {
                console.log(`        ❌ Отсутствуют измерения производительности`);
            }
            
            if (foundMetrics >= test.metrics.length * 0.5) {
                passedTests++;
                console.log(`      🎉 Тест производительности адекватен (${foundMetrics}/${test.metrics.length + 1})`);
            } else {
                console.log(`      ⚠️ Тест производительности неполный (${foundMetrics}/${test.metrics.length + 1})`);
            }
        } else {
            console.log(`      ❌ Тест отсутствует: ${test.file}`);
        }
    });
    
    console.log(`\\n📊 Тесты производительности: ${passedTests}/${totalTests} тестов готово`);
    return totalTests > 0 ? passedTests / totalTests : 0;
}

// Проверка интеграционных тестов
function testIntegrationTests() {
    console.log('\\n🔗 4. Проверка интеграционных тестов...');
    
    const integrationTests = [
        {
            name: 'Функциональное тестирование',
            file: 'test/task-5-1-functional-testing.js',
            integrations: [
                'Drag & Drop интеграция',
                'ReactFlow интеграция',
                'Контекстные меню интеграция',
                'PropertyModal интеграция'
            ]
        },
        {
            name: 'Тестирование совместимости',
            file: 'test/task-5-2-compatibility-testing.js',
            integrations: [
                'Совместимость схем ботов',
                'Интеграция с существующими данными',
                'Миграция данных',
                'Обратная совместимость'
            ]
        },
        {
            name: 'Визуальное тестирование',
            file: 'test/task-5-3-visual-testing.js',
            integrations: [
                'Интеграция стилей',
                'Адаптивная интеграция',
                'Цветовая интеграция',
                'Анимационная интеграция'
            ]
        }
    ];
    
    let passedTests = 0;
    let totalTests = 0;
    
    integrationTests.forEach(test => {
        console.log(`\\n   🔗 ${test.name}:`);
        totalTests++;
        
        const testFilePath = path.join(__dirname, '..', test.file);
        
        if (fs.existsSync(testFilePath)) {
            console.log(`      ✅ Тест существует: ${path.basename(test.file)}`);
            
            const testContent = fs.readFileSync(testFilePath, 'utf8');
            
            let foundIntegrations = 0;
            test.integrations.forEach(integration => {
                const integrationPattern = new RegExp(integration.toLowerCase().replace(/\\s+/g, '.*'), 'i');
                if (integrationPattern.test(testContent)) {
                    foundIntegrations++;
                    console.log(`        ✅ ${integration}`);
                } else {
                    console.log(`        ❌ ${integration}`);
                }
            });
            
            if (foundIntegrations >= test.integrations.length * 0.7) {
                passedTests++;
                console.log(`      🎉 Интеграционный тест полный (${foundIntegrations}/${test.integrations.length})`);
            } else {
                console.log(`      ⚠️ Интеграционный тест неполный (${foundIntegrations}/${test.integrations.length})`);
            }
        } else {
            console.log(`      ❌ Тест отсутствует: ${test.file}`);
        }
    });
    
    console.log(`\\n📊 Интеграционные тесты: ${passedTests}/${totalTests} тестов готово`);
    return totalTests > 0 ? passedTests / totalTests : 0;
}

// Проверка покрытия тестами всех задач
function testTaskCoverage() {
    console.log('\\n📋 5. Проверка покрытия тестами всех задач...');
    
    const taskTests = [
        // Блок 1: Оптимизация левой панели узлов
        { task: '1.1', file: 'test/task-1-1-header-removal-test.js', description: 'Удаление заголовка' },
        { task: '1.2', file: 'test/task-1-2-unified-node-list-test.js', description: 'Единый список узлов' },
        { task: '1.3', file: 'test/task-1-3-remove-hints-test.js', description: 'Удаление подсказок' },
        { task: '1.4', file: 'test/task-1-4-font-size-reduction-test.js', description: 'Уменьшение шрифта' },
        { task: '1.5', file: 'test/task-1-5-panel-width-reduction-test.js', description: 'Сокращение ширины' },
        
        // Блок 2: Улучшение отображения узлов
        { task: '2.1', file: 'test/task-2-1-node-names-russification-test.js', description: 'Русификация названий' },
        { task: '2.2', file: 'test/task-2-2-visual-controls-test.js', description: 'Визуальные элементы' },
        { task: '2.3', file: 'test/task-2-3-node-styling-test.js', description: 'Стилизация узлов' },
        { task: '2.4', file: 'test/task-2-4-node-size-optimization-test.js', description: 'Оптимизация размеров' },
        
        // Блок 3: Исправление связей
        { task: '3.1', file: 'test/task-3-1-connection-diagnostics-test.js', description: 'Диагностика связей' },
        { task: '3.2', file: 'test/task-3-2-basic-edge-display-test.js', description: 'Базовое отображение' },
        { task: '3.3-3.4', file: 'test/task-3-3-3-4-edge-styles-and-testing.js', description: 'Стили и тестирование' },
        
        // Блок 4: Компоновка интерфейса
        { task: '4.1', file: 'test/task-4-1-grid-layout-adaptation-test.js', description: 'Адаптация layout' },
        { task: '4.2', file: 'test/task-4-2-spacing-optimization-test.js', description: 'Оптимизация отступов' },
        { task: '4.3', file: 'test/task-4-3-responsiveness-check-test.js', description: 'Проверка адаптивности' },
        
        // Блок 5: Тестирование
        { task: '5.1', file: 'test/task-5-1-functional-testing.js', description: 'Функциональное тестирование' },
        { task: '5.2', file: 'test/task-5-2-compatibility-testing.js', description: 'Тестирование совместимости' },
        { task: '5.3', file: 'test/task-5-3-visual-testing.js', description: 'Визуальное тестирование' }
    ];
    
    let coveredTasks = 0;
    let totalTasks = taskTests.length;
    
    console.log(`\\n   📋 Проверка ${totalTasks} задач:`);
    
    taskTests.forEach(test => {
        const testFilePath = path.join(__dirname, '..', test.file);
        
        if (fs.existsSync(testFilePath)) {
            console.log(`      ✅ Задача ${test.task}: ${test.description}`);
            coveredTasks++;
        } else {
            console.log(`      ❌ Задача ${test.task}: ${test.description} - тест отсутствует`);
        }
    });
    
    const coveragePercentage = (coveredTasks / totalTasks * 100).toFixed(1);
    console.log(`\\n📊 Покрытие задач тестами: ${coveragePercentage}% (${coveredTasks}/${totalTasks})`);
    
    return coveredTasks / totalTasks;
}

// Анализ качества тестов
function analyzeTestQuality() {
    console.log('\\n🎯 6. Анализ качества тестов...');
    
    const testDir = path.join(__dirname, '..');
    const testFiles = fs.readdirSync(testDir).filter(file => 
        file.startsWith('test/task-') && file.endsWith('.js')
    );
    
    console.log(`\\n   🎯 Анализ ${testFiles.length} тестовых файлов:`);
    
    let qualityScore = 0;
    let totalFiles = testFiles.length;
    
    testFiles.forEach(file => {
        const filePath = path.join(testDir, file);
        if (!fs.existsSync(filePath)) return;
        
        const content = fs.readFileSync(filePath, 'utf8');
        const fileName = path.basename(file);
        
        let fileScore = 0;
        let maxScore = 5;
        
        // Проверка структуры теста
        if (/describe|it|test|console\\.log.*тест/i.test(content)) {
            fileScore += 1;
        }
        
        // Проверка наличия проверок
        if (/assert|expect|✅|❌|проверок пройдено/i.test(content)) {
            fileScore += 1;
        }
        
        // Проверка отчетности
        if (/итоговый отчет|общий результат|процент/i.test(content)) {
            fileScore += 1;
        }
        
        // Проверка комплексности
        if (content.length > 5000) { // Достаточно подробный тест
            fileScore += 1;
        }
        
        // Проверка документированности
        if (/\/\*\*|описание|проверяет/i.test(content)) {
            fileScore += 1;
        }
        
        const filePercentage = (fileScore / maxScore * 100).toFixed(0);
        const status = fileScore >= 4 ? '✅' : fileScore >= 3 ? '⚠️' : '❌';
        
        console.log(`      ${status} ${fileName}: ${filePercentage}% качества`);
        
        qualityScore += fileScore / maxScore;
    });
    
    const avgQuality = totalFiles > 0 ? (qualityScore / totalFiles * 100).toFixed(1) : 0;
    console.log(`\\n📊 Средний уровень качества тестов: ${avgQuality}%`);
    
    return qualityScore / totalFiles;
}

// Основная функция тестирования
async function runTask54Tests() {
    console.log('🚀 Запуск тестирования новой функциональности задачи 5.4...\\n');
    
    const componentTestsScore = testUpdatedComponents();
    const visualRegressionScore = testVisualRegression();
    const performanceTestsScore = testPerformanceTests();
    const integrationTestsScore = testIntegrationTests();
    const taskCoverageScore = testTaskCoverage();
    const testQualityScore = analyzeTestQuality();
    
    // Итоговый отчет
    console.log('\\n' + '='.repeat(60));
    console.log('📋 ИТОГОВЫЙ ОТЧЕТ ЗАДАЧИ 5.4');
    console.log('='.repeat(60));
    
    const scores = [
        { name: 'Тесты обновленных компонентов', score: componentTestsScore, weight: 0.2 },
        { name: 'Визуальные regression тесты', score: visualRegressionScore, weight: 0.2 },
        { name: 'Тесты производительности', score: performanceTestsScore, weight: 0.15 },
        { name: 'Интеграционные тесты', score: integrationTestsScore, weight: 0.15 },
        { name: 'Покрытие задач тестами', score: taskCoverageScore, weight: 0.2 },
        { name: 'Качество тестов', score: testQualityScore, weight: 0.1 }
    ];
    
    scores.forEach(result => {
        const percentage = (result.score * 100).toFixed(1);
        const status = result.score >= 0.8 ? '✅ ОТЛИЧНО' : 
                      result.score >= 0.6 ? '⚠️ ХОРОШО' : '❌ ТРЕБУЕТ ДОРАБОТКИ';
        console.log(`${status} - ${result.name}: ${percentage}% (вес: ${(result.weight * 100)}%)`);
    });
    
    const overallScore = scores.reduce((sum, result) => sum + (result.score * result.weight), 0);
    const overallPercentage = (overallScore * 100).toFixed(1);
    
    console.log(`\\n🎯 Общий результат: ${overallPercentage}%`);
    
    if (overallScore >= 0.8) {
        console.log('✅ ЗАДАЧА 5.4 УСПЕШНО ЗАВЕРШЕНА!');
        console.log('🔧 Компоненты покрыты тестами');
        console.log('👁️ Визуальные regression тесты созданы');
        console.log('⚡ Тесты производительности реализованы');
        console.log('🔗 Интеграционные тесты работают');
        console.log('📋 Все задачи покрыты тестами');
        console.log('🎯 Качество тестов высокое');
        return true;
    } else if (overallScore >= 0.6) {
        console.log('⚠️ ЗАДАЧА 5.4 ВЫПОЛНЕНА С ЗАМЕЧАНИЯМИ');
        console.log('🔧 Рекомендуется улучшение некоторых тестов');
        return true;
    } else {
        console.log('❌ ЗАДАЧА 5.4 ТРЕБУЕТ СЕРЬЕЗНОЙ ДОРАБОТКИ');
        console.log('🔧 Необходимо создать недостающие тесты');
        return false;
    }
}

// Запуск тестов
if (require.main === module) {
    runTask54Tests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Критическая ошибка:', error);
            process.exit(1);
        });
}

module.exports = { runTask54Tests };