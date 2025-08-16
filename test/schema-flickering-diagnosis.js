/**
 * Диагностика проблемы мигания схемы
 * Проверяет возможные причины нестабильного рендеринга
 */

const fs = require('fs');

class SchemaFlickeringDiagnosis {
    constructor() {
        this.issues = [];
        this.recommendations = [];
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

    async diagnose() {
        this.log('🔍 Диагностика проблемы мигания схемы', 'info');
        this.log('=' * 50, 'info');

        // 1. Проверяем NodeDataAdapter на стабильность
        await this.checkNodeDataAdapter();
        
        // 2. Проверяем ImprovedNode на ререндеринг
        await this.checkImprovedNodeRerendering();
        
        // 3. Проверяем IntegratedEditor на состояние
        await this.checkIntegratedEditorState();
        
        // 4. Проверяем React Flow конфигурацию
        await this.checkReactFlowConfig();

        this.generateReport();
    }

    async checkNodeDataAdapter() {
        this.log('\n📊 1. Проверка NodeDataAdapter', 'info');
        
        const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
        if (!fs.existsSync(adapterPath)) {
            this.addIssue('critical', 'NodeDataAdapter не найден');
            return;
        }

        const content = fs.readFileSync(adapterPath, 'utf8');
        
        // Проверяем на нестабильные операции
        const issues = [];
        
        if (content.includes('Math.random()')) {
            issues.push('Использование Math.random() может вызывать нестабильность');
        }
        
        if (content.includes('Date.now()') && !content.includes('useMemo')) {
            issues.push('Date.now() без мемоизации может вызывать постоянные обновления');
        }
        
        if (content.includes('new ') && !content.includes('useMemo')) {
            issues.push('Создание новых объектов без мемоизации');
        }

        // Проверяем мемоизацию
        if (!content.includes('useMemo') && !content.includes('useCallback')) {
            issues.push('Отсутствует мемоизация в адаптере');
        }

        if (issues.length === 0) {
            this.log('  ✅ NodeDataAdapter выглядит стабильно', 'success');
        } else {
            issues.forEach(issue => {
                this.log(`  ⚠️ ${issue}`, 'warning');
                this.addIssue('warning', issue);
            });
        }
    }

    async checkImprovedNodeRerendering() {
        this.log('\n🎨 2. Проверка ImprovedNode на ререндеринг', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (!fs.existsSync(nodePath)) {
            this.addIssue('critical', 'ImprovedNode не найден');
            return;
        }

        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Проверяем React.memo
        if (!content.includes('React.memo')) {
            this.addIssue('warning', 'ImprovedNode не использует React.memo для предотвращения ререндеринга');
            this.addRecommendation('Обернуть ImprovedNode в React.memo');
        } else {
            this.log('  ✅ ImprovedNode использует React.memo', 'success');
        }

        // Проверяем useMemo для адаптации данных
        if (!content.includes('useMemo')) {
            this.addIssue('warning', 'Отсутствует мемоизация адаптированных данных');
            this.addRecommendation('Добавить useMemo для адаптированных данных');
        } else {
            this.log('  ✅ Используется мемоизация', 'success');
        }

        // Проверяем зависимости в useMemo
        const useMemoMatches = content.match(/useMemo\([^}]+\}, \[([^\]]*)\]/g);
        if (useMemoMatches) {
            useMemoMatches.forEach((match, index) => {
                if (match.includes('[]')) {
                    this.log(`  ⚠️ useMemo #${index + 1} имеет пустые зависимости`, 'warning');
                } else {
                    this.log(`  ✅ useMemo #${index + 1} имеет зависимости`, 'success');
                }
            });
        }
    }

    async checkIntegratedEditorState() {
        this.log('\n⚙️ 3. Проверка состояния IntegratedEditor', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (!fs.existsSync(editorPath)) {
            this.addIssue('critical', 'IntegratedEditor не найден');
            return;
        }

        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем частые обновления состояния
        const setStateCount = (content.match(/set[A-Z]\w+\(/g) || []).length;
        if (setStateCount > 10) {
            this.addIssue('warning', `Много вызовов setState (${setStateCount}), может вызывать частые обновления`);
        }

        // Проверяем useEffect без зависимостей
        const useEffectMatches = content.match(/useEffect\([^}]+\}, \[([^\]]*)\]/g);
        if (useEffectMatches) {
            const emptyDepsCount = useEffectMatches.filter(match => match.includes('[]')).length;
            if (emptyDepsCount > 3) {
                this.addIssue('warning', `Много useEffect с пустыми зависимостями (${emptyDepsCount})`);
            }
        }

        // Проверяем nodeTypes конфигурацию
        if (content.includes('nodeTypes') && !content.includes('useMemo')) {
            this.addIssue('warning', 'nodeTypes конфигурация не мемоизирована');
            this.addRecommendation('Мемоизировать nodeTypes конфигурацию');
        }

        this.log('  📊 Анализ состояния завершен', 'info');
    }

