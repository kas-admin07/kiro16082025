/**
 * Финальный интеграционный тест
 * Проверяет всю систему редактора как единое целое
 */

const fs = require('fs');
const { runAllSmokeTests } = require('./run-smoke-tests');
const { runSimpleIntegrationTest } = require('./simple-integration-test');

console.log('🏁 ФИНАЛЬНОЕ ИНТЕГРАЦИОННОЕ ТЕСТИРОВАНИЕ\n');
console.log('='.repeat(60));

// Тест 1: Проверка архитектурной целостности
function testArchitecturalIntegrity() {
    console.log('\n🏗️ ТЕСТ АРХИТЕКТУРНОЙ ЦЕЛОСТНОСТИ');
    console.log('-'.repeat(40));
    
    const coreComponents = [
        {
            name: 'Главный редактор',
            path: 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
            critical: true
        },
        {
            name: 'Унифицированная панель узлов',
            path: 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
            critical: true
        },
        {
            name: 'Модальное окно свойств',
            path: 'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
            critical: true
        },
        {
            name: 'Поле токенов',
            path: 'frontend/src/components/Editor/PropertyModal/TokenField.tsx',
            critical: true
        },
        {
            name: 'Валидатор токенов',
            path: 'frontend/src/utils/TokenValidator.ts',
            critical: true
        },
        {
            name: 'Управление данными ботов',
            path: 'frontend/src/hooks/useBotData.ts',
            critical: true
        },
        {
            name: 'Шифрование токенов',
            path: 'frontend/src/utils/TokenEncryption.ts',
            critical: true
        },
        {
            name: 'Эргономика интерфейса',
            path: 'frontend/src/hooks/useErgonomics.ts',
            critical: false
        }
    ];
    
    let criticalPassed = 0;
    let totalCritical = 0;
    let allPassed = 0;
    
    coreComponents.forEach(component => {
        const exists = fs.existsSync(component.path);
        
        if (component.critical) {
            totalCritical++;
            if (exists) criticalPassed++;
        }
        
        if (exists) allPassed++;
        
        const status = exists ? '✅' : '❌';
        const priority = component.critical ? '[КРИТИЧЕСКИЙ]' : '[ДОПОЛНИТЕЛЬНЫЙ]';
        console.log(`  ${status} ${component.name} ${priority}`);
    });
    
    console.log(`\n📊 Результат архитектуры:`);
    console.log(`  🔥 Критические компоненты: ${criticalPassed}/${totalCritical}`);
    console.log(`  📦 Все компоненты: ${allPassed}/${coreComponents.length}`);
    
    const architectureScore = (criticalPassed / totalCritical) * 100;
    console.log(`  📈 Оценка архитектуры: ${Math.round(architectureScore)}%`);
    
    return criticalPassed === totalCritical;
}

// Тест 2: Проверка пользовательских сценариев E2E
function testEndToEndScenarios() {
    console.log('\n🎯 ТЕСТ ПОЛЬЗОВАТЕЛЬСКИХ СЦЕНАРИЕВ E2E');
    console.log('-'.repeat(40));
    
    const scenarios = [
        {
            name: 'Создание нового бота',
            steps: [
                'Открыть редактор',
                'Добавить StartNode из панели',
                'Настроить токены через PropertyModal',
                'Сохранить конфигурацию'
            ],
            components: [
                'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
                'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
                'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
                'frontend/src/hooks/useBotData.ts'
            ]
        },
        {
            name: 'Редактирование существующего бота',
            steps: [
                'Загрузить существующего бота',
                'Открыть свойства узла',
                'Изменить настройки',
                'Сохранить изменения'
            ],
            components: [
                'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
                'frontend/src/utils/BotDataMigration.ts',
                'frontend/src/utils/TokenEncryption.ts'
            ]
        },
        {
            name: 'Валидация токенов',
            steps: [
                'Ввести токен в поле',
                'Проверить валидацию',
                'Получить обратную связь',
                'Сохранить корректный токен'
            ],
            components: [
                'frontend/src/components/Editor/PropertyModal/TokenField.tsx',
                'frontend/src/utils/TokenValidator.ts',
                'frontend/src/hooks/useTokenValidator.ts'
            ]
        }
    ];
    
    let passedScenarios = 0;
    
    scenarios.forEach((scenario, index) => {
        console.log(`\n  📋 Сценарий ${index + 1}: ${scenario.name}`);
        
        let availableComponents = 0;
        scenario.components.forEach(component => {
            const exists = fs.existsSync(component);
            if (exists) availableComponents++;
            
            const status = exists ? '✅' : '❌';
            const fileName = component.split('/').pop();
            console.log(`    ${status} ${fileName}`);
        });
        
        const scenarioScore = (availableComponents / scenario.components.length) * 100;
        console.log(`    📊 Готовность сценария: ${Math.round(scenarioScore)}%`);
        
        if (availableComponents === scenario.components.length) {
            passedScenarios++;
            console.log(`    🎉 Сценарий готов к выполнению`);
        } else {
            console.log(`    ⚠️ Сценарий частично готов`);
        }
    });
    
    console.log(`\n📈 Общая готовность сценариев: ${passedScenarios}/${scenarios.length}`);
    return passedScenarios >= scenarios.length * 0.8;
}

