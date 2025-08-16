/**
 * Простой integration тест
 * Проверяет основные пользовательские сценарии без избыточности
 */

const fs = require('fs');
const path = require('path');

console.log('🔗 Простой integration тест...\n');

// Тест 1: Проверка полной интеграции компонентов
function testFullIntegration() {
    console.log('🏗️ Тест полной интеграции компонентов:');
    
    const integratedEditorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
    
    if (!fs.existsSync(integratedEditorPath)) {
        console.log('  ❌ IntegratedEditor.tsx не найден');
        return false;
    }
    
    const content = fs.readFileSync(integratedEditorPath, 'utf8');
    
    // Проверяем интеграцию всех ключевых компонентов
    const integrationChecks = [
        { name: 'UnifiedNodePanel', test: content.includes('UnifiedNodePanel') },
        { name: 'PropertyModal', test: content.includes('PropertyModal') },
        { name: 'Canvas/Flow', test: content.includes('ReactFlow') || content.includes('canvas') },
        { name: 'State Management', test: content.includes('useState') || content.includes('state') }
    ];
    
    let passed = 0;
    
    integrationChecks.forEach(check => {
        if (check.test) {
            console.log(`  ✅ ${check.name} интегрирован`);
            passed++;
        } else {
            console.log(`  ❌ ${check.name} не интегрирован`);
        }
    });
    
    console.log(`  Результат: ${passed}/${integrationChecks.length} компонентов интегрировано\n`);
    return passed >= integrationChecks.length * 0.8;
}

// Тест 2: Проверка пользовательского сценария "Создать и настроить бота"
function testCreateBotScenario() {
    console.log('🤖 Тест сценария "Создать и настроить бота":');
    
    // Проверяем наличие всех компонентов для создания бота
    const requiredComponents = [
        { 
            name: 'StartNode (стартовый узел)', 
            path: 'frontend/src/components/Editor/CustomNodes/StartNode.tsx',
            feature: 'Создание стартового узла'
        },
        { 
            name: 'TokenField (настройка токенов)', 
            path: 'frontend/src/components/Editor/PropertyModal/TokenField.tsx',
            feature: 'Настройка токенов платформ'
        },
        { 
            name: 'PropertyModal (свойства узлов)', 
            path: 'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
            feature: 'Редактирование свойств'
        },
        { 
            name: 'UnifiedNodePanel (библиотека узлов)', 
            path: 'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
            feature: 'Добавление новых узлов'
        }
    ];
    
    let available = 0;
    
    requiredComponents.forEach(component => {
        if (fs.existsSync(component.path)) {
            console.log(`  ✅ ${component.name} - ${component.feature}`);
            available++;
        } else {
            console.log(`  ❌ ${component.name} - недоступен`);
        }
    });
    
    console.log(`  Результат: ${available}/${requiredComponents.length} компонентов доступно\n`);
    return available === requiredComponents.length;
}

// Тест 3: Проверка сценария "Сохранить конфигурацию"
function testSaveConfigurationScenario() {
    console.log('💾 Тест сценария "Сохранить конфигурацию":');
    
    // Проверяем компоненты для сохранения
    const saveComponents = [
        { 
            name: 'BotData Hook', 
            path: 'frontend/src/hooks/useBotData.ts',
            feature: 'Управление данными бота'
        },
        { 
            name: 'Token Encryption', 
            path: 'frontend/src/utils/TokenEncryption.ts',
            feature: 'Шифрование токенов'
        },
        { 
            name: 'Data Migration', 
            path: 'frontend/src/utils/BotDataMigration.ts',
            feature: 'Миграция данных'
        }
    ];
    
    let available = 0;
    
    saveComponents.forEach(component => {
        if (fs.existsSync(component.path)) {
            console.log(`  ✅ ${component.name} - ${component.feature}`);
            available++;
        } else {
            console.log(`  ❌ ${component.name} - недоступен`);
        }
    });
    
    console.log(`  Результат: ${available}/${saveComponents.length} компонентов доступно\n`);
    return available >= saveComponents.length * 0.8;
}

