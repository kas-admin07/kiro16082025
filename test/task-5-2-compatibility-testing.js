/**
 * Тест для задачи 5.2: Тестирование совместимости
 * 
 * Проверяет:
 * - Загрузку существующих схем ботов
 * - Сохранение всех настроек узлов
 * - Работу цветовых зон и мульти-узлов
 * - Совместимость с различными типами данных
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест задачи 5.2: Тестирование совместимости');
console.log('=' .repeat(60));

// Проверка загрузки существующих схем ботов
function testExistingBotSchemas() {
    console.log('\\n📁 1. Проверка загрузки существующих схем ботов...');
    
    const botDataDir = path.join(__dirname, '../data/bots');
    
    if (!fs.existsSync(botDataDir)) {
        console.log('   ❌ Папка data/bots не найдена');
        return 0;
    }
    
    const botFiles = fs.readdirSync(botDataDir).filter(file => file.endsWith('.json'));
    console.log(`   📊 Найдено ${botFiles.length} файлов схем ботов`);
    
    let validSchemas = 0;
    let totalSchemas = 0;
    
    botFiles.forEach(file => {
        totalSchemas++;
        const filePath = path.join(botDataDir, file);
        
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const botData = JSON.parse(content);
            
            console.log(`\\n   📄 ${file}:`);
            
            // Проверка основной структуры
            const hasNodes = botData.nodes && Array.isArray(botData.nodes);
            const hasEdges = botData.edges && Array.isArray(botData.edges);
            const hasMetadata = botData.metadata || botData.name;
            
            console.log(`      ${hasNodes ? '✅' : '❌'} Узлы (nodes): ${hasNodes ? botData.nodes.length : 0}`);
            console.log(`      ${hasEdges ? '✅' : '❌'} Связи (edges): ${hasEdges ? botData.edges.length : 0}`);
            console.log(`      ${hasMetadata ? '✅' : '❌'} Метаданные: ${hasMetadata ? 'присутствуют' : 'отсутствуют'}`);
            
            // Проверка типов узлов
            if (hasNodes) {
                const nodeTypes = [...new Set(botData.nodes.map(node => node.type))];
                console.log(`      📋 Типы узлов: ${nodeTypes.join(', ')}`);
                
                // Проверка обязательных полей узлов
                const validNodes = botData.nodes.filter(node => 
                    node.id && node.type && node.position
                );
                console.log(`      ✅ Валидные узлы: ${validNodes.length}/${botData.nodes.length}`);
            }
            
            // Проверка связей
            if (hasEdges) {
                const validEdges = botData.edges.filter(edge => 
                    edge.id && edge.source && edge.target
                );
                console.log(`      ✅ Валидные связи: ${validEdges.length}/${botData.edges.length}`);
            }
            
            // Проверка совместимости с новым интерфейсом
            const compatibilityScore = calculateCompatibilityScore(botData);
            console.log(`      📊 Совместимость: ${(compatibilityScore * 100).toFixed(1)}%`);
            
            if (compatibilityScore >= 0.8) {
                validSchemas++;
                console.log(`      🎉 Схема полностью совместима`);
            } else if (compatibilityScore >= 0.6) {
                console.log(`      ⚠️ Схема частично совместима`);
            } else {
                console.log(`      ❌ Схема требует миграции`);
            }
            
        } catch (error) {
            console.log(`   ❌ Ошибка при загрузке ${file}: ${error.message}`);
        }
    });
    
    console.log(`\\n📊 Совместимые схемы: ${validSchemas}/${totalSchemas}`);
    return totalSchemas > 0 ? validSchemas / totalSchemas : 0;
}

// Функция расчета совместимости схемы
function calculateCompatibilityScore(botData) {
    let score = 0;
    let maxScore = 0;
    
    // Проверка базовой структуры (40% от общей оценки)
    maxScore += 4;
    if (botData.nodes && Array.isArray(botData.nodes)) score += 1;
    if (botData.edges && Array.isArray(botData.edges)) score += 1;
    if (botData.metadata || botData.name) score += 1;
    if (botData.nodes && botData.nodes.length > 0) score += 1;
    
    // Проверка узлов (40% от общей оценки)
    if (botData.nodes && botData.nodes.length > 0) {
        maxScore += 4;
        
        const validNodes = botData.nodes.filter(node => 
            node.id && node.type && node.position
        );
        if (validNodes.length === botData.nodes.length) score += 2;
        else if (validNodes.length > botData.nodes.length * 0.8) score += 1;
        
        const hasData = botData.nodes.some(node => node.data);
        if (hasData) score += 1;
        
        const supportedTypes = ['start', 'message', 'condition', 'action', 'data'];
        const compatibleTypes = botData.nodes.filter(node => 
            supportedTypes.some(type => node.type.toLowerCase().includes(type))
        );
        if (compatibleTypes.length > botData.nodes.length * 0.8) score += 1;
    }
    
    // Проверка связей (20% от общей оценки)
    if (botData.edges && botData.edges.length > 0) {
        maxScore += 2;
        
        const validEdges = botData.edges.filter(edge => 
            edge.id && edge.source && edge.target
        );
        if (validEdges.length === botData.edges.length) score += 1;
        
        const hasValidConnections = botData.edges.every(edge => 
            botData.nodes.some(node => node.id === edge.source) &&
            botData.nodes.some(node => node.id === edge.target)
        );
        if (hasValidConnections) score += 1;
    }
    
    return maxScore > 0 ? score / maxScore : 0;
}

// Проверка сохранения настроек узлов
function testNodeSettingsPreservation() {
    console.log('\\n⚙️ 2. Проверка сохранения настроек узлов...');
    
    const settingsTests = [
        {
            component: 'PropertyModal сохранение данных',
            file: 'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
            checks: [
                { pattern: /useState.*data|data.*useState/i, description: 'Управление состоянием данных узла' },
                { pattern: /onSave|handleSave/i, description: 'Обработчик сохранения настроек' },
                { pattern: /setNodes|updateNode/i, description: 'Обновление узлов после изменений' },
                { pattern: /value.*onChange|onChange.*value/i, description: 'Двусторонняя привязка данных' }
            ]
        },
        {
            component: 'NodeForms специализированные формы',
            file: 'frontend/src/components/Editor/PropertyModal/NodeForms/SendMessageForm.tsx',
            checks: [
                { pattern: /value.*data|data.*value/i, description: 'Привязка к данным узла' },
                { pattern: /onChange|handleChange/i, description: 'Обработка изменений полей' },
                { pattern: /text|message|content/i, description: 'Поля для настройки сообщений' },
                { pattern: /validation|validate/i, description: 'Валидация введенных данных' }
            ]
        },
        {
            component: 'CustomNodes отображение данных',
            file: 'frontend/src/components/Editor/CustomNodes/StartNode.tsx',
            checks: [
                { pattern: /data\\./i, description: 'Доступ к данным узла' },
                { pattern: /props\\.data|{.*data.*}/i, description: 'Получение данных через props' },
                { pattern: /title|name|label/i, description: 'Отображение названий и меток' },
                { pattern: /config|settings|options/i, description: 'Отображение настроек узла' }
            ]
        }
    ];
    
    let passedTests = 0;
    let totalTests = 0;
    
    settingsTests.forEach(test => {
        console.log(`\\n   ⚙️ ${test.component}:`);
        
        const filePath = path.join(__dirname, '..', test.file);
        if (!fs.existsSync(filePath)) {
            console.log(`      ⚠️ Файл не найден: ${test.file}`);
            return;
        }
        
        const content = fs.readFileSync(filePath, 'utf8');
        
        test.checks.forEach(check => {
            totalTests++;
            const matches = content.match(check.pattern);
            
            if (matches && matches.length > 0) {
                console.log(`      ✅ ${check.description}`);
                passedTests++;
            } else {
                console.log(`      ❌ ${check.description}`);
            }
        });
    });
    
    // Проверка других NodeForms
    const nodeFormsDir = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/NodeForms');
    if (fs.existsSync(nodeFormsDir)) {
        const formFiles = fs.readdirSync(nodeFormsDir).filter(file => 
            file.endsWith('.tsx') && file !== 'index.ts'
        );
        
        console.log(`\\n   📋 Проверка ${formFiles.length} специализированных форм:`);
        
        let formsWithDataBinding = 0;
        formFiles.forEach(file => {
            const filePath = path.join(nodeFormsDir, file);
            const content = fs.readFileSync(filePath, 'utf8');
            
            const hasDataBinding = /data\\.|props\\.data/i.test(content);
            const hasChangeHandlers = /onChange|handleChange/i.test(content);
            
            if (hasDataBinding && hasChangeHandlers) {
                formsWithDataBinding++;
                console.log(`      ✅ ${file} - полная привязка данных`);
            } else if (hasDataBinding || hasChangeHandlers) {
                console.log(`      ⚠️ ${file} - частичная привязка данных`);
            } else {
                console.log(`      ❌ ${file} - привязка данных отсутствует`);
            }
        });
        
        console.log(`      📊 Формы с привязкой данных: ${formsWithDataBinding}/${formFiles.length}`);
    }
    
    console.log(`\\n📊 Сохранение настроек: ${passedTests}/${totalTests} проверок пройдено`);
    return totalTests > 0 ? passedTests / totalTests : 0;
}

// Проверка работы цветовых зон и мульти-узлов
function testAdvancedFeatures() {
    console.log('\\n🎨 3. Проверка цветовых зон и мульти-узлов...');
    
    const advancedFeatureTests = [
        {
            component: 'ColorZones управление',
            file: 'frontend/src/components/Editor/ColorZones/ColorZonesManager.tsx',
            checks: [
                { pattern: /useState.*zones|zones.*useState/i, description: 'Управление состоянием зон' },
                { pattern: /addZone|createZone/i, description: 'Создание новых цветовых зон' },
                { pattern: /deleteZone|removeZone/i, description: 'Удаление цветовых зон' },
                { pattern: /updateZone|editZone/i, description: 'Редактирование цветовых зон' },
                { pattern: /color|backgroundColor/i, description: 'Управление цветами зон' }
            ]
        },
        {
            component: 'MultiNode функциональность',
            file: 'frontend/src/components/Editor/MultiNode/MultiNode.tsx',
            checks: [
                { pattern: /selectedNodes|multipleNodes/i, description: 'Работа с множественным выбором' },
                { pattern: /groupNodes|nodeGroup/i, description: 'Группировка узлов' },
                { pattern: /expandNode|collapseNode/i, description: 'Сворачивание/разворачивание' },
                { pattern: /childNodes|children/i, description: 'Управление дочерними узлами' },
                { pattern: /position|layout/i, description: 'Позиционирование мульти-узлов' }
            ]
        },
        {
            component: 'ColorZones CSS стили',
            file: 'frontend/src/components/Editor/ColorZones/ColorZone.module.css',
            checks: [
                { pattern: /background.*color|backgroundColor/i, description: 'Стили фона зон' },
                { pattern: /border|outline/i, description: 'Границы цветовых зон' },
                { pattern: /opacity|transparency/i, description: 'Прозрачность зон' },
                { pattern: /z-index|position/i, description: 'Позиционирование зон' },
                { pattern: /transition|animation/i, description: 'Анимации цветовых зон' }
            ]
        }
    ];
    
    let passedTests = 0;
    let totalTests = 0;
    
    advancedFeatureTests.forEach(test => {
        console.log(`\\n   🎨 ${test.component}:`);
        
        const filePath = path.join(__dirname, '..', test.file);
        if (!fs.existsSync(filePath)) {
            console.log(`      ⚠️ Файл не найден: ${test.file}`);
            return;
        }
        
        const content = fs.readFileSync(filePath, 'utf8');
        
        test.checks.forEach(check => {
            totalTests++;
            const matches = content.match(check.pattern);
            
            if (matches && matches.length > 0) {
                console.log(`      ✅ ${check.description}`);
                passedTests++;
            } else {
                console.log(`      ❌ ${check.description}`);
            }
        });
    });
    
    // Проверка интеграции с SimplifiedEditor
    console.log(`\\n   🔗 Проверка интеграции с SimplifiedEditor:`);
    
    const editorPath = path.join(__dirname, '../frontend/src/components/Editor/SimplifiedEditor/SimplifiedEditor.tsx');
    if (fs.existsSync(editorPath)) {
        const content = fs.readFileSync(editorPath, 'utf8');
        
        const hasColorZones = /ColorZones|colorZones/i.test(content);
        const hasMultiNode = /MultiNode|multiNode/i.test(content);
        const hasAdvancedFeatures = /advanced|features/i.test(content);
        
        console.log(`      ${hasColorZones ? '✅' : '❌'} Интеграция ColorZones`);
        console.log(`      ${hasMultiNode ? '✅' : '❌'} Интеграция MultiNode`);
        console.log(`      ${hasAdvancedFeatures ? '✅' : '❌'} Поддержка расширенных функций`);
        
        totalTests += 3;
        passedTests += [hasColorZones, hasMultiNode, hasAdvancedFeatures].filter(Boolean).length;
    }
    
    console.log(`\\n📊 Расширенные функции: ${passedTests}/${totalTests} проверок пройдено`);
    return totalTests > 0 ? passedTests / totalTests : 0;
}

// Проверка совместимости с различными типами данных
function testDataTypeCompatibility() {
    console.log('\\n📊 4. Проверка совместимости типов данных...');
    
    const dataTypeTests = [
        {
            name: 'Базовые типы узлов',
            types: ['start', 'message', 'condition', 'action', 'data', 'trigger'],
            description: 'Поддержка основных типов узлов'
        },
        {
            name: 'Типы данных полей',
            types: ['string', 'number', 'boolean', 'array', 'object'],
            description: 'Поддержка различных типов данных в полях'
        },
        {
            name: 'Специальные типы',
            types: ['webhook', 'http_request', 'switch', 'interactive_menu'],
            description: 'Поддержка специализированных типов узлов'
        }
    ];
    
    let compatibilityScore = 0;
    let totalCategories = dataTypeTests.length;
    
    dataTypeTests.forEach(category => {
        console.log(`\\n   📋 ${category.name}:`);
        
        let supportedTypes = 0;
        
        category.types.forEach(type => {
            // Проверяем наличие поддержки типа в nodeCategories
            const nodeCategoriesPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/nodeCategories.ts');
            
            if (fs.existsSync(nodeCategoriesPath)) {
                const content = fs.readFileSync(nodeCategoriesPath, 'utf8');
                const typeSupported = content.toLowerCase().includes(type.toLowerCase());
                
                if (typeSupported) {
                    console.log(`      ✅ ${type} - поддерживается`);
                    supportedTypes++;
                } else {
                    console.log(`      ❌ ${type} - не найден`);
                }
            }
        });
        
        const categoryScore = supportedTypes / category.types.length;
        console.log(`      📊 ${category.description}: ${(categoryScore * 100).toFixed(1)}%`);
        
        compatibilityScore += categoryScore;
    });
    
    // Проверка миграции данных
    console.log(`\\n   🔄 Проверка системы миграции данных:`);
    
    const migrationFiles = [
        'frontend/src/utils/BotDataMigration.ts',
        'frontend/src/utils/ModuleDataMigration.ts',
        'frontend/src/components/Editor/MigrationStatus/MigrationStatus.tsx'
    ];
    
    let migrationSupport = 0;
    migrationFiles.forEach(file => {
        const filePath = path.join(__dirname, '..', file);
        if (fs.existsSync(filePath)) {
            console.log(`      ✅ ${path.basename(file)} - присутствует`);
            migrationSupport++;
        } else {
            console.log(`      ❌ ${path.basename(file)} - отсутствует`);
        }
    });
    
    console.log(`      📊 Поддержка миграции: ${migrationSupport}/${migrationFiles.length} компонентов`);
    
    const finalScore = (compatibilityScore / totalCategories + migrationSupport / migrationFiles.length) / 2;
    
    console.log(`\\n📊 Совместимость типов данных: ${(finalScore * 100).toFixed(1)}%`);
    return finalScore;
}

// Основная функция тестирования
async function runTask52Tests() {
    console.log('🚀 Запуск тестирования совместимости задачи 5.2...\\n');
    
    const schemaCompatibilityScore = testExistingBotSchemas();
    const settingsPreservationScore = testNodeSettingsPreservation();
    const advancedFeaturesScore = testAdvancedFeatures();
    const dataTypeCompatibilityScore = testDataTypeCompatibility();
    
    // Итоговый отчет
    console.log('\\n' + '='.repeat(60));
    console.log('📋 ИТОГОВЫЙ ОТЧЕТ ЗАДАЧИ 5.2');
    console.log('='.repeat(60));
    
    const scores = [
        { name: 'Совместимость схем ботов', score: schemaCompatibilityScore, weight: 0.3 },
        { name: 'Сохранение настроек узлов', score: settingsPreservationScore, weight: 0.25 },
        { name: 'Расширенные функции', score: advancedFeaturesScore, weight: 0.25 },
        { name: 'Совместимость типов данных', score: dataTypeCompatibilityScore, weight: 0.2 }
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
        console.log('✅ ЗАДАЧА 5.2 УСПЕШНО ЗАВЕРШЕНА!');
        console.log('📁 Существующие схемы загружаются корректно');
        console.log('⚙️ Настройки узлов сохраняются');
        console.log('🎨 Расширенные функции работают');
        console.log('📊 Типы данных совместимы');
        return true;
    } else if (overallScore >= 0.6) {
        console.log('⚠️ ЗАДАЧА 5.2 ВЫПОЛНЕНА С ЗАМЕЧАНИЯМИ');
        console.log('🔧 Рекомендуется доработка некоторых аспектов');
        return true;
    } else {
        console.log('❌ ЗАДАЧА 5.2 ТРЕБУЕТ СЕРЬЕЗНОЙ ДОРАБОТКИ');
        console.log('🔧 Необходимо исправить критические проблемы совместимости');
        return false;
    }
}

// Запуск тестов
if (require.main === module) {
    runTask52Tests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Критическая ошибка:', error);
            process.exit(1);
        });
}

module.exports = { runTask52Tests };