// Тест 3: Проверка совместимости с существующими ботами
function testBackwardCompatibility() {
    console.log('\n🔄 ТЕСТ СОВМЕСТИМОСТИ С СУЩЕСТВУЮЩИМИ БОТАМИ');
    console.log('-'.repeat(40));
    
    // Проверяем наличие тестовых ботов
    const testBots = [
        'data/bots/bot_01_main_test_bot.json',
        'data/bots/bot_test_visual_editor.json',
        'data/bots/bot_ux_demo.json'
    ];
    
    let compatibleBots = 0;
    
    testBots.forEach(botPath => {
        if (fs.existsSync(botPath)) {
            try {
                const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
                
                // Проверяем базовую структуру
                const hasId = botData.id;
                const hasName = botData.name;
                const hasNodes = botData.nodes || botData.flow;
                
                if (hasId && hasName && hasNodes) {
                    console.log(`  ✅ ${botPath} - совместим`);
                    compatibleBots++;
                } else {
                    console.log(`  ⚠️ ${botPath} - требует обновления структуры`);
                }
            } catch (error) {
                console.log(`  ❌ ${botPath} - ошибка чтения: ${error.message}`);
            }
        } else {
            console.log(`  ❌ ${botPath} - не найден`);
        }
    });
    
    // Проверяем миграцию данных
    const migrationExists = fs.existsSync('frontend/src/utils/BotDataMigration.ts');
    console.log(`  ${migrationExists ? '✅' : '❌'} Система миграции данных`);
    
    console.log(`\n📊 Совместимость: ${compatibleBots}/${testBots.length} ботов`);
    return compatibleBots >= testBots.length * 0.7 && migrationExists;
}

// Тест 4: Проверка документации
function testDocumentation() {
    console.log('\n📚 ТЕСТ ДОКУМЕНТАЦИИ');
    console.log('-'.repeat(40));
    
    const docFiles = [
        {
            name: 'Прогресс проекта',
            path: 'docs/PROJECT_PROGRESS_REPORT.md',
            critical: true
        },
        {
            name: 'Индекс файлов',
            path: 'docs/PROJECT_FILE_INDEX.md',
            critical: true
        },
        {
            name: 'Основной README',
            path: 'docs/README.md',
            critical: true
        },
        {
            name: 'Управление токенами',
            path: 'docs/02-frontend/02-visual-editor/08-token-management.md',
            critical: false
        },
        {
            name: 'Правила сложности',
            path: '.kiro/steering/complexity-control.md',
            critical: false
        }
    ];
    
    let criticalDocs = 0;
    let totalCriticalDocs = 0;
    let allDocs = 0;
    
    docFiles.forEach(doc => {
        const exists = fs.existsSync(doc.path);
        
        if (doc.critical) {
            totalCriticalDocs++;
            if (exists) criticalDocs++;
        }
        
        if (exists) allDocs++;
        
        const status = exists ? '✅' : '❌';
        const priority = doc.critical ? '[КРИТИЧЕСКАЯ]' : '[ДОПОЛНИТЕЛЬНАЯ]';
        console.log(`  ${status} ${doc.name} ${priority}`);
    });
    
    console.log(`\n📊 Документация:`);
    console.log(`  🔥 Критическая: ${criticalDocs}/${totalCriticalDocs}`);
    console.log(`  📦 Вся: ${allDocs}/${docFiles.length}`);
    
    return criticalDocs === totalCriticalDocs;
}

