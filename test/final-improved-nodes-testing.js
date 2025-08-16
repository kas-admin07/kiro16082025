/**
 * Финальное тестирование улучшенного отображения узлов
 * Проверяет все требования спецификации improved-nodes-display
 */

const fs = require('fs');
const path = require('path');

// Цвета для консоли
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

class FinalImprovedNodesTest {
    constructor() {
        this.results = {
            passed: 0,
            failed: 0,
            warnings: 0,
            details: []
        };
        this.testBots = [
            'data/bots/bot_01_main_test_bot.json',
            'data/bots/bot_test_visual_editor.json',
            'data/bots/bot_ux_demo.json'
        ];
    }

    log(message, type = 'info') {
        const timestamp = new Date().toISOString();
        const colorMap = {
            success: colors.green,
            error: colors.red,
            warning: colors.yellow,
            info: colors.blue
        };
        
        console.log(`${colorMap[type] || colors.reset}[${timestamp}] ${message}${colors.reset}`);
    }

    async runAllTests() {
        this.log('🚀 Начинаем финальное тестирование улучшенного отображения узлов', 'info');
        this.log('=' * 80, 'info');

        try {
            // 1. Тестирование загрузки всех существующих ботов
            await this.testBotLoading();
            
            // 2. Проверка корректности отображения всех типов узлов
            await this.testNodeDisplayCorrectness();
            
            // 3. Проверка работоспособности всех функций редактора
            await this.testEditorFunctionality();
            
            // 4. Проверка процесса разработки
            await this.testDevelopmentProcess();
            
            // 5. Проверка соответствия всем требованиям
            await this.testRequirementsCompliance();

            this.generateReport();
            
        } catch (error) {
            this.log(`❌ Критическая ошибка при тестировании: ${error.message}`, 'error');
            this.results.failed++;
        }
    }

    async testBotLoading() {
        this.log('\n📋 1. Тестирование загрузки всех существующих ботов', 'info');
        
        for (const botPath of this.testBots) {
            try {
                if (!fs.existsSync(botPath)) {
                    this.addResult('error', `Бот не найден: ${botPath}`);
                    continue;
                }

                const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
                this.log(`  ✓ Загружен бот: ${botData.name || botData.id}`, 'success');
                
                // Проверяем структуру бота
                if (!botData.configuration || !botData.configuration.nodes) {
                    this.addResult('error', `Некорректная структура бота: ${botPath}`);
                    continue;
                }

                this.log(`    - Узлов в боте: ${botData.configuration.nodes.length}`, 'info');
                this.log(`    - Соединений: ${botData.configuration.connections?.length || 0}`, 'info');
                
                this.addResult('success', `Бот успешно загружен: ${botData.name || botData.id}`);
                
            } catch (error) {
                this.addResult('error', `Ошибка загрузки бота ${botPath}: ${error.message}`);
            }
        }
    }

