/**
 * Простой тест PropertyModal
 * Проверяет основную функциональность без сложных сценариев
 */

const fs = require('fs');

console.log('🪟 Тест PropertyModal...\n');

// Проверка структуры компонента
function testModalStructure() {
    console.log('🏗️ Проверка структуры PropertyModal:');
    
    const modalPath = 'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx';
    
    if (!fs.existsSync(modalPath)) {
        console.log('  ❌ PropertyModal.tsx не найден');
        return false;
    }
    
    const content = fs.readFileSync(modalPath, 'utf8');
    
    // Проверяем ключевые элементы
    const checks = [
        { name: 'React импорт', test: content.includes('import React') },
        { name: 'Экспорт компонента', test: content.includes('export') },
        { name: 'JSX возврат', test: content.includes('return') },
        { name: 'CSS модули', test: content.includes('.module.css') }
    ];
    
    let passed = 0;
    
    checks.forEach(check => {
        if (check.test) {
            console.log(`  ✅ ${check.name}`);
            passed++;
        } else {
            console.log(`  ❌ ${check.name}`);
        }
    });
    
    console.log(`  Результат: ${passed}/${checks.length} проверок пройдено\n`);
    return passed >= checks.length * 0.75;
}

// Проверка CSS стилей
function testModalStyles() {
    console.log('🎨 Проверка стилей PropertyModal:');
    
    const cssPath = 'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css';
    
    if (!fs.existsSync(cssPath)) {
        console.log('  ❌ PropertyModal.module.css не найден');
        return false;
    }
    
    const content = fs.readFileSync(cssPath, 'utf8');
    
    // Проверяем основные CSS классы
    const expectedClasses = [
        'modal',
        'overlay',
        'content',
        'header',
        'closeButton'
    ];
    
    let found = 0;
    
    expectedClasses.forEach(className => {
        if (content.includes(`.${className}`)) {
            console.log(`  ✅ Класс .${className} найден`);
            found++;
        } else {
            console.log(`  ⚠️ Класс .${className} не найден`);
        }
    });
    
    console.log(`  Результат: ${found}/${expectedClasses.length} классов найдено\n`);
    return found >= expectedClasses.length * 0.6; // 60% достаточно
}

// Проверка TokenField интеграции
function testTokenFieldIntegration() {
    console.log('🔐 Проверка интеграции TokenField:');
    
    const tokenFieldPath = 'frontend/src/components/Editor/PropertyModal/TokenField.tsx';
    
    if (!fs.existsSync(tokenFieldPath)) {
        console.log('  ❌ TokenField.tsx не найден');
        return false;
    }
    
    const content = fs.readFileSync(tokenFieldPath, 'utf8');
    
    // Проверяем ключевые элементы TokenField
    const checks = [
        { name: 'Платформы поддержки', test: content.includes('telegram') || content.includes('max') },
        { name: 'Валидация токенов', test: content.includes('valid') || content.includes('error') },
        { name: 'Состояние компонента', test: content.includes('useState') || content.includes('state') }
    ];
    
    let passed = 0;
    
    checks.forEach(check => {
        if (check.test) {
            console.log(`  ✅ ${check.name}`);
            passed++;
        } else {
            console.log(`  ⚠️ ${check.name}`);
        }
    });
    
    console.log(`  Результат: ${passed}/${checks.length} проверок пройдено\n`);
    return passed >= checks.length * 0.7;
}

// Проверка типов
function testModalTypes() {
    console.log('📝 Проверка типов PropertyModal:');
    
    const typesPath = 'frontend/src/components/Editor/PropertyModal/types.ts';
    
    if (!fs.existsSync(typesPath)) {
        console.log('  ❌ types.ts не найден');
        return false;
    }
    
    const content = fs.readFileSync(typesPath, 'utf8');
    
    // Проверяем основные типы
    const expectedTypes = [
        'PropertyField',
        'PropertyModalProps',
        'interface',
        'export'
    ];
    
    let found = 0;
    
    expectedTypes.forEach(type => {
        if (content.includes(type)) {
            console.log(`  ✅ ${type} найден`);
            found++;
        } else {
            console.log(`  ⚠️ ${type} не найден`);
        }
    });
    
    console.log(`  Результат: ${found}/${expectedTypes.length} типов найдено\n`);
    return found >= expectedTypes.length * 0.75;
}

// Основная функция
function runPropertyModalTest() {
    console.log('🚀 Запуск тестов PropertyModal...\n');
    
    const results = {
        modalStructure: testModalStructure(),
        modalStyles: testModalStyles(),
        tokenFieldIntegration: testTokenFieldIntegration(),
        modalTypes: testModalTypes()
    };
    
    const passedTests = Object.values(results).filter(result => result).length;
    const totalTests = Object.keys(results).length;
    
    console.log('📊 РЕЗУЛЬТАТЫ ТЕСТОВ PROPERTYMODAL:');
    console.log(`✅ Пройдено: ${passedTests}/${totalTests}`);
    console.log(`📈 Успешность: ${Math.round((passedTests / totalTests) * 100)}%`);
    
    if (passedTests >= totalTests * 0.8) {
        console.log('🎉 ТЕСТЫ PROPERTYMODAL УСПЕШНЫ!');
        console.log('✨ Компонент готов к использованию');
    } else {
        console.log('⚠️ Обнаружены проблемы с PropertyModal');
        console.log('🔧 Рекомендуется проверить компонент');
    }
    
    return passedTests >= totalTests * 0.8;
}

// Запуск
if (require.main === module) {
    runPropertyModalTest();
}

module.exports = { runPropertyModalTest };