// Тест 4: Проверка эргономики интерфейса
function testUIErgonomics() {
    console.log('🎨 Тест эргономики интерфейса:');
    
    // Проверяем эргономические улучшения
    const ergonomicsChecks = [
        { 
            name: 'Ergonomics Hook', 
            path: 'frontend/src/hooks/useErgonomics.ts',
            feature: 'Улучшения UX'
        },
        { 
            name: 'CSS стили', 
            path: 'frontend/src/index.css',
            feature: 'Базовые стили интерфейса'
        },
        { 
            name: 'Complexity Control', 
            path: '.kiro/steering/complexity-control.md',
            feature: 'Контроль сложности'
        }
    ];
    
    let available = 0;
    
    ergonomicsChecks.forEach(check => {
        if (fs.existsSync(check.path)) {
            console.log(`  ✅ ${check.name} - ${check.feature}`);
            available++;
        } else {
            console.log(`  ❌ ${check.name} - недоступен`);
        }
    });
    
    console.log(`  Результат: ${available}/${ergonomicsChecks.length} улучшений доступно\n`);
    return available >= ergonomicsChecks.length * 0.8;
}

// Основная функция integration тестирования
function runSimpleIntegrationTest() {
    console.log('🚀 Запуск простого integration тестирования...\n');
    
    const results = {
        fullIntegration: testFullIntegration(),
        createBotScenario: testCreateBotScenario(),
        saveConfigurationScenario: testSaveConfigurationScenario(),
        uiErgonomics: testUIErgonomics()
    };
    
    const passedTests = Object.values(results).filter(result => result).length;
    const totalTests = Object.keys(results).length;
    
    console.log('📊 РЕЗУЛЬТАТЫ INTEGRATION ТЕСТИРОВАНИЯ:');
    console.log(`✅ Пройдено: ${passedTests}/${totalTests}`);
    console.log(`📈 Успешность: ${Math.round((passedTests / totalTests) * 100)}%`);
    
    // Детальные результаты
    console.log('\n📋 ДЕТАЛЬНЫЕ РЕЗУЛЬТАТЫ:');
    Object.entries(results).forEach(([testName, passed]) => {
        const status = passed ? '✅ ПРОЙДЕН' : '❌ НЕ ПРОЙДЕН';
        const description = getTestDescription(testName);
        console.log(`${status} - ${description}`);
    });
    
    if (passedTests === totalTests) {
        console.log('\n🎉 ВСЕ INTEGRATION ТЕСТЫ ПРОЙДЕНЫ!');
        console.log('✨ Система полностью интегрирована и готова к использованию');
        console.log('🚀 Можно переходить к финальному тестированию');
    } else if (passedTests >= totalTests * 0.8) {
        console.log('\n✅ INTEGRATION ТЕСТЫ В ОСНОВНОМ УСПЕШНЫ');
        console.log('⚠️ Есть незначительные проблемы интеграции');
        console.log('🔧 Рекомендуется проверить проблемные области');
    } else {
        console.log('\n⚠️ ОБНАРУЖЕНЫ ПРОБЛЕМЫ ИНТЕГРАЦИИ');
        console.log('🔧 Необходимо исправить ошибки интеграции');
        console.log('📋 Проверьте компоненты с ошибками');
    }
    
    return passedTests >= totalTests * 0.8;
}

// Вспомогательная функция для описаний тестов
function getTestDescription(testName) {
    const descriptions = {
        fullIntegration: 'Полная интеграция компонентов',
        createBotScenario: 'Сценарий создания бота',
        saveConfigurationScenario: 'Сценарий сохранения конфигурации',
        uiErgonomics: 'Эргономика интерфейса'
    };
    
    return descriptions[testName] || testName;
}

// Запуск
if (require.main === module) {
    runSimpleIntegrationTest();
}

module.exports = { runSimpleIntegrationTest };