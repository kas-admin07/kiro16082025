/**
 * Финальный тест исправления мигания
 * Проверяет критические исправления
 */

const fs = require('fs');

class FinalFlickeringFixTest {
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
        this.log('🔧 ФИНАЛЬНЫЙ ТЕСТ ИСПРАВЛЕНИЯ МИГАНИЯ', 'info');
        this.log('=' * 50, 'info');

        // 1. Проверяем исправление MemoizedImprovedNode
        await this.checkMemoizedImprovedNode();
        
        // 2. Проверяем отсутствие вложенных useMemo
        await this.checkNestedUseMemo();
        
        // 3. Проверяем правильность React.memo
        await this.checkReactMemo();
        
        // 4. Проверяем успешную сборку
        await this.checkBuildSuccess();

        this.generateReport();
    }

    async checkMemoizedImprovedNode() {
        this.log('\n🎯 1. Проверка MemoizedImprovedNode', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (!fs.existsSync(editorPath)) {
            this.addResult('failed', 'IntegratedEditor не найден');
            return;
        }

        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем правильное определение MemoizedImprovedNode
        const correctPattern = /const MemoizedImprovedNode = React\.memo\(\(props: any\) => \{[^}]*return <ImprovedNode \{\.\.\.props\} \/>;[^}]*\}\);/s;
        
        if (correctPattern.test(content)) {
            this.log('  ✅ MemoizedImprovedNode определен правильно', 'success');
            this.addResult('passed', 'MemoizedImprovedNode определен правильно');
        } else {
            this.log('  ❌ MemoizedImprovedNode определен неправильно', 'error');
            this.addResult('failed', 'MemoizedImprovedNode определен неправильно');
        }

        // Проверяем что все типы узлов используют MemoizedImprovedNode
        const nodeTypes = [
            'entry-point', 'interactive-menu', 'send_message', 
            'trigger-command', 'random_number', 'message'
        ];

        let allUseMemoized = true;
        nodeTypes.forEach(nodeType => {
            const pattern = new RegExp(`'${nodeType}':\\s*MemoizedImprovedNode`);
            if (!pattern.test(content)) {
                this.log(`  ❌ ${nodeType} не использует MemoizedImprovedNode`, 'error');
                this.addResult('failed', `${nodeType} не использует MemoizedImprovedNode`);
                allUseMemoized = false;
            }
        });

        if (allUseMemoized) {
            this.log('  ✅ Все типы узлов используют MemoizedImprovedNode', 'success');
            this.addResult('passed', 'Все типы узлов используют MemoizedImprovedNode');
        }
    }

    async checkNestedUseMemo() {
        this.log('\n🔍 2. Проверка отсутствия вложенных useMemo', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Ищем проблемные паттерны вложенных useMemo
        const problematicPatterns = [
            {
                pattern: /useMemo\([^}]*React\.memo[^}]*useMemo/s,
                issue: 'useMemo внутри React.memo с вложенным useMemo'
            },
            {
                pattern: /const \w+ = useMemo\([^}]*React\.memo[^}]*\{[^}]*useMemo/s,
                issue: 'Вложенный useMemo в мемоизированном компоненте'
            }
        ];

        let hasNestedUseMemo = false;
        problematicPatterns.forEach(({ pattern, issue }) => {
            if (pattern.test(content)) {
                this.log(`  ❌ Найден: ${issue}`, 'error');
                this.addResult('failed', issue);
                hasNestedUseMemo = true;
            }
        });

        if (!hasNestedUseMemo) {
            this.log('  ✅ Вложенные useMemo не найдены', 'success');
            this.addResult('passed', 'Отсутствуют проблемные вложенные useMemo');
        }
    }

    async checkReactMemo() {
        this.log('\n⚛️ 3. Проверка правильности React.memo', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем что React.memo используется правильно
        const memoPatterns = [
            {
                pattern: /const MemoizedImprovedNode = React\.memo/,
                check: 'MemoizedImprovedNode использует React.memo'
            },
            {
                pattern: /const MemoizedBidirectionalEdge = React\.memo/,
                check: 'MemoizedBidirectionalEdge использует React.memo'
            }
        ];

        memoPatterns.forEach(({ pattern, check }) => {
            if (pattern.test(content)) {
                this.log(`  ✅ ${check}`, 'success');
                this.addResult('passed', check);
            } else {
                this.log(`  ❌ ${check} - НЕ НАЙДЕН`, 'error');
                this.addResult('failed', `${check} - не найден`);
            }
        });

        // Проверяем ImprovedNode на React.memo
        const improvedNodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (fs.existsSync(improvedNodePath)) {
            const improvedContent = fs.readFileSync(improvedNodePath, 'utf8');
            
            if (improvedContent.includes('React.memo')) {
                this.log('  ✅ ImprovedNode использует React.memo', 'success');
                this.addResult('passed', 'ImprovedNode использует React.memo');
            } else {
                this.log('  ⚠️ ImprovedNode не использует React.memo', 'warning');
                this.addResult('failed', 'ImprovedNode не использует React.memo');
            }
        }
    }

    async checkBuildSuccess() {
        this.log('\n🏗️ 4. Проверка успешной сборки', 'info');
        
        const distPath = 'public/dist';
        if (fs.existsSync(distPath)) {
            const files = fs.readdirSync(distPath, { recursive: true });
            const hasIndexHtml = files.some(f => f.includes('index.html'));
            const hasJsFiles = files.some(f => f.endsWith('.js'));
            const hasCssFiles = files.some(f => f.endsWith('.css'));

            if (hasIndexHtml && hasJsFiles && hasCssFiles) {
                this.log('  ✅ Сборка успешна', 'success');
                this.addResult('passed', 'Сборка успешна');
            } else {
                this.log('  ❌ Сборка неполная', 'error');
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
        this.log('\n📋 ИТОГОВЫЙ ОТЧЕТ', 'info');
        this.log('=' * 50, 'info');
        
        const total = this.results.passed + this.results.failed;
        const successRate = total > 0 ? ((this.results.passed / total) * 100).toFixed(1) : 0;
        
        this.log(`✅ Исправлено: ${this.results.passed}`, 'success');
        this.log(`❌ Проблемы: ${this.results.failed}`, 'error');
        this.log(`📈 Процент исправления: ${successRate}%`, 'info');
        
        let fixStatus = 'ПОЛНОСТЬЮ ИСПРАВЛЕНО';
        let statusColor = 'success';
        
        if (this.results.failed > 0) {
            fixStatus = 'ЧАСТИЧНО ИСПРАВЛЕНО';
            statusColor = 'warning';
        }
        
        this.log(`\n🎯 СТАТУС: ${fixStatus}`, statusColor);
        
        if (fixStatus === 'ПОЛНОСТЬЮ ИСПРАВЛЕНО') {
            this.log('\n🎉 ОТЛИЧНО!', 'success');
            this.log('✅ Все критические исправления применены', 'success');
            this.log('✅ Мигание должно быть устранено', 'success');
            this.log('🚀 Можно тестировать в браузере!', 'success');
        } else {
            this.log('\n⚠️ Есть проблемы для исправления', 'warning');
            this.results.details.forEach(detail => {
                if (detail.type === 'failed') {
                    this.log(`  ❌ ${detail.message}`, 'error');
                }
            });
        }

        // Инструкции для тестирования
        this.log('\n🧪 ИНСТРУКЦИИ ДЛЯ ТЕСТИРОВАНИЯ:', 'info');
        this.log('1. Запустите сервер: start.bat', 'info');
        this.log('2. Откройте: http://localhost:3002/editor/test_visual_editor', 'info');
        this.log('3. Проверьте что узлы НЕ мигают', 'info');
        this.log('4. Откройте DevTools → Performance для проверки ререндеров', 'info');

        return fixStatus === 'ПОЛНОСТЬЮ ИСПРАВЛЕНО';
    }
}

// Запуск теста
async function runFinalTest() {
    const test = new FinalFlickeringFixTest();
    const success = await test.test();
    process.exit(success ? 0 : 1);
}

if (require.main === module) {
    runFinalTest().catch(error => {
        console.error('Ошибка теста:', error);
        process.exit(1);
    });
}

module.exports = { FinalFlickeringFixTest };