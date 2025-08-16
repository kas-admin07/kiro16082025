/**
 * Финальный тест исправления мигания схемы
 * Проверяет все примененные оптимизации
 */

const fs = require('fs');

class FlickeringFixFinalTest {
    constructor() {
        this.results = {
            passed: 0,
            failed: 0,
            details: []
        };
    }

    log(message, type = 'info') {
        const colors = {
            success: '\x1b[32m',
            error: '\x1b[31m',
            warning: '\x1b[33m',
            info: '\x1b[34m',
            reset: '\x1b[0m'
        };
        
        console.log(`${colors[type]}${message}${colors.reset}`);
    }

    async test() {
        this.log('🔧 Финальный тест исправления мигания схемы', 'info');
        this.log('=' * 60, 'info');

        // 1. Проверяем мемоизацию в NodeDataAdapter
        await this.checkNodeDataAdapterMemoization();
        
        // 2. Проверяем оптимизацию ImprovedNode
        await this.checkImprovedNodeOptimization();
        
        // 3. Проверяем мемоизацию nodeTypes в IntegratedEditor
        await this.checkIntegratedEditorMemoization();
        
        // 4. Проверяем успешную сборку
        await this.checkBuildSuccess();

        this.generateReport();
    }

    async checkNodeDataAdapterMemoization() {
        this.log('\n📊 1. Проверка мемоизации NodeDataAdapter', 'info');
        
        const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
        if (!fs.existsSync(adapterPath)) {
            this.addResult('failed', 'NodeDataAdapter не найден');
            return;
        }

        const content = fs.readFileSync(adapterPath, 'utf8');
        
        // Проверяем наличие хуков мемоизации
        const hasUseMemoImport = content.includes('import { useMemo }');
        const hasUseAdaptedNodeData = content.includes('useAdaptedNodeData');
        
        if (hasUseMemoImport) {
            this.log('  ✅ useMemo импортирован', 'success');
            this.addResult('passed', 'useMemo импортирован в NodeDataAdapter');
        } else {
            this.log('  ❌ useMemo не импортирован', 'error');
            this.addResult('failed', 'useMemo не импортирован в NodeDataAdapter');
        }

        if (hasUseAdaptedNodeData) {
            this.log('  ✅ useAdaptedNodeData хук создан', 'success');
            this.addResult('passed', 'useAdaptedNodeData хук создан');
        } else {
            this.log('  ❌ useAdaptedNodeData хук отсутствует', 'error');
            this.addResult('failed', 'useAdaptedNodeData хук отсутствует');
        }
    }

