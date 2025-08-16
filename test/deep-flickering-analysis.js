/**
 * Глубокий анализ проблемы мигания узлов
 * Проверяет все возможные причины нестабильного рендеринга
 */

const fs = require('fs');

class DeepFlickeringAnalysis {
    constructor() {
        this.issues = [];
        this.criticalIssues = [];
        this.solutions = [];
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

    async analyze() {
        this.log('🔬 ГЛУБОКИЙ АНАЛИЗ ПРОБЛЕМЫ МИГАНИЯ', 'info');
        this.log('=' * 60, 'info');

        // 1. Анализ зависимостей в useMemo
        await this.analyzeMemoizationDependencies();
        
        // 2. Проверка нестабильных ссылок
        await this.checkUnstableReferences();
        
        // 3. Анализ React Flow конфигурации
        await this.analyzeReactFlowConfig();
        
        // 4. Проверка данных узлов
        await this.checkNodeDataStability();
        
        // 5. Анализ жизненного цикла компонентов
        await this.analyzeComponentLifecycle();

        this.generateSolutions();
    }

    async analyzeMemoizationDependencies() {
        this.log('\n🧬 1. Анализ зависимостей мемоизации', 'info');
        
        // Проверяем ImprovedNode
        const improvedNodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (fs.existsSync(improvedNodePath)) {
            const content = fs.readFileSync(improvedNodePath, 'utf8');
            
            // Ищем все useMemo с их зависимостями
            const useMemoMatches = content.match(/useMemo\([^}]+\}, \[([^\]]*)\]/gs);
            
            if (useMemoMatches) {
                useMemoMatches.forEach((match, index) => {
                    this.log(`  🔍 useMemo #${index + 1}:`, 'info');
                    
                    // Извлекаем зависимости
                    const depsMatch = match.match(/\[([^\]]*)\]/);
                    if (depsMatch) {
                        const deps = depsMatch[1].split(',').map(d => d.trim()).filter(d => d);
                        
                        if (deps.length === 0) {
                            this.addCriticalIssue('ImprovedNode: useMemo с пустыми зависимостями');
                        } else {
                            deps.forEach(dep => {
                                if (dep.includes('JSON.stringify')) {
                                    this.addIssue('warning', `ImprovedNode: JSON.stringify в зависимостях может быть нестабильным: ${dep}`);
                                }
                                if (dep.includes('data.config') && !dep.includes('JSON.stringify')) {
                                    this.addCriticalIssue(`ImprovedNode: Нестабильная зависимость объекта: ${dep}`);
                                }
                            });
                        }
                        
                        this.log(`    Зависимости: ${deps.join(', ')}`, deps.length > 0 ? 'success' : 'error');
                    }
                });
            }
        }
        
        // Проверяем IntegratedEditor
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (fs.existsSync(editorPath)) {
            const content = fs.readFileSync(editorPath, 'utf8');
            
            // Проверяем MemoizedImprovedNode
            if (content.includes('MemoizedImprovedNode')) {
                this.log('  ✅ MemoizedImprovedNode найден', 'success');
                
                // Проверяем его зависимости
                const memoizedNodeMatch = content.match(/const MemoizedImprovedNode = useMemo\([^}]+\}, \[([^\]]*)\]/s);
                if (memoizedNodeMatch) {
                    const deps = memoizedNodeMatch[1].split(',').map(d => d.trim()).filter(d => d);
                    if (deps.length === 0) {
                        this.log('  ✅ MemoizedImprovedNode имеет пустые зависимости (правильно)', 'success');
                    } else {
                        this.addCriticalIssue(`MemoizedImprovedNode имеет зависимости: ${deps.join(', ')}`);
                    }
                }
            } else {
                this.addCriticalIssue('MemoizedImprovedNode не найден в IntegratedEditor');
            }
        }
    }

    async checkUnstableReferences() {
        this.log('\n🔗 2. Проверка нестабильных ссылок', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (fs.existsSync(editorPath)) {
            const content = fs.readFileSync(editorPath, 'utf8');
            
            // Проверяем создание новых объектов в рендере
            const problematicPatterns = [
                { pattern: /data:\s*{[^}]*}/g, issue: 'Создание нового объекта data в рендере' },
                { pattern: /style:\s*{[^}]*}/g, issue: 'Создание нового объекта style в рендере' },
                { pattern: /\.\.\.[^,}]+,/g, issue: 'Spread оператор может создавать новые объекты' },
                { pattern: /props\.data\s*\|\|\s*{}/g, issue: 'Fallback объект создается каждый раз' }
            ];
            
            problematicPatterns.forEach(({ pattern, issue }) => {
                const matches = content.match(pattern);
                if (matches && matches.length > 0) {
                    this.addIssue('warning', `${issue}: найдено ${matches.length} случаев`);
                    matches.slice(0, 3).forEach(match => {
                        this.log(`    Пример: ${match.substring(0, 50)}...`, 'warning');
                    });
                }
            });
        }
    }

    async analyzeReactFlowConfig() {
        this.log('\n⚛️ 3. Анализ конфигурации React Flow', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (fs.existsSync(editorPath)) {
            const content = fs.readFileSync(editorPath, 'utf8');
            
            // Проверяем nodeTypes
            if (content.includes('nodeTypes={nodeTypesConfig}')) {
                this.log('  ✅ nodeTypes использует конфигурацию', 'success');
                
                // Проверяем все типы узлов
                const nodeTypePattern = /'([^']+)':\s*MemoizedImprovedNode/g;
                const nodeTypes = [];
                let match;
                while ((match = nodeTypePattern.exec(content)) !== null) {
                    nodeTypes.push(match[1]);
                }
                
                if (nodeTypes.length > 0) {
                    this.log(`  ✅ Мемоизированные типы узлов: ${nodeTypes.join(', ')}`, 'success');
                } else {
                    this.addCriticalIssue('Не найдены мемоизированные типы узлов');
                }
                
                // Проверяем на немемоизированные типы
                const nonMemoizedPattern = /'([^']+)':\s*\([^)]*\)\s*=>/g;
                const nonMemoizedTypes = [];
                while ((match = nonMemoizedPattern.exec(content)) !== null) {
                    if (!nodeTypes.includes(match[1])) {
                        nonMemoizedTypes.push(match[1]);
                    }
                }
                
                if (nonMemoizedTypes.length > 0) {
                    this.addCriticalIssue(`Немемоизированные типы узлов: ${nonMemoizedTypes.join(', ')}`);
                }
            }
        }
    }

    async checkNodeDataStability() {
        this.log('\n📊 4. Проверка стабильности данных узлов', 'info');
        
        // Проверяем тестовые боты на нестабильные данные
        const testBots = [
            'data/bots/bot_01_main_test_bot.json',
            'data/bots/bot_test_visual_editor.json'
        ];
        
        testBots.forEach(botPath => {
            if (fs.existsSync(botPath)) {
                const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
                const nodes = botData.configuration?.nodes || [];
                
                this.log(`  🤖 Анализ бота: ${botData.name || botPath}`, 'info');
                
                nodes.forEach(node => {
                    // Проверяем на нестабильные поля
                    if (node.config) {
                        const configKeys = Object.keys(node.config);
                        
                        // Проверяем на функции или нестабильные значения
                        configKeys.forEach(key => {
                            const value = node.config[key];
                            if (typeof value === 'function') {
                                this.addCriticalIssue(`Узел ${node.id}: функция в config.${key}`);
                            }
                            if (value && typeof value === 'object' && !Array.isArray(value)) {
                                // Проверяем глубокие объекты
                                const hasNestedObjects = Object.values(value).some(v => 
                                    v && typeof v === 'object' && !Array.isArray(v)
                                );
                                if (hasNestedObjects) {
                                    this.addIssue('warning', `Узел ${node.id}: глубокая вложенность в config.${key}`);
                                }
                            }
                        });
                    }
                    
                    // Проверяем обязательные поля
                    if (!node.type) {
                        this.addCriticalIssue(`Узел ${node.id}: отсутствует поле type`);
                    }
                    if (!node.position) {
                        this.addCriticalIssue(`Узел ${node.id}: отсутствует поле position`);
                    }
                });
                
                this.log(`    Узлов проанализировано: ${nodes.length}`, 'info');
            }
        });
    }

    async analyzeComponentLifecycle() {
        this.log('\n🔄 5. Анализ жизненного цикла компонентов', 'info');
        
        const improvedNodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (fs.existsSync(improvedNodePath)) {
            const content = fs.readFileSync(improvedNodePath, 'utf8');
            
            // Проверяем на useEffect без зависимостей
            const useEffectMatches = content.match(/useEffect\([^}]+\}, \[([^\]]*)\]/g);
            if (useEffectMatches) {
                useEffectMatches.forEach((match, index) => {
                    if (match.includes('[]')) {
                        this.addIssue('warning', `ImprovedNode: useEffect #${index + 1} с пустыми зависимостями`);
                    }
                });
            }
            
            // Проверяем на console.log или другие side effects
            if (content.includes('console.log') || content.includes('console.warn')) {
                this.addIssue('warning', 'ImprovedNode: console.log может влиять на производительность');
            }
            
            // Проверяем на прямые мутации
            const mutationPatterns = [
                /props\.[^=]*=/g,
                /data\.[^=]*=/g
            ];
            
            mutationPatterns.forEach(pattern => {
                const matches = content.match(pattern);
                if (matches) {
                    this.addCriticalIssue(`ImprovedNode: Прямая мутация props/data: ${matches.length} случаев`);
                }
            });
        }
    }

    addIssue(severity, message) {
        this.issues.push({ severity, message });
        if (severity === 'critical') {
            this.criticalIssues.push(message);
        }
    }

    addCriticalIssue(message) {
        this.addIssue('critical', message);
    }

    generateSolutions() {
        this.log('\n💡 РЕШЕНИЯ ДЛЯ УСТРАНЕНИЯ МИГАНИЯ', 'info');
        this.log('=' * 60, 'info');
        
        // Анализируем найденные проблемы и предлагаем решения
        if (this.criticalIssues.length > 0) {
            this.log('🔴 КРИТИЧЕСКИЕ ПРОБЛЕМЫ:', 'error');
            this.criticalIssues.forEach((issue, index) => {
                this.log(`  ${index + 1}. ${issue}`, 'error');
            });
            
            // Предлагаем решения для критических проблем
            this.log('\n🛠️ КРИТИЧЕСКИЕ ИСПРАВЛЕНИЯ:', 'info');
            
            if (this.criticalIssues.some(i => i.includes('Нестабильная зависимость объекта'))) {
                this.solutions.push({
                    priority: 'critical',
                    title: 'Исправить нестабильные зависимости в useMemo',
                    code: `
// ❌ Неправильно:
useMemo(() => {
  return adaptData(data.config);
}, [data.config]); // объект создается каждый раз

// ✅ Правильно:
useMemo(() => {
  return adaptData(data.config);
}, [JSON.stringify(data.config)]); // стабильная строка

// 🚀 Еще лучше:
const configHash = useMemo(() => JSON.stringify(data.config), [data.config]);
const adaptedData = useMemo(() => {
  return adaptData(data.config);
}, [configHash]);`
                });
            }
            
            if (this.criticalIssues.some(i => i.includes('MemoizedImprovedNode'))) {
                this.solutions.push({
                    priority: 'critical',
                    title: 'Исправить MemoizedImprovedNode',
                    code: `
// Создать правильный мемоизированный компонент:
const MemoizedImprovedNode = React.memo((props: any) => {
  return <ImprovedNode {...props} />;
});

// Использовать для всех типов узлов:
const nodeTypesConfig = useMemo(() => ({
  'entry-point': MemoizedImprovedNode,
  'interactive-menu': MemoizedImprovedNode,
  'send_message': MemoizedImprovedNode,
  // ... все остальные типы
}), []);`
                });
            }
            
            if (this.criticalIssues.some(i => i.includes('Немемоизированные типы узлов'))) {
                this.solutions.push({
                    priority: 'critical',
                    title: 'Мемоизировать все типы узлов',
                    code: `
// Заменить все немемоизированные типы на MemoizedImprovedNode
// Вместо:
'some-type': (props) => <ImprovedNode {...props} />

// Использовать:
'some-type': MemoizedImprovedNode`
                });
            }
        }
        
        // Дополнительные оптимизации
        this.log('\n⚡ ДОПОЛНИТЕЛЬНЫЕ ОПТИМИЗАЦИИ:', 'info');
        
        this.solutions.push({
            priority: 'high',
            title: 'Добавить React.memo с кастомным сравнением',
            code: `
const ImprovedNode = React.memo((props: NodeProps<NodeData>) => {
  // ... компонент
}, (prevProps, nextProps) => {
  // Кастомное сравнение для предотвращения ререндеров
  return (
    prevProps.id === nextProps.id &&
    prevProps.selected === nextProps.selected &&
    JSON.stringify(prevProps.data) === JSON.stringify(nextProps.data)
  );
});`
        });
        
        this.solutions.push({
            priority: 'medium',
            title: 'Стабилизировать все объекты в рендере',
            code: `
// Вынести все объекты из рендера:
const EMPTY_OBJECT = {};
const DEFAULT_POSITION = { x: 0, y: 0 };

// Использовать константы вместо создания новых объектов:
const nodeData = useMemo(() => ({
  ...props.data,
  config: props.data?.config || EMPTY_OBJECT,
  position: props.data?.position || DEFAULT_POSITION
}), [props.data]);`
        });
        
        // Выводим решения
        this.solutions.forEach((solution, index) => {
            this.log(`\n${index + 1}. ${solution.title} [${solution.priority.toUpperCase()}]`, 
                solution.priority === 'critical' ? 'error' : 'warning');
            this.log(solution.code, 'info');
        });
        
        // Итоговые рекомендации
        this.log('\n🎯 ПЛАН ДЕЙСТВИЙ:', 'info');
        this.log('1. Исправить все критические проблемы', 'error');
        this.log('2. Применить дополнительные оптимизации', 'warning');
        this.log('3. Протестировать в браузере', 'info');
        this.log('4. Проверить DevTools на ререндеры', 'info');
        
        // Сохраняем отчет
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                totalIssues: this.issues.length,
                criticalIssues: this.criticalIssues.length,
                solutions: this.solutions.length
            },
            issues: this.issues,
            criticalIssues: this.criticalIssues,
            solutions: this.solutions
        };
        
        const reportPath = 'test/results/deep-flickering-analysis.json';
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        this.log(`\n📄 Детальный отчет сохранен: ${reportPath}`, 'info');
    }
}

// Запуск анализа
async function runDeepAnalysis() {
    const analysis = new DeepFlickeringAnalysis();
    await analysis.analyze();
}

if (require.main === module) {
    runDeepAnalysis().catch(error => {
        console.error('Ошибка анализа:', error);
        process.exit(1);
    });
}

module.exports = { DeepFlickeringAnalysis };