    async checkReactFlowConfig() {
        this.log('\n🌊 4. Проверка конфигурации React Flow', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем стабильность конфигурации
        const reactFlowProps = [
            'nodeTypes',
            'edgeTypes', 
            'defaultViewport',
            'fitView',
            'attributionPosition'
        ];

        reactFlowProps.forEach(prop => {
            if (content.includes(prop)) {
                if (content.includes(`${prop}={`) && !content.includes('useMemo')) {
                    this.addIssue('warning', `${prop} не мемоизирован`);
                } else {
                    this.log(`  ✅ ${prop} настроен`, 'success');
                }
            }
        });

        // Проверяем обработчики событий
        const eventHandlers = [
            'onNodesChange',
            'onEdgesChange', 
            'onConnect',
            'onNodeClick'
        ];

        eventHandlers.forEach(handler => {
            if (content.includes(handler) && content.includes('useCallback')) {
                this.log(`  ✅ ${handler} использует useCallback`, 'success');
            } else if (content.includes(handler)) {
                this.addIssue('warning', `${handler} не использует useCallback`);
            }
        });
    }

    addIssue(severity, message) {
        this.issues.push({ severity, message, timestamp: new Date().toISOString() });
    }

    addRecommendation(message) {
        this.recommendations.push({ message, timestamp: new Date().toISOString() });
    }

    generateReport() {
        this.log('\n📋 ОТЧЕТ ДИАГНОСТИКИ', 'info');
        this.log('=' * 50, 'info');

        const criticalIssues = this.issues.filter(i => i.severity === 'critical');
        const warningIssues = this.issues.filter(i => i.severity === 'warning');

        this.log(`🔴 Критические проблемы: ${criticalIssues.length}`, criticalIssues.length > 0 ? 'error' : 'success');
        this.log(`🟡 Предупреждения: ${warningIssues.length}`, warningIssues.length > 0 ? 'warning' : 'success');

        if (criticalIssues.length > 0) {
            this.log('\n🔴 КРИТИЧЕСКИЕ ПРОБЛЕМЫ:', 'error');
            criticalIssues.forEach((issue, index) => {
                this.log(`  ${index + 1}. ${issue.message}`, 'error');
            });
        }

        if (warningIssues.length > 0) {
            this.log('\n🟡 ПРЕДУПРЕЖДЕНИЯ:', 'warning');
            warningIssues.forEach((issue, index) => {
                this.log(`  ${index + 1}. ${issue.message}`, 'warning');
            });
        }

        if (this.recommendations.length > 0) {
            this.log('\n💡 РЕКОМЕНДАЦИИ ПО ИСПРАВЛЕНИЮ:', 'info');
            this.recommendations.forEach((rec, index) => {
                this.log(`  ${index + 1}. ${rec.message}`, 'info');
            });
        }

        // Определяем вероятную причину мигания
        this.log('\n🎯 ВЕРОЯТНЫЕ ПРИЧИНЫ МИГАНИЯ:', 'info');
        
        if (criticalIssues.length > 0) {
            this.log('  🔴 Критические ошибки в компонентах', 'error');
        } else if (warningIssues.some(i => i.message.includes('мемоизация'))) {
            this.log('  🟡 Отсутствие мемоизации вызывает постоянные ререндеры', 'warning');
        } else if (warningIssues.some(i => i.message.includes('useCallback'))) {
            this.log('  🟡 Нестабильные обработчики событий', 'warning');
        } else {
            this.log('  ✅ Основные проблемы не обнаружены, возможно проблема в данных', 'success');
        }

        // Сохраняем отчет
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                criticalIssues: criticalIssues.length,
                warningIssues: warningIssues.length,
                recommendations: this.recommendations.length
            },
            issues: this.issues,
            recommendations: this.recommendations
        };

        const reportPath = 'test/results/schema-flickering-diagnosis.json';
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        this.log(`\n📄 Отчет сохранен: ${reportPath}`, 'info');

        return criticalIssues.length === 0;
    }
}

// Запуск диагностики
async function runDiagnosis() {
    const diagnosis = new SchemaFlickeringDiagnosis();
    const success = await diagnosis.diagnose();
    process.exit(success ? 0 : 1);
}

if (require.main === module) {
    runDiagnosis().catch(error => {
        console.error('Ошибка диагностики:', error);
        process.exit(1);
    });
}

module.exports = { SchemaFlickeringDiagnosis };