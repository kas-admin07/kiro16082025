/**
 * Тест системы единого рендеринга узлов
 * Проверяет интеграцию UnifiedNodeRenderer с NodeLibrary
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест системы единого рендеринга узлов...\n');

// Тест 1: Проверка создания UnifiedNodeRenderer
function testUnifiedNodeRenderer() {
    console.log('1️⃣ Проверка UnifiedNodeRenderer...');
    
    try {
        const rendererPath = path.join(__dirname, '../frontend/src/components/Editor/NodeRegistry/UnifiedNodeRenderer.tsx');
        
        if (!fs.existsSync(rendererPath)) {
            console.log('   ❌ UnifiedNodeRenderer.tsx не найден');
            return false;
        }
        
        const content = fs.readFileSync(rendererPath, 'utf8');
        
        // Проверяем наличие основных режимов рендеринга
        const requiredModes = ['library', 'canvas', 'preview'];
        let foundModes = 0;
        
        requiredModes.forEach(mode => {
            if (content.includes(`mode === '${mode}'`)) {
                foundModes++;
                console.log(`   ✅ Режим "${mode}" реализован`);
            } else {
                console.log(`   ❌ Режим "${mode}" не найден`);
            }
        });
        
        if (foundModes === requiredModes.length) {
            console.log('   ✅ Все режимы рендеринга реализованы\n');
            return true;
        } else {
            console.log(`   ❌ Реализовано только ${foundModes} из ${requiredModes.length} режимов\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке UnifiedNodeRenderer: ${error.message}\n`);
        return false;
    }
}

// Тест 2: Проверка интеграции с NodeLibrary
function testNodeLibraryIntegration() {
    console.log('2️⃣ Проверка интеграции с NodeLibrary...');
    
    try {
        const libraryPath = path.join(__dirname, '../frontend/src/components/Editor/NodeLibrary/NodeLibrary.tsx');
        
        if (!fs.existsSync(libraryPath)) {
            console.log('   ❌ NodeLibrary.tsx не найден');
            return false;
        }
        
        const content = fs.readFileSync(libraryPath, 'utf8');
        
        // Проверяем импорт UnifiedNodeRenderer
        if (content.includes('import UnifiedNodeRenderer')) {
            console.log('   ✅ UnifiedNodeRenderer импортирован в NodeLibrary');
        } else {
            console.log('   ❌ UnifiedNodeRenderer не импортирован в NodeLibrary');
            return false;
        }
        
        // Проверяем использование UnifiedNodeRenderer
        if (content.includes('<UnifiedNodeRenderer')) {
            console.log('   ✅ UnifiedNodeRenderer используется в рендеринге');
        } else {
            console.log('   ❌ UnifiedNodeRenderer не используется в рендеринге');
            return false;
        }
        
        // Проверяем режим library
        if (content.includes('mode="library"')) {
            console.log('   ✅ Режим "library" используется');
        } else {
            console.log('   ❌ Режим "library" не используется');
            return false;
        }
        
        console.log('   ✅ Интеграция с NodeLibrary успешна\n');
        return true;
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке интеграции: ${error.message}\n`);
        return false;
    }
}

// Тест 3: Проверка SimpleUsageHelper
function testSimpleUsageHelper() {
    console.log('3️⃣ Проверка SimpleUsageHelper...');
    
    try {
        const helperPath = path.join(__dirname, '../frontend/src/components/Editor/UsageAnalyzer/SimpleUsageHelper.ts');
        
        if (!fs.existsSync(helperPath)) {
            console.log('   ❌ SimpleUsageHelper.ts не найден');
            return false;
        }
        
        const content = fs.readFileSync(helperPath, 'utf8');
        
        // Проверяем основные методы
        const requiredMethods = [
            'getFrequencyColor',
            'getFrequencyIcon', 
            'getFrequencyDescription',
            'sortByFrequency',
            'groupByFrequency'
        ];
        
        let foundMethods = 0;
        requiredMethods.forEach(method => {
            if (content.includes(`static ${method}`)) {
                foundMethods++;
                console.log(`   ✅ Метод ${method} найден`);
            } else {
                console.log(`   ❌ Метод ${method} не найден`);
            }
        });
        
        if (foundMethods === requiredMethods.length) {
            console.log('   ✅ Все методы SimpleUsageHelper реализованы\n');
            return true;
        } else {
            console.log(`   ❌ Реализовано только ${foundMethods} из ${requiredMethods.length} методов\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке SimpleUsageHelper: ${error.message}\n`);
        return false;
    }
}

// Тест 4: Проверка NodeRegistry
function testNodeRegistry() {
    console.log('4️⃣ Проверка NodeRegistry...');
    
    try {
        const registryPath = path.join(__dirname, '../frontend/src/components/Editor/NodeRegistry/NodeRegistry.ts');
        
        if (!fs.existsSync(registryPath)) {
            console.log('   ❌ NodeRegistry.ts не найден');
            return false;
        }
        
        const content = fs.readFileSync(registryPath, 'utf8');
        
        // Проверяем основные узлы
        const requiredNodes = [
            'entry-point',
            'command',
            'interactive-menu',
            'action-send-message',
            'switch-command',
            'multi-node'
        ];
        
        let foundNodes = 0;
        requiredNodes.forEach(nodeType => {
            if (content.includes(`type: '${nodeType}'`)) {
                foundNodes++;
                console.log(`   ✅ Узел "${nodeType}" зарегистрирован`);
            } else {
                console.log(`   ❌ Узел "${nodeType}" не найден`);
            }
        });
        
        if (foundNodes === requiredNodes.length) {
            console.log('   ✅ Все основные узлы зарегистрированы\n');
            return true;
        } else {
            console.log(`   ❌ Зарегистрировано только ${foundNodes} из ${requiredNodes.length} узлов\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке NodeRegistry: ${error.message}\n`);
        return false;
    }
}

// Запуск всех тестов
async function runAllTests() {
    console.log('🚀 Начинаем тестирование системы единого рендеринга...\n');
    
    const tests = [
        { name: 'UnifiedNodeRenderer', test: testUnifiedNodeRenderer },
        { name: 'NodeLibrary интеграция', test: testNodeLibraryIntegration },
        { name: 'SimpleUsageHelper', test: testSimpleUsageHelper },
        { name: 'NodeRegistry', test: testNodeRegistry }
    ];
    
    let passedTests = 0;
    const totalTests = tests.length;
    
    for (const { name, test } of tests) {
        if (test()) {
            passedTests++;
        }
    }
    
    console.log('📊 РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    console.log(`✅ Пройдено: ${passedTests}/${totalTests} тестов`);
    console.log(`❌ Провалено: ${totalTests - passedTests}/${totalTests} тестов`);
    
    if (passedTests === totalTests) {
        console.log('\n🎉 СИСТЕМА ЕДИНОГО РЕНДЕРИНГА УЗЛОВ УСПЕШНО РЕАЛИЗОВАНА!');
        console.log('✨ UnifiedNodeRenderer готов к использованию');
        return true;
    } else {
        console.log('\n⚠️ Некоторые компоненты требуют доработки');
        return false;
    }
}

// Запуск тестов
runAllTests().then(success => {
    process.exit(success ? 0 : 1);
}).catch(error => {
    console.error('❌ Критическая ошибка при тестировании:', error);
    process.exit(1);
});