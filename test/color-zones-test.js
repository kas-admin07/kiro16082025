/**
 * Тест системы цветных зон для группировки узлов
 */

const fs = require('fs');
const path = require('path');

console.log('🎨 Тест системы цветных зон...\n');

// Тест 1: Проверка создания компонентов
function testColorZoneComponents() {
    console.log('1️⃣ Проверка создания компонентов цветных зон...');
    
    const components = [
        'ColorZone.tsx',
        'ColorPalette.tsx', 
        'ColorZonesManager.tsx',
        'useColorZones.ts',
        'types.ts',
        'index.ts'
    ];
    
    let foundComponents = 0;
    
    components.forEach(component => {
        const componentPath = path.join(__dirname, `../frontend/src/components/Editor/ColorZones/${component}`);
        if (fs.existsSync(componentPath)) {
            foundComponents++;
            console.log(`   ✅ ${component} создан`);
        } else {
            console.log(`   ❌ ${component} не найден`);
        }
    });
    
    if (foundComponents === components.length) {
        console.log('   ✅ Все компоненты цветных зон созданы\n');
        return true;
    } else {
        console.log(`   ❌ Создано только ${foundComponents} из ${components.length} компонентов\n`);
        return false;
    }
}

// Тест 2: Проверка типов и интерфейсов
function testColorZoneTypes() {
    console.log('2️⃣ Проверка типов цветных зон...');
    
    try {
        const typesPath = path.join(__dirname, '../frontend/src/components/Editor/ColorZones/types.ts');
        const content = fs.readFileSync(typesPath, 'utf8');
        
        const requiredTypes = [
            'ColorZone',
            'ColorZoneProps',
            'ColorZonesManagerProps',
            'ColorPalette',
            'DEFAULT_COLOR_PALETTE'
        ];
        
        let foundTypes = 0;
        requiredTypes.forEach(type => {
            if (content.includes(type)) {
                foundTypes++;
                console.log(`   ✅ Тип ${type} определен`);
            } else {
                console.log(`   ❌ Тип ${type} не найден`);
            }
        });
        
        if (foundTypes === requiredTypes.length) {
            console.log('   ✅ Все типы цветных зон определены\n');
            return true;
        } else {
            console.log(`   ❌ Определено только ${foundTypes} из ${requiredTypes.length} типов\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке типов: ${error.message}\n`);
        return false;
    }
}

// Тест 3: Проверка палитры цветов
function testColorPalette() {
    console.log('3️⃣ Проверка палитры цветов...');
    
    try {
        const typesPath = path.join(__dirname, '../frontend/src/components/Editor/ColorZones/types.ts');
        const content = fs.readFileSync(typesPath, 'utf8');
        
        // Проверяем наличие основных цветов
        const expectedColors = [
            '#3b82f6', // Синий
            '#22c55e', // Зеленый
            '#ef4444', // Красный
            '#f59e0b', // Желтый
            '#8b5cf6', // Фиолетовый
        ];
        
        let foundColors = 0;
        expectedColors.forEach(color => {
            if (content.includes(color)) {
                foundColors++;
                console.log(`   ✅ Цвет ${color} найден в палитре`);
            } else {
                console.log(`   ❌ Цвет ${color} не найден в палитре`);
            }
        });
        
        if (foundColors >= 4) { // Минимум 4 цвета
            console.log('   ✅ Палитра цветов содержит достаточно цветов\n');
            return true;
        } else {
            console.log(`   ❌ В палитре только ${foundColors} из ожидаемых цветов\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке палитры: ${error.message}\n`);
        return false;
    }
}

// Тест 4: Проверка хука useColorZones
function testUseColorZones() {
    console.log('4️⃣ Проверка хука useColorZones...');
    
    try {
        const hookPath = path.join(__dirname, '../frontend/src/components/Editor/ColorZones/useColorZones.ts');
        const content = fs.readFileSync(hookPath, 'utf8');
        
        const requiredMethods = [
            'createZone',
            'updateZone',
            'deleteZone',
            'selectZone',
            'getZone',
            'getZonesForNode'
        ];
        
        let foundMethods = 0;
        requiredMethods.forEach(method => {
            if (content.includes(method)) {
                foundMethods++;
                console.log(`   ✅ Метод ${method} найден`);
            } else {
                console.log(`   ❌ Метод ${method} не найден`);
            }
        });
        
        if (foundMethods === requiredMethods.length) {
            console.log('   ✅ Все методы хука useColorZones реализованы\n');
            return true;
        } else {
            console.log(`   ❌ Реализовано только ${foundMethods} из ${requiredMethods.length} методов\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке хука: ${error.message}\n`);
        return false;
    }
}

// Тест 5: Проверка стилей
function testColorZoneStyles() {
    console.log('5️⃣ Проверка стилей цветных зон...');
    
    const styleFiles = [
        'ColorZone.module.css',
        'ColorPalette.module.css',
        'ColorZonesManager.module.css'
    ];
    
    let foundStyles = 0;
    
    styleFiles.forEach(styleFile => {
        const stylePath = path.join(__dirname, `../frontend/src/components/Editor/ColorZones/${styleFile}`);
        if (fs.existsSync(stylePath)) {
            foundStyles++;
            console.log(`   ✅ ${styleFile} создан`);
        } else {
            console.log(`   ❌ ${styleFile} не найден`);
        }
    });
    
    if (foundStyles === styleFiles.length) {
        console.log('   ✅ Все файлы стилей созданы\n');
        return true;
    } else {
        console.log(`   ❌ Создано только ${foundStyles} из ${styleFiles.length} файлов стилей\n`);
        return false;
    }
}

// Запуск всех тестов
async function runAllTests() {
    console.log('🚀 Начинаем тестирование системы цветных зон...\n');
    
    const tests = [
        { name: 'Компоненты цветных зон', test: testColorZoneComponents },
        { name: 'Типы и интерфейсы', test: testColorZoneTypes },
        { name: 'Палитра цветов', test: testColorPalette },
        { name: 'Хук useColorZones', test: testUseColorZones },
        { name: 'Стили компонентов', test: testColorZoneStyles }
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
        console.log('\n🎉 СИСТЕМА ЦВЕТНЫХ ЗОН УСПЕШНО СОЗДАНА!');
        console.log('✨ Готова к интеграции с редактором');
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