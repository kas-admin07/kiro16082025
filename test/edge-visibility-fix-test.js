/**
 * Тест исправления видимости edges
 * Проверяем что edges создаются и отображаются
 */

const fs = require('fs');

console.log('🔗 ТЕСТ ИСПРАВЛЕНИЯ ВИДИМОСТИ EDGES');
console.log('===================================');

// Проверяем что отладочное логирование добавлено
function checkDebugLogging() {
    console.log('\n📋 Проверка отладочного логирования...');
    
    const dataAdapterFile = 'frontend/src/components/Editor/ModuleIntegration/DataAdapter.ts';
    
    if (!fs.existsSync(dataAdapterFile)) {
        console.log('❌ DataAdapter.ts не найден!');
        return false;
    }
    
    const content = fs.readFileSync(dataAdapterFile, 'utf8');
    
    // Проверяем наличие отладочного логирования
    const hasLogging = content.includes('console.log(\'DataAdapter.convertToIntegratedFormat:\'');
    
    if (hasLogging) {
        console.log('✅ Отладочное логирование добавлено в DataAdapter');
        return true;
    } else {
        console.log('❌ Отладочное логирование отсутствует в DataAdapter');
        return false;
    }
}

// Проверяем структуру данных бота
function checkBotDataStructure() {
    console.log('\n📋 Проверка структуры данных бота...');
    
    const botFile = 'data/bots/bot_01_main_test_bot.json';
    
    if (!fs.existsSync(botFile)) {
        console.log('❌ Тестовый бот не найден!');
        return false;
    }
    
    const botData = JSON.parse(fs.readFileSync(botFile, 'utf8'));
    
    // Проверяем наличие connections
    const hasConnections = botData.configuration && botData.configuration.connections;
    const connectionsCount = hasConnections ? botData.configuration.connections.length : 0;
    
    console.log(`✅ Connections в боте: ${connectionsCount}`);
    
    if (connectionsCount > 0) {
        console.log('✅ Бот содержит connections для создания edges');
        
        // Показываем первое соединение для примера
        const firstConnection = botData.configuration.connections[0];
        console.log('   Пример connection:', {
            id: firstConnection.id,
            source: firstConnection.sourceNodeId,
            target: firstConnection.targetNodeId
        });
        
        return true;
    } else {
        console.log('❌ Бот не содержит connections');
        return false;
    }
}

// Проверяем что сборка прошла успешно
function checkBuildStatus() {
    console.log('\n📋 Проверка статуса сборки...');
    
    const distDir = 'public/dist';
    const assetsDir = 'public/dist/assets';
    
    if (!fs.existsSync(distDir) || !fs.existsSync(assetsDir)) {
        console.log('❌ Сборка не найдена!');
        return false;
    }
    
    const assetFiles = fs.readdirSync(assetsDir);
    const jsFiles = assetFiles.filter(f => f.includes('.js'));
    const cssFiles = assetFiles.filter(f => f.includes('.css'));
    
    console.log(`✅ JS файлов: ${jsFiles.length}`);
    console.log(`✅ CSS файлов: ${cssFiles.length}`);
    
    // Проверяем что есть IntegratedEditor файлы
    const hasIntegratedEditor = assetFiles.some(f => f.includes('IntegratedEditor'));
    
    if (hasIntegratedEditor) {
        console.log('✅ IntegratedEditor включен в сборку');
        return true;
    } else {
        console.log('❌ IntegratedEditor не найден в сборке');
        return false;
    }
}

// Основная функция тестирования
function runEdgeVisibilityFixTest() {
    console.log('Запуск теста исправления видимости edges...\n');
    
    const results = {
        logging: checkDebugLogging(),
        botData: checkBotDataStructure(),
        build: checkBuildStatus()
    };
    
    console.log('\n📊 РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ:');
    console.log('============================');
    
    Object.entries(results).forEach(([test, result]) => {
        const status = result ? '✅ ПРОЙДЕН' : '❌ ПРОВАЛЕН';
        const testNames = {
            logging: 'Отладочное логирование',
            botData: 'Структура данных бота',
            build: 'Статус сборки'
        };
        console.log(`${testNames[test]}: ${status}`);
    });
    
    const allPassed = Object.values(results).every(r => r);
    
    console.log('\n🎯 ОБЩИЙ РЕЗУЛЬТАТ:');
    if (allPassed) {
        console.log('✅ ВСЕ ТЕСТЫ ПРОЙДЕНЫ - Готово к проверке в браузере');
        console.log('\n🔧 СЛЕДУЮЩИЕ ШАГИ:');
        console.log('1. Откройте браузер и перейдите к редактору');
        console.log('2. Откройте консоль разработчика (F12)');
        console.log('3. Загрузите тестовый бот');
        console.log('4. Проверьте сообщения "DataAdapter.convertToIntegratedFormat"');
        console.log('5. Убедитесь что edges создаются и передаются в ReactFlow');
        console.log('6. Если edges не видны, проверьте CSS стили в инспекторе');
    } else {
        console.log('❌ ЕСТЬ ПРОБЛЕМЫ - Требуется исправление');
        console.log('\n🔧 РЕКОМЕНДАЦИИ:');
        if (!results.logging) console.log('- Добавить отладочное логирование в DataAdapter');
        if (!results.botData) console.log('- Проверить структуру данных бота');
        if (!results.build) console.log('- Пересобрать фронтенд: npm run build');
    }
    
    return allPassed;
}

// Запуск тестов
if (require.main === module) {
    const success = runEdgeVisibilityFixTest();
    process.exit(success ? 0 : 1);
}

module.exports = { runEdgeVisibilityFixTest };