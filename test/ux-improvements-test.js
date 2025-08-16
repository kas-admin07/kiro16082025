/**
 * Тест критических исправлений UX редактора
 * Проверяет все выполненные улучшения интерфейса
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Запуск тестов критических исправлений UX...\n');

// Тест 1: Проверка замены технических названий в NodeLibrary
function testNodeLibraryTranslations() {
    console.log('1️⃣ Проверка переводов в NodeLibrary...');
    
    try {
        const nodeLibraryPath = path.join(__dirname, '../frontend/src/components/Editor/NodeLibrary/NodeLibrary.tsx');
        const content = fs.readFileSync(nodeLibraryPath, 'utf8');
        
        // Проверяем наличие понятных названий с иконками
        const expectedTranslations = [
            '🚀 Точка входа',
            '⚡ Команда бота', 
            '📋 Интерактивное меню',
            '💬 Отправить сообщение',
            '🔀 Переключатель команд',
            '📦 Составной узел'
        ];
        
        let foundTranslations = 0;
        expectedTranslations.forEach(translation => {
            if (content.includes(translation)) {
                foundTranslations++;
                console.log(`   ✅ Найден перевод: "${translation}"`);
            } else {
                console.log(`   ❌ Не найден перевод: "${translation}"`);
            }
        });
        
        if (foundTranslations === expectedTranslations.length) {
            console.log('   ✅ Все технические названия заменены на понятные\n');
            return true;
        } else {
            console.log(`   ❌ Заменено только ${foundTranslations} из ${expectedTranslations.length} названий\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке NodeLibrary: ${error.message}\n`);
        return false;
    }
}

// Тест 2: Проверка системы переводов ошибок
function testErrorTranslations() {
    console.log('2️⃣ Проверка системы переводов ошибок...');
    
    try {
        const errorTranslationsPath = path.join(__dirname, '../frontend/src/utils/errorTranslations.ts');
        
        if (!fs.existsSync(errorTranslationsPath)) {
            console.log('   ❌ Файл errorTranslations.ts не найден\n');
            return false;
        }
        
        const content = fs.readFileSync(errorTranslationsPath, 'utf8');
        
        // Проверяем наличие основных функций
        const requiredFunctions = [
            'translateError',
            'getErrorCategory', 
            'getErrorIcon'
        ];
        
        let foundFunctions = 0;
        requiredFunctions.forEach(func => {
            if (content.includes(func)) {
                foundFunctions++;
                console.log(`   ✅ Найдена функция: ${func}`);
            } else {
                console.log(`   ❌ Не найдена функция: ${func}`);
            }
        });
        
        if (foundFunctions === requiredFunctions.length) {
            console.log('   ✅ Система переводов ошибок создана\n');
            return true;
        } else {
            console.log(`   ❌ Найдено только ${foundFunctions} из ${requiredFunctions.length} функций\n`);
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке переводов ошибок: ${error.message}\n`);
        return false;
    }
}

// Тест 3: Проверка исправлений в Dashboard
function testDashboardImprovements() {
    console.log('3️⃣ Проверка исправлений в Dashboard...');
    
    try {
        const dashboardPath = path.join(__dirname, '../frontend/src/components/Dashboard/Dashboard.tsx');
        const content = fs.readFileSync(dashboardPath, 'utf8');
        
        // Проверяем замену заголовка
        if (content.includes('🤖 Конструктор ботов')) {
            console.log('   ✅ Заголовок заменен на "🤖 Конструктор ботов"');
        } else if (content.includes('Bot Constructor')) {
            console.log('   ❌ Заголовок все еще "Bot Constructor"');
            return false;
        } else {
            console.log('   ⚠️ Заголовок не найден');
        }
        
        // Проверяем переводы статусов
        if (content.includes('statusTranslations')) {
            console.log('   ✅ Система переводов статусов найдена');
        } else {
            console.log('   ❌ Система переводов статусов не найдена');
            return false;
        }
        
        console.log('   ✅ Dashboard исправлен\n');
        return true;
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке Dashboard: ${error.message}\n`);
        return false;
    }
}

// Тест 4: Проверка интеграции переводов в ValidationPanel
function testValidationPanelIntegration() {
    console.log('4️⃣ Проверка интеграции переводов в ValidationPanel...');
    
    try {
        const validationPanelPath = path.join(__dirname, '../frontend/src/components/Editor/ValidationPanel/ValidationPanel.tsx');
        const content = fs.readFileSync(validationPanelPath, 'utf8');
        
        // Проверяем импорт переводов ошибок
        if (content.includes('errorTranslations')) {
            console.log('   ✅ Импорт переводов ошибок найден');
        } else {
            console.log('   ❌ Импорт переводов ошибок не найден');
            return false;
        }
        
        // Проверяем использование русских текстов
        const russianTexts = [
            'Оптимизатор схемы',
            'Проверка схемы',
            'Схема готова к использованию'
        ];
        
        let foundTexts = 0;
        russianTexts.forEach(text => {
            if (content.includes(text)) {
                foundTexts++;
                console.log(`   ✅ Найден русский текст: "${text}"`);
            }
        });
        
        if (foundTexts > 0) {
            console.log('   ✅ ValidationPanel использует русские тексты\n');
            return true;
        } else {
            console.log('   ❌ Русские тексты не найдены\n');
            return false;
        }
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке ValidationPanel: ${error.message}\n`);
        return false;
    }
}

// Тест 5: Проверка улучшений PropertyPanel
function testPropertyPanelImprovements() {
    console.log('5️⃣ Проверка улучшений PropertyPanel...');
    
    try {
        const propertyPanelPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyPanel/PropertyPanel.tsx');
        const content = fs.readFileSync(propertyPanelPath, 'utf8');
        
        // Проверяем импорт локализации
        if (content.includes('getNodeTypeTranslation')) {
            console.log('   ✅ Импорт переводов типов узлов найден');
        } else {
            console.log('   ❌ Импорт переводов типов узлов не найден');
            return false;
        }
        
        // Проверяем отображение типа узла
        if (content.includes('⚙️ Настройки узла')) {
            console.log('   ✅ Заголовок с иконкой найден');
        } else {
            console.log('   ❌ Заголовок с иконкой не найден');
            return false;
        }
        
        console.log('   ✅ PropertyPanel улучшен\n');
        return true;
        
    } catch (error) {
        console.log(`   ❌ Ошибка при проверке PropertyPanel: ${error.message}\n`);
        return false;
    }
}

// Запуск всех тестов
async function runAllTests() {
    console.log('🚀 Начинаем тестирование критических исправлений UX...\n');
    
    const tests = [
        { name: 'NodeLibrary переводы', test: testNodeLibraryTranslations },
        { name: 'Система переводов ошибок', test: testErrorTranslations },
        { name: 'Dashboard исправления', test: testDashboardImprovements },
        { name: 'ValidationPanel интеграция', test: testValidationPanelIntegration },
        { name: 'PropertyPanel улучшения', test: testPropertyPanelImprovements }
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
        console.log('\n🎉 ВСЕ КРИТИЧЕСКИЕ ИСПРАВЛЕНИЯ UX УСПЕШНО РЕАЛИЗОВАНЫ!');
        console.log('✨ Интерфейс редактора значительно улучшен для пользователей');
        return true;
    } else {
        console.log('\n⚠️ Некоторые исправления требуют доработки');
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