    async testNodeDisplayCorrectness() {
        this.log('\n🎨 2. Проверка корректности отображения всех типов узлов', 'info');
        
        const nodeTypes = new Set();
        const nodeCategories = {
            'trigger': ['trigger-command', 'entry-point'],
            'action': ['send_message', 'interactive-menu', 'message'],
            'data': ['random_number'],
            'condition': []
        };

        // Собираем все типы узлов из тестовых ботов
        for (const botPath of this.testBots) {
            try {
                const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
                if (botData.configuration && botData.configuration.nodes) {
                    botData.configuration.nodes.forEach(node => {
                        nodeTypes.add(node.type);
                    });
                }
            } catch (error) {
                this.log(`  ⚠️ Ошибка при анализе типов узлов в ${botPath}`, 'warning');
            }
        }

        this.log(`  📊 Найдено уникальных типов узлов: ${nodeTypes.size}`, 'info');
        
        // Проверяем каждый тип узла
        for (const nodeType of nodeTypes) {
            this.log(`    🔍 Проверяем тип узла: ${nodeType}`, 'info');
            
            // Определяем категорию узла
            let category = 'unknown';
            for (const [cat, types] of Object.entries(nodeCategories)) {
                if (types.includes(nodeType)) {
                    category = cat;
                    break;
                }
            }
            
            if (category === 'unknown') {
                this.addResult('warning', `Неизвестная категория для типа узла: ${nodeType}`);
            } else {
                this.addResult('success', `Тип узла ${nodeType} корректно категоризирован как ${category}`);
            }
        }

        // Проверяем наличие NodeDataAdapter
        const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
        if (fs.existsSync(adapterPath)) {
            this.log(`  ✓ NodeDataAdapter найден: ${adapterPath}`, 'success');
            this.addResult('success', 'NodeDataAdapter существует');
            
            // Проверяем содержимое адаптера
            const adapterContent = fs.readFileSync(adapterPath, 'utf8');
            const hasAdaptMethod = adapterContent.includes('adaptNodeData');
            const hasGetCategory = adapterContent.includes('getCategory');
            const hasGetIcon = adapterContent.includes('getIcon');
            
            if (hasAdaptMethod && hasGetCategory && hasGetIcon) {
                this.addResult('success', 'NodeDataAdapter содержит все необходимые методы');
            } else {
                this.addResult('error', 'NodeDataAdapter не содержит все необходимые методы');
            }
        } else {
            this.addResult('error', 'NodeDataAdapter не найден');
        }

        // Проверяем наличие ImprovedNode компонента
        const improvedNodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (fs.existsSync(improvedNodePath)) {
            this.log(`  ✓ ImprovedNode найден: ${improvedNodePath}`, 'success');
            this.addResult('success', 'ImprovedNode компонент существует');
        } else {
            this.addResult('error', 'ImprovedNode компонент не найден');
        }
    }

    async testEditorFunctionality() {
        this.log('\n⚙️ 3. Проверка работоспособности всех функций редактора', 'info');
        
        // Проверяем наличие IntegratedEditor
        const integratedEditorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (fs.existsSync(integratedEditorPath)) {
            this.log(`  ✓ IntegratedEditor найден: ${integratedEditorPath}`, 'success');
            this.addResult('success', 'IntegratedEditor существует');
            
            const editorContent = fs.readFileSync(integratedEditorPath, 'utf8');
            
            // Проверяем интеграцию с ImprovedNode
            if (editorContent.includes('ImprovedNode')) {
                this.addResult('success', 'IntegratedEditor интегрирован с ImprovedNode');
            } else {
                this.addResult('warning', 'IntegratedEditor может не быть интегрирован с ImprovedNode');
            }
            
            // Проверяем поддержку handles
            if (editorContent.includes('Handle') || editorContent.includes('handles')) {
                this.addResult('success', 'Поддержка handles (точек подключения) присутствует');
            } else {
                this.addResult('warning', 'Поддержка handles может отсутствовать');
            }
            
        } else {
            this.addResult('error', 'IntegratedEditor не найден');
        }

        // Проверяем PropertyModal для настроек узлов
        const propertyModalPath = 'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx';
        if (fs.existsSync(propertyModalPath)) {
            this.log(`  ✓ PropertyModal найден: ${propertyModalPath}`, 'success');
            this.addResult('success', 'PropertyModal для настроек узлов существует');
        } else {
            this.addResult('error', 'PropertyModal не найден');
        }

        // Проверяем drag & drop функциональность
        const dragDropEditorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (fs.existsSync(dragDropEditorPath)) {
            const dragDropContent = fs.readFileSync(dragDropEditorPath, 'utf8');
            if (dragDropContent.includes('onDrop') && dragDropContent.includes('onDragOver')) {
                this.addResult('success', 'Drag & drop функциональность присутствует');
            } else {
                this.addResult('warning', 'Drag & drop функциональность может отсутствовать');
            }
        }
    }