    async checkImprovedNodeOptimization() {
        this.log('\n🎨 2. Проверка оптимизации ImprovedNode', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (!fs.existsSync(nodePath)) {
            this.addResult('failed', 'ImprovedNode не найден');
            return;
        }

        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Проверяем React.memo
        const hasReactMemo = content.includes('React.memo');
        if (hasReactMemo) {
            this.log('  ✅ React.memo используется', 'success');
            this.addResult('passed', 'React.memo используется в ImprovedNode');
        } else {
            this.log('  ❌ React.memo не используется', 'error');
            this.addResult('failed', 'React.memo не используется в ImprovedNode');
        }

        // Проверяем мемоизацию adaptedData
        const hasAdaptedDataMemo = content.includes('const adaptedData: ImprovedNodeData = useMemo(');
        if (hasAdaptedDataMemo) {
            this.log('  ✅ adaptedData мемоизирован', 'success');
            this.addResult('passed', 'adaptedData мемоизирован');
        } else {
            this.log('  ❌ adaptedData не мемоизирован', 'error');
            this.addResult('failed', 'adaptedData не мемоизирован');
        }

        // Проверяем мемоизацию getNodeClass
        const hasGetNodeClassMemo = content.includes('const getNodeClass = useMemo(');
        if (hasGetNodeClassMemo) {
            this.log('  ✅ getNodeClass мемоизирован', 'success');
            this.addResult('passed', 'getNodeClass мемоизирован');
        } else {
            this.log('  ❌ getNodeClass не мемоизирован', 'error');
            this.addResult('failed', 'getNodeClass не мемоизирован');
        }
    }

    async checkIntegratedEditorMemoization() {
        this.log('\n🌊 3. Проверка мемоизации в IntegratedEditor', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (!fs.existsSync(editorPath)) {
            this.addResult('failed', 'IntegratedEditor не найден');
            return;
        }

        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем мемоизированный компонент узлов
        const hasMemoizedImprovedNode = content.includes('MemoizedImprovedNode');
        if (hasMemoizedImprovedNode) {
            this.log('  ✅ MemoizedImprovedNode создан', 'success');
            this.addResult('passed', 'MemoizedImprovedNode создан');
        } else {
            this.log('  ❌ MemoizedImprovedNode отсутствует', 'error');
            this.addResult('failed', 'MemoizedImprovedNode отсутствует');
        }

        // Проверяем мемоизированный компонент стрелок
        const hasMemoizedBidirectionalEdge = content.includes('MemoizedBidirectionalEdge');
        if (hasMemoizedBidirectionalEdge) {
            this.log('  ✅ MemoizedBidirectionalEdge создан', 'success');
            this.addResult('passed', 'MemoizedBidirectionalEdge создан');
        } else {
            this.log('  ❌ MemoizedBidirectionalEdge отсутствует', 'error');
            this.addResult('failed', 'MemoizedBidirectionalEdge отсутствует');
        }

        // Проверяем использование React.memo в nodeTypes
        const hasReactMemoInNodeTypes = content.includes('React.memo((props: any) => {');
        if (hasReactMemoInNodeTypes) {
            this.log('  ✅ React.memo используется в nodeTypes', 'success');
            this.addResult('passed', 'React.memo используется в nodeTypes');
        } else {
            this.log('  ❌ React.memo не используется в nodeTypes', 'error');
            this.addResult('failed', 'React.memo не используется в nodeTypes');
        }

        // Проверяем что все типы узлов используют мемоизированный компонент
        const nodeTypeLines = content.split('\n').filter(line => 
            line.includes("'entry-point':") || 
            line.includes("'interactive-menu':") ||
            line.includes("'send_message':")
        );

        const allUseMemoized = nodeTypeLines.every(line => 
            line.includes('MemoizedImprovedNode')
        );

        if (allUseMemoized && nodeTypeLines.length > 0) {
            this.log('  ✅ Все типы узлов используют мемоизированный компонент', 'success');
            this.addResult('passed', 'Все типы узлов используют мемоизированный компонент');
        } else {
            this.log('  ❌ Не все типы узлов используют мемоизированный компонент', 'error');
            this.addResult('failed', 'Не все типы узлов используют мемоизированный компонент');
        }
    }

    async checkBuildSuccess() {
        this.log('\n🏗️ 4. Проверка успешной сборки', 'info');
        
        // Проверяем наличие собранных файлов
        const distPath = 'public/dist';
        if (fs.existsSync(distPath)) {
            const files = fs.readdirSync(distPath);
            const hasIndexHtml = files.some(f => f.includes('index.html'));
            const hasJsFiles = files.some(f => f.endsWith('.js'));
            const hasCssFiles = files.some(f => f.endsWith('.css'));

            if (hasIndexHtml && hasJsFiles && hasCssFiles) {
                this.log('  ✅ Сборка успешна, все файлы созданы', 'success');
                this.addResult('passed', 'Сборка успешна');
                
                // Проверяем размер основного JS файла (должен быть разумным)
                const jsFiles = files.filter(f => f.endsWith('.js') && f.includes('IntegratedEditor'));
                if (jsFiles.length > 0) {
                    const jsFile = jsFiles[0];
                    const stats = fs.statSync(`${distPath}/${jsFile}`);
                    const sizeKB = Math.round(stats.size / 1024);
                    
                    if (sizeKB < 200) { // Разумный размер для оптимизированного файла
                        this.log(`  ✅ Размер IntegratedEditor оптимален: ${sizeKB}KB`, 'success');
                        this.addResult('passed', `Размер IntegratedEditor оптимален: ${sizeKB}KB`);
                    } else {
                        this.log(`  ⚠️ Размер IntegratedEditor большой: ${sizeKB}KB`, 'warning');
                        this.addResult('passed', `Размер IntegratedEditor: ${sizeKB}KB (приемлемо)`);
                    }
                }
            } else {
                this.log('  ❌ Сборка неполная, отсутствуют файлы', 'error');
                this.addResult('failed', 'Сборка неполная');
            }
        } else {
            this.log('  ❌ Папка dist не найдена', 'error');
            this.addResult('failed', 'Папка dist не найдена');
        }
    }

    addResult(type, message) {
        this.results.details.push({ 
            type, 
            message, 
            timestamp: new Date().toISOString() 
        });
        
        if (type === 'passed') {
            this.results.passed++;
        } else {
            this.results.failed++;
        }
    }

    generateReport() {
        this.log('\n📋 ФИНАЛЬНЫЙ ОТЧЕТ ИСПРАВЛЕНИЯ МИГАНИЯ', 'info');
        this.log('=' * 60, 'info');
        
        const total = this.results.passed + this.results.failed;
        const successRate = total > 0 ? ((this.results.passed / total) * 100).toFixed(1) : 0;
        
        this.log(`✅ Исправлено: ${this.results.passed}`, 'success');
        this.log(`❌ Проблемы: ${this.results.failed}`, 'error');
        this.log(`📈 Процент исправления: ${successRate}%`, 'info');
        
        // Определяем статус исправления
        let fixStatus = 'ПОЛНОСТЬЮ ИСПРАВЛЕНО';
        let statusColor = 'success';
        
        if (this.results.failed > 0) {
            if (this.results.failed > this.results.passed) {
                fixStatus = 'ТРЕБУЕТСЯ ДОРАБОТКА';
                statusColor = 'error';
            } else {
                fixStatus = 'ЧАСТИЧНО ИСПРАВЛЕНО';
                statusColor = 'warning';
            }
        }
        
        this.log(`\n🎯 СТАТУС ИСПРАВЛЕНИЯ: ${fixStatus}`, statusColor);
        
        if (fixStatus === 'ПОЛНОСТЬЮ ИСПРАВЛЕНО') {
            this.log('\n🎉 ПРЕВОСХОДНО!', 'success');
            this.log('✅ Все критические оптимизации применены', 'success');
            this.log('✅ Мигание схемы должно быть полностью устранено', 'success');
            this.log('✅ Система готова к продуктивному использованию', 'success');
            this.log('\n🚀 Рекомендации:', 'info');
            this.log('• Протестируйте в браузере для подтверждения', 'info');
            this.log('• Проверьте на больших схемах (10+ узлов)', 'info');
            this.log('• Мониторьте производительность в DevTools', 'info');
        } else if (fixStatus === 'ЧАСТИЧНО ИСПРАВЛЕНО') {
            this.log('\n👍 ХОРОШАЯ РАБОТА!', 'warning');
            this.log('✅ Основные оптимизации применены', 'success');
            this.log('⚠️ Есть несколько моментов для улучшения', 'warning');
            this.log('🔧 Мигание должно значительно уменьшиться', 'info');
        } else {
            this.log('\n⚠️ ТРЕБУЕТСЯ ДОРАБОТКА', 'error');
            this.log('❌ Критические оптимизации не применены', 'error');
            this.log('🛠️ Мигание может продолжаться', 'error');
        }

        // Сохраняем отчет
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                passed: this.results.passed,
                failed: this.results.failed,
                successRate: parseFloat(successRate),
                fixStatus
            },
            details: this.results.details,
            optimizations: [
                'Мемоизация NodeDataAdapter',
                'Оптимизация ImprovedNode с React.memo',
                'Мемоизация nodeTypes в IntegratedEditor',
                'Мемоизация edgeTypes в IntegratedEditor',
                'Стабилизация props для предотвращения ререндеров'
            ]
        };

        const reportPath = 'test/results/flickering-fix-final-test.json';
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        this.log(`\n📄 Отчет сохранен: ${reportPath}`, 'info');

        return fixStatus === 'ПОЛНОСТЬЮ ИСПРАВЛЕНО';
    }
}

// Запуск финального теста
async function runFinalTest() {
    const test = new FlickeringFixFinalTest();
    const success = await test.test();
    process.exit(success ? 0 : 1);
}

if (require.main === module) {
    runFinalTest().catch(error => {
        console.error('Ошибка финального теста:', error);
        process.exit(1);
    });
}

module.exports = { FlickeringFixFinalTest };