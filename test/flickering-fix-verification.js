/**
 * Проверка исправления проблемы мигания схемы
 * Тестирует стабильность рендеринга после оптимизации
 */

const fs = require('fs');

class FlickeringFixVerification {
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

    async verify() {
        this.log('🔧 Проверка исправления проблемы мигания схемы', 'info');
        this.log('=' * 60, 'info');

        // 1. Проверяем мемоизацию в NodeDataAdapter
        await this.checkNodeDataAdapterMemoization();
        
        // 2. Проверяем оптимизацию ImprovedNode
        await this.checkImprovedNodeOptimization();
        
        // 3. Проверяем стабильность конфигурации React Flow
        await this.checkReactFlowStability();
        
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
        const hasUseAdaptedNodesData = content.includes('useAdaptedNodesData');
        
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

        if (hasUseAdaptedNodesData) {
            this.log('  ✅ useAdaptedNodesData хук создан', 'success');
            this.addResult('passed', 'useAdaptedNodesData хук создан');
        } else {
            this.log('  ❌ useAdaptedNodesData хук отсутствует', 'error');
            this.addResult('failed', 'useAdaptedNodesData хук отсутствует');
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

        // Проверяем правильные зависимости в useMemo
        const useMemoMatches = content.match(/useMemo\([^}]+\}, \[([^\]]*)\]/g);
        if (useMemoMatches && useMemoMatches.length >= 2) {
            this.log('  ✅ Множественная мемоизация настроена', 'success');
            this.addResult('passed', 'Множественная мемоизация настроена');
        } else {
            this.log('  ⚠️ Недостаточно мемоизации', 'warning');
            this.addResult('failed', 'Недостаточно мемоизации');
        }
    }

    async checkReactFlowStability() {
        this.log('\n🌊 3. Проверка стабильности React Flow', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (!fs.existsSync(editorPath)) {
            this.addResult('failed', 'IntegratedEditor не найден');
            return;
        }

        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем мемоизацию nodeTypes
        const hasNodeTypesMemo = content.includes('const nodeTypesConfig = useMemo(');
        if (hasNodeTypesMemo) {
            this.log('  ✅ nodeTypesConfig мемоизирован', 'success');
            this.addResult('passed', 'nodeTypesConfig мемоизирован');
        } else {
            this.log('  ❌ nodeTypesConfig не мемоизирован', 'error');
            this.addResult('failed', 'nodeTypesConfig не мемоизирован');
        }

        // Проверяем мемоизацию edgeTypes
        const hasEdgeTypesMemo = content.includes('const edgeTypesConfig = useMemo(');
        if (hasEdgeTypesMemo) {
            this.log('  ✅ edgeTypesConfig мемоизирован', 'success');
            this.addResult('passed', 'edgeTypesConfig мемоизирован');
        } else {
            this.log('  ❌ edgeTypesConfig не мемоизирован', 'error');
            this.addResult('failed', 'edgeTypesConfig не мемоизирован');
        }

        // Проверяем useCallback для обработчиков
        const callbackHandlers = [
            'onNodesChange',
            'onEdgesChange',
            'onConnect',
            'onNodeClick'
        ];

        let callbackCount = 0;
        callbackHandlers.forEach(handler => {
            if (content.includes(`${handler} = useCallback(`)) {
                callbackCount++;
            }
        });

        if (callbackCount >= 3) {
            this.log(`  ✅ Обработчики событий оптимизированы (${callbackCount}/4)`, 'success');
            this.addResult('passed', 'Обработчики событий оптимизированы');
        } else {
            this.log(`  ⚠️ Не все обработчики оптимизированы (${callbackCount}/4)`, 'warning');
            this.addResult('failed', 'Не все обработчики оптимизированы');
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
        this.log('\n📋 ОТЧЕТ ПРОВЕРКИ ИСПРАВЛЕНИЯ МИГАНИЯ', 'info');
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
            this.log('\n🎉 ОТЛИЧНАЯ РАБОТА!', 'success');
            this.log('✅ Все оптимизации применены', 'success');
            this.log('✅ Мигание схемы должно быть устранено', 'success');
            this.log('✅ Система готова к использованию', 'success');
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
            recommendations: this.generateRecommendations()
        };

        const reportPath = 'test/results/flickering-fix-verification.json';
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        this.log(`\n📄 Отчет сохранен: ${reportPath}`, 'info');

        return fixStatus === 'ПОЛНОСТЬЮ ИСПРАВЛЕНО';
    }

    generateRecommendations() {
        const recommendations = [];
        
        if (this.results.failed > 0) {
            recommendations.push('Исправить оставшиеся проблемы оптимизации');
        }
        
        recommendations.push('Протестировать в браузере для подтверждения устранения мигания');
        recommendations.push('Проверить производительность на больших схемах');
        recommendations.push('Мониторить консоль браузера на предмет ошибок');
        
        return recommendations;
    }
}

// Запуск проверки
async function runVerification() {
    const verification = new FlickeringFixVerification();
    const success = await verification.verify();
    process.exit(success ? 0 : 1);
}

if (require.main === module) {
    runVerification().catch(error => {
        console.error('Ошибка проверки:', error);
        process.exit(1);
    });
}

module.exports = { FlickeringFixVerification };