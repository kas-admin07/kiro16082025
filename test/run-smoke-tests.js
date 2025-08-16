/**
 * Запуск всех smoke тестов
 * Простая и быстрая проверка основной функциональности
 */

const { runSmokeTests } = require('./smoke-tests');
const { runTokenValidationTest } = require('./simple-token-validation-test');
const { runPropertyModalTest } = require('./simple-property-modal-test');

console.log('🚀 ЗАПУСК ВСЕХ SMOKE ТЕСТОВ\n');
console.log('=' .repeat(50));

async function runAllSmokeTests() {
    const testResults = [];
    
    try {
        // 1. Основные smoke тесты
        console.log('\n1️⃣ ОСНОВНЫЕ SMOKE ТЕСТЫ');
        console.log('-'.repeat(30));
        const smokeResult = await runSmokeTests();
        testResults.push({ name: 'Основные smoke тесты', passed: smokeResult });
        
        // 2. Тесты валидации токенов
        console.log('\n2️⃣ ТЕСТЫ ВАЛИДАЦИИ ТОКЕНОВ');
        console.log('-'.repeat(30));
        const tokenResult = runTokenValidationTest();
        testResults.push({ name: 'Валидация токенов', passed: tokenResult });
        
        // 3. Тесты PropertyModal
        console.log('\n3️⃣ ТЕСТЫ PROPERTYMODAL');
        console.log('-'.repeat(30));
        const modalResult = runPropertyModalTest();
        testResults.push({ name: 'PropertyModal', passed: modalResult });
        
    } catch (error) {
        console.error('\n❌ Критическая ошибка при запуске тестов:', error);
        return false;
    }
    
    // Итоговые результаты
    console.log('\n' + '='.repeat(50));
    console.log('📊 ИТОГОВЫЕ РЕЗУЛЬТАТЫ SMOKE ТЕСТИРОВАНИЯ');
    console.log('='.repeat(50));
    
    const passedTests = testResults.filter(result => result.passed).length;
    const totalTests = testResults.length;
    
    testResults.forEach(result => {
        const status = result.passed ? '✅ ПРОЙДЕН' : '❌ НЕ ПРОЙДЕН';
        console.log(`${status} - ${result.name}`);
    });
    
    console.log('\n📈 ОБЩАЯ СТАТИСТИКА:');
    console.log(`✅ Успешных тестов: ${passedTests}/${totalTests}`);
    console.log(`📊 Процент успешности: ${Math.round((passedTests / totalTests) * 100)}%`);
    
    if (passedTests === totalTests) {
        console.log('\n🎉 ВСЕ SMOKE ТЕСТЫ ПРОЙДЕНЫ УСПЕШНО!');
        console.log('✨ Система готова к использованию');
        console.log('🚀 Можно переходить к финальной интеграции');
    } else if (passedTests >= totalTests * 0.8) {
        console.log('\n✅ БОЛЬШИНСТВО ТЕСТОВ ПРОЙДЕНО');
        console.log('⚠️ Есть незначительные проблемы, но система работоспособна');
        console.log('🔧 Рекомендуется исправить оставшиеся проблемы');
    } else {
        console.log('\n⚠️ ОБНАРУЖЕНЫ СЕРЬЕЗНЫЕ ПРОБЛЕМЫ');
        console.log('🔧 Необходимо исправить ошибки перед продолжением');
        console.log('📋 Проверьте компоненты с ошибками');
    }
    
    return passedTests >= totalTests * 0.8;
}

// Запуск всех тестов
if (require.main === module) {
    runAllSmokeTests()
        .then(success => {
            console.log('\n🏁 Smoke тестирование завершено');
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('\n💥 Критическая ошибка:', error);
            process.exit(1);
        });
}

module.exports = { runAllSmokeTests };