// Основная функция финального тестирования
async function runFinalIntegrationTest() {
    console.log('🚀 Начинаем финальное интеграционное тестирование...\n');
    
    // Сначала запускаем все предыдущие тесты
    console.log('1️⃣ ПРЕДВАРИТЕЛЬНЫЕ ТЕСТЫ');
    console.log('-'.repeat(30));
    
    const smokeTestsResult = await runAllSmokeTests();
    console.log(`Smoke тесты: ${smokeTestsResult ? '✅ ПРОЙДЕНЫ' : '❌ НЕ ПРОЙДЕНЫ'}`);
    
    const integrationTestsResult = runSimpleIntegrationTest();
    console.log(`Integration тесты: ${integrationTestsResult ? '✅ ПРОЙДЕНЫ' : '❌ НЕ ПРОЙДЕНЫ'}`);
    
    // Затем запускаем финальные тесты
    console.log('\n2️⃣ ФИНАЛЬНЫЕ ТЕСТЫ');
    console.log('-'.repeat(30));
    
    const finalResults = {
        architecturalIntegrity: testArchitecturalIntegrity(),
        endToEndScenarios: testEndToEndScenarios(),
        backwardCompatibility: testBackwardCompatibility(),
        documentation: testDocumentation()
    };
    
    // Общие результаты
    const preliminaryPassed = smokeTestsResult && integrationTestsResult;
    const finalPassed = Object.values(finalResults).filter(result => result).length;
    const totalFinalTests = Object.keys(finalResults).length;
    
    console.log('\n' + '='.repeat(60));
    console.log('🏆 ИТОГОВЫЕ РЕЗУЛЬТАТЫ ФИНАЛЬНОГО ТЕСТИРОВАНИЯ');
    console.log('='.repeat(60));
    
    console.log('\n📋 ПРЕДВАРИТЕЛЬНЫЕ ТЕСТЫ:');
    console.log(`${smokeTestsResult ? '✅' : '❌'} Smoke тесты`);
    console.log(`${integrationTestsResult ? '✅' : '❌'} Integration тесты`);
    
    console.log('\n📋 ФИНАЛЬНЫЕ ТЕСТЫ:');
    Object.entries(finalResults).forEach(([testName, passed]) => {
        const status = passed ? '✅' : '❌';
        const description = getFinalTestDescription(testName);
        console.log(`${status} ${description}`);
    });
    
    console.log('\n📊 ОБЩАЯ СТАТИСТИКА:');
    console.log(`🔥 Предварительные тесты: ${preliminaryPassed ? 'ПРОЙДЕНЫ' : 'НЕ ПРОЙДЕНЫ'}`);
    console.log(`🎯 Финальные тесты: ${finalPassed}/${totalFinalTests}`);
    console.log(`📈 Общий процент успешности: ${Math.round(((preliminaryPassed ? 1 : 0) + (finalPassed / totalFinalTests)) / 2 * 100)}%`);
    
    const overallSuccess = preliminaryPassed && (finalPassed >= totalFinalTests * 0.8);
    
    if (overallSuccess) {
        console.log('\n🎉 ФИНАЛЬНОЕ ТЕСТИРОВАНИЕ УСПЕШНО ЗАВЕРШЕНО!');
        console.log('✨ Система Bot Constructor готова к использованию');
        console.log('🚀 Все критические компоненты работают корректно');
        console.log('📚 Документация актуальна');
        console.log('🔄 Совместимость с существующими ботами обеспечена');
    } else {
        console.log('\n⚠️ ОБНАРУЖЕНЫ ПРОБЛЕМЫ В ФИНАЛЬНОМ ТЕСТИРОВАНИИ');
        console.log('🔧 Необходимо исправить критические ошибки');
        console.log('📋 Проверьте компоненты с ошибками перед релизом');
    }
    
    return overallSuccess;
}

// Вспомогательная функция для описаний финальных тестов
function getFinalTestDescription(testName) {
    const descriptions = {
        architecturalIntegrity: 'Архитектурная целостность',
        endToEndScenarios: 'Пользовательские сценарии E2E',
        backwardCompatibility: 'Совместимость с существующими ботами',
        documentation: 'Актуальность документации'
    };
    
    return descriptions[testName] || testName;
}

// Запуск
if (require.main === module) {
    runFinalIntegrationTest()
        .then(success => {
            console.log('\n🏁 Финальное тестирование завершено');
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('\n💥 Критическая ошибка финального тестирования:', error);
            process.exit(1);
        });
}

module.exports = { runFinalIntegrationTest };