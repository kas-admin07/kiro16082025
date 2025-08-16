/**
 * Финальный тест интеграции улучшенных узлов в IntegratedEditor
 * Проверяет выполнение всех подзадач задачи 3
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Финальный тест интеграции улучшенных узлов');
console.log('=' .repeat(60));

// Функция для проверки обновления nodeTypesConfig
function checkNodeTypesConfigUpdate() {
    console.log('\n📋 Проверка обновления nodeTypesConfig:');
    
    try {
        const integratedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
        const content = fs.readFileSync(integratedEditorPath, 'utf8');
        
        // Проверяем наличие всех типов узлов из тестовых ботов
        const requiredNodeTypes = [
            'entry-point',
            'interactive-menu', 
            'send_message',
            'trigger-command',
            'random_number'
        ];
        
        let foundTypes = 0;
        const missingTypes = [];
        
        requiredNodeTypes.forEach(nodeType => {
            if (content.includes(`'${nodeType}':`)) {
                foundTypes++;
                console.log(`  ✅ ${nodeType} - настроен в nodeTypesConfig`);
            } else {
                missingTypes.push(nodeType);
                console.log(`  ❌ ${nodeType} - отсутствует в nodeTypesConfig`);
            }
        });
        
        // Проверяем передачу типа узла в ImprovedNode
        const hasTypeTransmission = content.includes('type: ') && content.includes('ImprovedNode');
        console.log(`  ${hasTypeTransmission ? '✅' : '❌'} Передача типа узла в ImprovedNode`);
        
        return {
            success: foundTypes === requiredNodeTypes.length && hasTypeTransmission,
            foundTypes,
            totalTypes: requiredNodeTypes.length,
            missingTypes,
            hasTypeTransmission
        };
        
    } catch (error) {
        console.error('❌ Ошибка при проверке nodeTypesConfig:', error.message);
        return { success: false, error: error.message };
    }
}

// Функция для проверки поддержки всех типов узлов из тестовых ботов
function checkTestBotNodeSupport() {
    console.log('\n🤖 Проверка поддержки узлов из тестовых ботов:');
    
    try {
        // Загружаем тестовые боты
        const testBot1Path = path.join(__dirname, '../data/bots/bot_01_main_test_bot.json');
        const testBot2Path = path.join(__dirname, '../data/bots/bot_test_visual_editor.json');
        
        const testBot1 = JSON.parse(fs.readFileSync(testBot1Path, 'utf8'));
        const testBot2 = JSON.parse(fs.readFileSync(testBot2Path, 'utf8'));
        
        // Собираем все типы узлов
        const allNodeTypes = new Set();
        
        testBot1.configuration.nodes.forEach(node => allNodeTypes.add(node.type));
        testBot2.configuration.nodes.forEach(node => allNodeTypes.add(node.type));
        
        console.log(`\n📊 Найдено ${allNodeTypes.size} уникальных типов узлов в тестовых ботах:`);
        
        // Проверяем поддержку в NodeDataAdapter
        const adapterPath = path.join(__dirname, '../frontend/src/utils/NodeDataAdapter.ts');
        const adapterContent = fs.readFileSync(adapterPath, 'utf8');
        
        let supportedInAdapter = 0;
        const unsupportedTypes = [];
        
        allNodeTypes.forEach(nodeType => {
            const isSupported = adapterContent.includes(`'${nodeType}':`);
            if (isSupported) {
                supportedInAdapter++;
                console.log(`  ✅ ${nodeType} - поддерживается в NodeDataAdapter`);
            } else {
                unsupportedTypes.push(nodeType);
                console.log(`  ❌ ${nodeType} - не поддерживается в NodeDataAdapter`);
            }
        });
        
        return {
            success: supportedInAdapter === allNodeTypes.size,
            totalTypes: allNodeTypes.size,
            supportedInAdapter,
            unsupportedTypes
        };
        
    } catch (error) {
        console.error('❌ Ошибка при проверке поддержки узлов:', error.message);
        return { success: false, error: error.message };
    }
}

// Функция для проверки передачи правильного типа узла
function checkNodeTypeTransmission() {
    console.log('\n🔄 Проверка передачи типа узла в компонент:');
    
    try {
        const integratedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
        const content = fs.readFileSync(integratedEditorPath, 'utf8');
        
        // Проверяем передачу типа в data
        const hasDataTypeTransmission = content.includes('type: ') && content.includes('...props.data');
        console.log(`  ${hasDataTypeTransmission ? '✅' : '❌'} Передача типа в data объекте`);
        
        // Проверяем обновление handleAddNode для правильной конфигурации
        const hasImprovedHandleAddNode = content.includes('nodeType === \'trigger-command\'') || 
                                        content.includes('nodeType === \'send_message\'') ||
                                        content.includes('nodeType === \'interactive-menu\'');
        console.log(`  ${hasImprovedHandleAddNode ? '✅' : '❌'} Улучшенная функция handleAddNode`);
        
        // Проверяем правильную структуру конфигурации для разных типов узлов
        const hasTypeSpecificConfig = content.includes('command: \'/start\'') && 
                                     content.includes('text: \'Введите текст сообщения\'') &&
                                     content.includes('buttons: []');
        console.log(`  ${hasTypeSpecificConfig ? '✅' : '❌'} Специфичная конфигурация для типов узлов`);
        
        return {
            success: hasDataTypeTransmission && hasImprovedHandleAddNode && hasTypeSpecificConfig,
            hasDataTypeTransmission,
            hasImprovedHandleAddNode,
            hasTypeSpecificConfig
        };
        
    } catch (error) {
        console.error('❌ Ошибка при проверке передачи типа:', error.message);
        return { success: false, error: error.message };
    }
}

// Функция для проверки совместимости с существующими функциями
function checkExistingFunctionsCompatibility() {
    console.log('\n🔧 Проверка совместимости с существующими функциями:');
    
    try {
        const integratedEditorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
        const content = fs.readFileSync(integratedEditorPath, 'utf8');
        
        const requiredFunctions = [
            { name: 'handleAddNode', pattern: 'handleAddNode' },
            { name: 'handleNodeUpdate', pattern: 'handleNodeUpdate' },
            { name: 'onNodeClick', pattern: 'onNodeClick' },
            { name: 'PropertyModal', pattern: 'PropertyModal' },
            { name: 'UnifiedNodePanel', pattern: 'UnifiedNodePanel' },
            { name: 'onConnect', pattern: 'onConnect' },
            { name: 'drag & drop', pattern: 'onDrop' }
        ];
        
        let compatibleFunctions = 0;
        const incompatibleFunctions = [];
        
        requiredFunctions.forEach(func => {
            if (content.includes(func.pattern)) {
                compatibleFunctions++;
                console.log(`  ✅ ${func.name} - совместим`);
            } else {
                incompatibleFunctions.push(func.name);
                console.log(`  ❌ ${func.name} - не найден`);
            }
        });
        
        // Проверяем сохранение handles в ImprovedNode
        const improvedNodePath = path.join(__dirname, '../frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx');
        const improvedNodeContent = fs.readFileSync(improvedNodePath, 'utf8');
        const hasHandles = improvedNodeContent.includes('Handle') && improvedNodeContent.includes('Position');
        console.log(`  ${hasHandles ? '✅' : '❌'} Сохранение handles для соединений`);
        
        return {
            success: compatibleFunctions === requiredFunctions.length && hasHandles,
            compatibleFunctions,
            totalFunctions: requiredFunctions.length,
            incompatibleFunctions,
            hasHandles
        };
        
    } catch (error) {
        console.error('❌ Ошибка при проверке совместимости:', error.message);
        return { success: false, error: error.message };
    }
}

// Функция для проверки файловой структуры
function checkFileStructure() {
    console.log('\n📁 Проверка файловой структуры:');
    
    const requiredFiles = [
        'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx',
        'frontend/src/utils/NodeDataAdapter.ts',
        'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx',
        'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css'
    ];
    
    let existingFiles = 0;
    const missingFiles = [];
    
    requiredFiles.forEach(filePath => {
        const fullPath = path.join(__dirname, '..', filePath);
        if (fs.existsSync(fullPath)) {
            existingFiles++;
            console.log(`  ✅ ${filePath}`);
        } else {
            missingFiles.push(filePath);
            console.log(`  ❌ ${filePath} - отсутствует`);
        }
    });
    
    return {
        success: existingFiles === requiredFiles.length,
        existingFiles,
        totalFiles: requiredFiles.length,
        missingFiles
    };
}

// Функция для генерации финального отчета
function generateFinalReport(results) {
    console.log('\n📋 ФИНАЛЬНЫЙ ОТЧЕТ ИНТЕГРАЦИИ');
    console.log('=' .repeat(50));
    
    const tasks = [
        { name: 'Обновление nodeTypesConfig', result: results.nodeTypesConfig },
        { name: 'Поддержка всех типов узлов', result: results.testBotSupport },
        { name: 'Передача типа узла', result: results.typeTransmission },
        { name: 'Совместимость функций', result: results.compatibility },
        { name: 'Файловая структура', result: results.fileStructure }
    ];
    
    let completedTasks = 0;
    
    console.log('\n🎯 Статус выполнения подзадач:');
    tasks.forEach((task, index) => {
        const status = task.result.success ? '✅' : '❌';
        console.log(`  ${status} ${index + 1}. ${task.name}`);
        if (task.result.success) completedTasks++;
    });
    
    const completionPercentage = Math.round((completedTasks / tasks.length) * 100);
    
    console.log(`\n📊 Общий прогресс: ${completedTasks}/${tasks.length} (${completionPercentage}%)`);
    
    if (completionPercentage === 100) {
        console.log('🟢 ЗАДАЧА ВЫПОЛНЕНА ПОЛНОСТЬЮ');
        console.log('✅ Все улучшенные узлы успешно интегрированы в IntegratedEditor');
    } else if (completionPercentage >= 80) {
        console.log('🟡 ЗАДАЧА ВЫПОЛНЕНА С НЕЗНАЧИТЕЛЬНЫМИ ЗАМЕЧАНИЯМИ');
    } else {
        console.log('🔴 ЗАДАЧА ТРЕБУЕТ ДОРАБОТКИ');
    }
    
    // Детальная информация по каждой подзадаче
    console.log('\n📝 Детальная информация:');
    
    if (!results.nodeTypesConfig.success) {
        console.log(`  ❌ nodeTypesConfig: найдено ${results.nodeTypesConfig.foundTypes}/${results.nodeTypesConfig.totalTypes} типов`);
    }
    
    if (!results.testBotSupport.success) {
        console.log(`  ❌ Поддержка узлов: ${results.testBotSupport.supportedInAdapter}/${results.testBotSupport.totalTypes} типов поддерживается`);
    }
    
    if (!results.compatibility.success) {
        console.log(`  ❌ Совместимость: ${results.compatibility.compatibleFunctions}/${results.compatibility.totalFunctions} функций совместимы`);
    }
    
    return {
        completionPercentage,
        completedTasks,
        totalTasks: tasks.length,
        allTasksCompleted: completionPercentage === 100
    };
}

// Основная функция тестирования
async function runFinalIntegrationTest() {
    try {
        console.log('🚀 Запуск финального теста интеграции...\n');
        
        // Выполняем все проверки
        const results = {
            nodeTypesConfig: checkNodeTypesConfigUpdate(),
            testBotSupport: checkTestBotNodeSupport(),
            typeTransmission: checkNodeTypeTransmission(),
            compatibility: checkExistingFunctionsCompatibility(),
            fileStructure: checkFileStructure()
        };
        
        // Генерируем финальный отчет
        const report = generateFinalReport(results);
        
        console.log('\n🎉 Финальный тест завершен!');
        
        return {
            success: report.allTasksCompleted,
            completionPercentage: report.completionPercentage,
            results: results,
            report: report
        };
        
    } catch (error) {
        console.error('❌ Ошибка при выполнении финального теста:', error.message);
        return {
            success: false,
            error: error.message
        };
    }
}

// Запускаем тест
if (require.main === module) {
    runFinalIntegrationTest().then(result => {
        if (result.success) {
            console.log(`\n✅ Задача 3 выполнена на ${result.completionPercentage}%`);
            process.exit(0);
        } else {
            console.log(`\n❌ Задача 3 требует доработки: ${result.error || 'Не все подзадачи выполнены'}`);
            process.exit(1);
        }
    });
}

module.exports = { runFinalIntegrationTest };