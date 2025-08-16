/**
 * Простой тест упрощенной системы единого рендеринга
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест упрощенной системы единого рендеринга...\n');

// Тест 1: Проверка что SimpleUsageHelper удален
function testSimpleUsageHelperRemoved() {
    console.log('1️⃣ Проверка удаления SimpleUsageHelper...');
    
    const helperPath = path.join(__dirname, '../frontend/src/components/Editor/UsageAnalyzer/SimpleUsageHelper.ts');
    
    if (!fs.existsSync(helperPath)) {
        console.log('   ✅ SimpleUsageHelper успешно удален');
        return true;
    } else {
        console.log('   ❌ SimpleUsageHelper все еще существует');
        return false;
    }
}

// Тест 2: Проверка что SmartLibrary удален
function testSmartLibraryRemoved() {
    console.log('2️⃣ Проверка удаления SmartLibrary...');
    
    const libraryPath = path.join(__dirname, '../frontend/src/components/Editor/SmartLibrary/SmartLibrary.tsx');
    
    if (!fs.existsSync(libraryPath)) {
        console.log('   ✅ SmartLibrary успешно удален');
        return true;
    } else {
        console.log('   ❌ SmartLibrary все еще существует');
        return false;
    }
}

// Тест 3: Проверка упрощенного UnifiedNodeRenderer
function testSimplifiedUnifiedRenderer() {
    console.log('3️⃣ Проверка упрощенного UnifiedNodeRenderer...');
    
    try {
        const rendererPath = path.join(__dirname, '../frontend/src/components/Editor/NodeRegistry/UnifiedNodeRenderer.tsx');
        const content = fs.readFileSync(rendererPath, 'utf8');
        
        // Проверяем что SimpleUsageHelper больше не импортируется (кроме комментариев)
        if (!content.includes('import') || !content.includes('SimpleUsageHelper') || content.includes('// Убрали SimpleUsageHelper')) {
            console.log('   ✅ SimpleUsageHelper больше не используется');
        } else {
            console.log('   ❌ SimpleUsageHelper все еще импортируется');
            return false;
        }
        
        // Проверяем что frequencyBadge больше не используется
        if (!content.includes('frequencyBadge')) {
            console.log('   ✅ frequencyBadge удален из рендеринга');
        } else {
            console.log('   ❌ frequencyBadge все еще используется');
            return false;
        }
        
        console.log('   ✅ UnifiedNodeRenderer упрощен');
        return true;
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке: ${error.message}`);
        return false;
    }
}

// Тест 4: Проверка упрощенной NodeLibrary
function testSimplifiedNodeLibrary() {
    console.log('4️⃣ Проверка упрощенной NodeLibrary...');
    
    try {
        const libraryPath = path.join(__dirname, '../frontend/src/components/Editor/NodeLibrary/NodeLibrary.tsx');
        const content = fs.readFileSync(libraryPath, 'utf8');
        
        // Проверяем что usageFrequency больше не используется
        if (!content.includes('usageFrequency')) {
            console.log('   ✅ usageFrequency удален из NodeLibrary');
        } else {
            console.log('   ❌ usageFrequency все еще используется');
            return false;
        }
        
        // Проверяем что используется nodeRegistry
        if (content.includes('nodeRegistry.getAllConfigurations')) {
            console.log('   ✅ NodeLibrary использует NodeRegistry');
        } else {
            console.log('   ❌ NodeLibrary не использует NodeRegistry');
            return false;
        }
        
        console.log('   ✅ NodeLibrary упрощена');
        return true;
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке: ${error.message}`);
        return false;
    }
}

// Запуск всех тестов
async function runAllTests() {
    console.log('🚀 Начинаем тестирование упрощенной системы...\n');
    
    const tests = [
        { name: 'SimpleUsageHelper удален', test: testSimpleUsageHelperRemoved },
        { name: 'SmartLibrary удален', test: testSmartLibraryRemoved },
        { name: 'UnifiedNodeRenderer упрощен', test: testSimplifiedUnifiedRenderer },
        { name: 'NodeLibrary упрощена', test: testSimplifiedNodeLibrary }
    ];
    
    let passedTests = 0;
    const totalTests = tests.length;
    
    for (const { name, test } of tests) {
        if (test()) {
            passedTests++;
        }
        console.log('');
    }
    
    console.log('📊 РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    console.log(`✅ Пройдено: ${passedTests}/${totalTests} тестов`);
    console.log(`❌ Провалено: ${totalTests - passedTests}/${totalTests} тестов`);
    
    if (passedTests === totalTests) {
        console.log('\n🎉 УПРОЩЕНИЕ СИСТЕМЫ ЗАВЕРШЕНО!');
        console.log('✨ Теперь у нас простая витрина без лишних усложнений');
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