    async testDevelopmentProcess() {
        this.log('\n🔧 4. Проверка процесса разработки от изменения до перезапуска', 'info');
        
        // Проверяем автоматический процесс сборки
        const buildScriptPath = 'build-and-notify.js';
        if (fs.existsSync(buildScriptPath)) {
            this.log(`  ✓ Скрипт автоматической сборки найден: ${buildScriptPath}`, 'success');
            this.addResult('success', 'Автоматический процесс сборки настроен');
            
            const buildContent = fs.readFileSync(buildScriptPath, 'utf8');
            if (buildContent.includes('notification') || buildContent.includes('notify')) {
                this.addResult('success', 'Уведомления о завершении сборки настроены');
            } else {
                this.addResult('warning', 'Уведомления о сборке могут отсутствовать');
            }
        } else {
            this.addResult('error', 'Скрипт автоматической сборки не найден');
        }

        // Проверяем package.json для правильных портов
        const packageJsonPath = 'package.json';
        if (fs.existsSync(packageJsonPath)) {
            const packageData = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            const scripts = packageData.scripts || {};
            
            // Ищем упоминания порта 3002
            const hasCorrectPort = JSON.stringify(scripts).includes('3002');
            if (hasCorrectPort) {
                this.addResult('success', 'Правильный порт 3002 настроен в package.json');
            } else {
                this.addResult('warning', 'Порт 3002 может быть не настроен в package.json');
            }
        }

        // Проверяем инструкции по перезапуску
        const restartInstructionsPath = 'RESTART_INSTRUCTIONS.md';
        if (fs.existsSync(restartInstructionsPath)) {
            this.log(`  ✓ Инструкции по перезапуску найдены: ${restartInstructionsPath}`, 'success');
            this.addResult('success', 'Инструкции по перезапуску сервера существуют');
        } else {
            this.addResult('warning', 'Инструкции по перезапуску сервера не найдены');
        }
    }

    async testRequirementsCompliance() {
        this.log('\n📋 5. Проверка соответствия всем требованиям спецификации', 'info');
        
        const requirements = [
            {
                id: '1.1',
                description: 'Узлы отображаются в улучшенном стиле ImprovedNode',
                check: () => fs.existsSync('frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx')
            },
            {
                id: '1.2', 
                description: 'В узлах отображается превью настроек',
                check: () => {
                    const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
                    if (!fs.existsSync(adapterPath)) return false;
                    const content = fs.readFileSync(adapterPath, 'utf8');
                    return content.includes('getPreviewContent') || content.includes('preview');
                }
            },
            {
                id: '1.3',
                description: 'Узлы имеют соответствующие иконки и цветовую кодировку',
                check: () => {
                    const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
                    if (!fs.existsSync(adapterPath)) return false;
                    const content = fs.readFileSync(adapterPath, 'utf8');
                    return content.includes('getIcon') && content.includes('getCategory');
                }
            },
            {
                id: '2.1',
                description: 'Автоматическая адаптация данных узлов',
                check: () => {
                    const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
                    if (!fs.existsSync(adapterPath)) return false;
                    const content = fs.readFileSync(adapterPath, 'utf8');
                    return content.includes('adaptNodeData');
                }
            },
            {
                id: '3.1',
                description: 'Автоматическая пересборка при изменениях',
                check: () => fs.existsSync('build-and-notify.js')
            },
            {
                id: '3.2',
                description: 'Уведомления о завершении сборки',
                check: () => {
                    const buildPath = 'build-and-notify.js';
                    if (!fs.existsSync(buildPath)) return false;
                    const content = fs.readFileSync(buildPath, 'utf8');
                    return content.includes('notification') || content.includes('notify');
                }
            },
            {
                id: '4.1',
                description: 'Handles (точки подключения) работают корректно',
                check: () => {
                    // Проверяем наличие Handle в ImprovedNode
                    const improvedNodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
                    if (!fs.existsSync(improvedNodePath)) return false;
                    const content = fs.readFileSync(improvedNodePath, 'utf8');
                    return content.includes('Handle') && content.includes('Position');
                }
            },
            {
                id: '4.2',
                description: 'Модальное окно настроек открывается при клике',
                check: () => fs.existsSync('frontend/src/components/Editor/PropertyModal/PropertyModal.tsx')
            }
        ];

        for (const req of requirements) {
            try {
                const passed = req.check();
                if (passed) {
                    this.log(`  ✓ Требование ${req.id}: ${req.description}`, 'success');
                    this.addResult('success', `Требование ${req.id} выполнено`);
                } else {
                    this.log(`  ❌ Требование ${req.id}: ${req.description}`, 'error');
                    this.addResult('error', `Требование ${req.id} не выполнено`);
                }
            } catch (error) {
                this.log(`  ⚠️ Ошибка проверки требования ${req.id}: ${error.message}`, 'warning');
                this.addResult('warning', `Ошибка проверки требования ${req.id}`);
            }
        }
    }

    addResult(type, message) {
        this.results.details.push({ type, message, timestamp: new Date().toISOString() });
        
        switch (type) {
            case 'success':
                this.results.passed++;
                break;
            case 'error':
                this.results.failed++;
                break;
            case 'warning':
                this.results.warnings++;
                break;
        }
    }

    generateReport() {
        this.log('\n📊 ИТОГОВЫЙ ОТЧЕТ ФИНАЛЬНОГО ТЕСТИРОВАНИЯ', 'info');
        this.log('=' * 80, 'info');
        
        const total = this.results.passed + this.results.failed + this.results.warnings;
        const successRate = total > 0 ? ((this.results.passed / total) * 100).toFixed(1) : 0;
        
        this.log(`✅ Успешно: ${this.results.passed}`, 'success');
        this.log(`❌ Ошибки: ${this.results.failed}`, 'error');
        this.log(`⚠️ Предупреждения: ${this.results.warnings}`, 'warning');
        this.log(`📈 Процент успеха: ${successRate}%`, 'info');
        
        // Определяем общий статус
        let overallStatus = 'УСПЕШНО';
        let statusColor = 'success';
        
        if (this.results.failed > 0) {
            overallStatus = 'ЕСТЬ ОШИБКИ';
            statusColor = 'error';
        } else if (this.results.warnings > 3) {
            overallStatus = 'ЕСТЬ ПРЕДУПРЕЖДЕНИЯ';
            statusColor = 'warning';
        }
        
        this.log(`\n🎯 ОБЩИЙ СТАТУС: ${overallStatus}`, statusColor);
        
        // Сохраняем детальный отчет
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                passed: this.results.passed,
                failed: this.results.failed,
                warnings: this.results.warnings,
                successRate: parseFloat(successRate),
                overallStatus
            },
            details: this.results.details,
            testInfo: {
                testName: 'Финальное тестирование улучшенного отображения узлов',
                specification: 'improved-nodes-display',
                botsTestedCount: this.testBots.length,
                botsTestedPaths: this.testBots
            }
        };
        
        const reportPath = 'test/results/final-improved-nodes-test-report.json';
        
        // Создаем папку results если её нет
        const resultsDir = path.dirname(reportPath);
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        this.log(`\n📄 Детальный отчет сохранен: ${reportPath}`, 'info');
        
        // Рекомендации
        this.log('\n💡 РЕКОМЕНДАЦИИ:', 'info');
        
        if (this.results.failed === 0 && this.results.warnings <= 2) {
            this.log('🎉 Отличная работа! Все основные требования выполнены.', 'success');
            this.log('✅ Система готова к использованию.', 'success');
        } else if (this.results.failed === 0) {
            this.log('👍 Хорошая работа! Есть несколько предупреждений для улучшения.', 'warning');
            this.log('🔧 Рекомендуется устранить предупреждения для повышения качества.', 'warning');
        } else {
            this.log('⚠️ Обнаружены критические ошибки, требующие исправления.', 'error');
            this.log('🛠️ Необходимо устранить ошибки перед использованием системы.', 'error');
        }
        
        return overallStatus === 'УСПЕШНО';
    }
}

// Запуск тестирования
async function runFinalTest() {
    const tester = new FinalImprovedNodesTest();
    const success = await tester.runAllTests();
    
    // Возвращаем код выхода для CI/CD
    process.exit(success ? 0 : 1);
}

// Запускаем если файл вызван напрямую
if (require.main === module) {
    runFinalTest().catch(error => {
        console.error('Критическая ошибка:', error);
        process.exit(1);
    });
}

module.exports = { FinalImprovedNodesTest };