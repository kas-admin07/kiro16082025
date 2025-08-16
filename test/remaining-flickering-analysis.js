/**
 * Анализ оставшихся причин мигания узлов
 * Ищем более тонкие проблемы, которые могли остаться
 */

const fs = require('fs');

class RemainingFlickeringAnalysis {
    constructor() {
        this.issues = [];
        this.suspiciousPatterns = [];
        this.recommendations = [];
    }

    log(message, type = 'info') {
        const colors = {
            success: '\x1b[32m',
            error: '\x1b[31m',
            warning: '\x1b[33m',
            info: '\x1b[34m',
            critical: '\x1b[35m',
            reset: '\x1b[0m'
        };
        
        console.log(`${colors[type]}${message}${colors.reset}`);
    }

    async analyze() {
        this.log('🔍 АНАЛИЗ ОСТАВШИХСЯ ПРИЧИН МИГАНИЯ', 'critical');
        this.log('=' * 70, 'info');

        // 1. Проверяем React перерендеры
        await this.analyzeReactRerenders();
        
        // 2. Проверяем нестабильные props
        await this.analyzeUnstableProps();
        
        // 3. Проверяем CSS transitions и animations
        await this.analyzeCSSAnimations();
        
        // 4. Проверяем React Flow специфичные проблемы
        await this.analyzeReactFlowIssues();
        
        // 5. Проверяем мемоизацию и зависимости
        await this.analyzeMemoizationIssues();
        
        // 6. Проверяем асинхронные операции
        await this.analyzeAsyncOperations();

        this.generateSolutionPlan();
    }

    async analyzeReactRerenders() {
        this.log('\n🔄 1. АНАЛИЗ REACT ПЕРЕРЕНДЕРОВ', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Ищем нестабильные объекты в props
        const styleObjects = content.match(/style=\{\{[^}]+\}\}/g) || [];
        this.log(`  📊 Найдено inline style объектов: ${styleObjects.length}`, 'info');
        
        if (styleObjects.length > 0) {
            this.log('  ⚠️ ПРОБЛЕМА: Inline style объекты создаются на каждом рендере', 'warning');
            styleObjects.forEach((style, index) => {
                this.log(`    ${index + 1}. ${style}`, 'warning');
            });
            this.addIssue('Нестабильные inline style объекты', 'Создают новые объекты на каждом рендере');
            this.addRecommendation('Вынести style объекты в useMemo или константы');
        }
        
        // Проверяем className конкатенацию
        const classNameConcats = content.match(/className=\{[^}]*\+[^}]*\}/g) || [];
        if (classNameConcats.length > 0) {
            this.log(`  ⚠️ Найдена нестабильная конкатенация className: ${classNameConcats.length}`, 'warning');
            this.addIssue('Нестабильная конкатенация className', 'Может вызывать перерендеры');
        }
        
        // Проверяем функции в props
        const inlineFunctions = content.match(/\w+={[^}]*=>[^}]*}/g) || [];
        if (inlineFunctions.length > 0) {
            this.log(`  ⚠️ Найдены inline функции в props: ${inlineFunctions.length}`, 'warning');
            this.addIssue('Inline функции в props', 'Создают новые функции на каждом рендере');
        }
    }

    async analyzeUnstableProps() {
        this.log('\n📦 2. АНАЛИЗ НЕСТАБИЛЬНЫХ PROPS', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Ищем как передаются props в узлы
        const nodePropsPattern = content.match(/data=\{[^}]+\}/g) || [];
        this.log(`  📊 Найдено передач data props: ${nodePropsPattern.length}`, 'info');
        
        // Проверяем адаптацию данных
        const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
        if (fs.existsSync(adapterPath)) {
            const adapterContent = fs.readFileSync(adapterPath, 'utf8');
            
            // Ищем создание новых объектов
            const objectCreations = adapterContent.match(/return\s*\{[\s\S]*?\}/g) || [];
            this.log(`  📊 Объектов создается в адаптере: ${objectCreations.length}`, 'info');
            
            // Проверяем на нестабильные вычисления
            if (adapterContent.includes('new Date()') || adapterContent.includes('Math.random()')) {
                this.log('  🔥 КРИТИЧНО: Найдены нестабильные вычисления в адаптере!', 'critical');
                this.addIssue('Нестабильные вычисления в NodeDataAdapter', 'new Date() или Math.random() в адаптере');
                this.addRecommendation('Убрать нестабильные вычисления из адаптера данных');
            }
            
            // Проверяем мемоизацию адаптера
            if (!adapterContent.includes('useMemo') && !adapterContent.includes('React.memo')) {
                this.log('  ⚠️ NodeDataAdapter не мемоизирован', 'warning');
                this.addIssue('Отсутствие мемоизации в адаптере', 'Может вызывать лишние пересчеты');
            }
        }
    }

    async analyzeCSSAnimations() {
        this.log('\n🎨 3. АНАЛИЗ CSS АНИМАЦИЙ И ПЕРЕХОДОВ', 'info');
        
        const cssPath = 'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css';
        const content = fs.readFileSync(cssPath, 'utf8');
        
        // Ищем потенциально проблемные CSS свойства
        const problematicProps = [
            'transform', 'opacity', 'filter', 'backdrop-filter',
            'will-change', 'contain', 'isolation'
        ];
        
        let foundProblematic = [];
        problematicProps.forEach(prop => {
            const regex = new RegExp(`${prop}\\s*:`, 'g');
            const matches = content.match(regex) || [];
            if (matches.length > 0) {
                foundProblematic.push(`${prop} (${matches.length}x)`);
            }
        });
        
        if (foundProblematic.length > 0) {
            this.log(`  ⚠️ Найдены потенциально проблемные CSS свойства: ${foundProblematic.join(', ')}`, 'warning');
        }
        
        // Проверяем transition на all
        if (content.includes('transition: all')) {
            this.log('  🔥 ПРОБЛЕМА: Найден "transition: all"', 'critical');
            this.addIssue('Transition: all', 'Может вызывать нежелательные анимации');
            this.addRecommendation('Заменить "transition: all" на конкретные свойства');
        }
        
        // Проверяем анимации
        const animations = content.match(/@keyframes\s+\w+/g) || [];
        this.log(`  📊 Найдено CSS анимаций: ${animations.length}`, 'info');
        
        if (animations.length > 0) {
            animations.forEach(animation => {
                this.log(`    - ${animation}`, 'info');
            });
            
            // Проверяем на бесконечные анимации
            if (content.includes('infinite')) {
                this.log('  ⚠️ Найдены бесконечные анимации', 'warning');
                this.addIssue('Бесконечные CSS анимации', 'Могут влиять на производительность');
            }
        }
        
        // Проверяем hover эффекты
        const hoverEffects = content.match(/:hover\s*\{[^}]+\}/g) || [];
        this.log(`  📊 Найдено hover эффектов: ${hoverEffects.length}`, 'info');
        
        hoverEffects.forEach((hover, index) => {
            if (hover.includes('transform') || hover.includes('transition')) {
                this.log(`    Hover ${index + 1} использует transform/transition`, 'warning');
            }
        });
    }

    async analyzeReactFlowIssues() {
        this.log('\n⚛️ 4. АНАЛИЗ REACT FLOW СПЕЦИФИЧНЫХ ПРОБЛЕМ', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Проверяем настройки React Flow
        const reactFlowProps = [
            'fitView', 'fitViewOptions', 'defaultViewport',
            'minZoom', 'maxZoom', 'snapToGrid', 'snapGrid',
            'nodesDraggable', 'nodesConnectable', 'elementsSelectable'
        ];
        
        let unstableProps = [];
        reactFlowProps.forEach(prop => {
            if (content.includes(`${prop}=`)) {
                const match = content.match(new RegExp(`${prop}=\\{([^}]+)\\}`));
                if (match && (match[1].includes('()') || match[1].includes('new '))) {
                    unstableProps.push(prop);
                }
            }
        });
        
        if (unstableProps.length > 0) {
            this.log(`  ⚠️ Нестабильные React Flow props: ${unstableProps.join(', ')}`, 'warning');
            this.addIssue('Нестабильные React Flow props', unstableProps.join(', '));
        }
        
        // Проверяем обработчики событий
        const eventHandlers = ['onNodesChange', 'onEdgesChange', 'onConnect'];
        eventHandlers.forEach(handler => {
            if (content.includes(`${handler}=`)) {
                const handlerMatch = content.match(new RegExp(`${handler}=\\{([^}]+)\\}`));
                if (handlerMatch && !handlerMatch[1].includes('useCallback')) {
                    this.log(`  ⚠️ ${handler} не обернут в useCallback`, 'warning');
                    this.addIssue(`${handler} не мемоизирован`, 'Может вызывать лишние перерендеры');
                }
            }
        });
        
        // Проверяем nodeTypes
        if (content.includes('nodeTypes')) {
            const nodeTypesMatch = content.match(/nodeTypes\s*=\s*([^;]+)/);
            if (nodeTypesMatch && !nodeTypesMatch[1].includes('useMemo')) {
                this.log('  🔥 КРИТИЧНО: nodeTypes не мемоизирован!', 'critical');
                this.addIssue('nodeTypes не мемоизирован', 'Вызывает перерендер всех узлов');
                this.addRecommendation('Обернуть nodeTypes в useMemo');
            }
        }
    }

    async analyzeMemoizationIssues() {
        this.log('\n🧠 5. АНАЛИЗ ПРОБЛЕМ МЕМОИЗАЦИИ', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Проверяем зависимости useMemo
        const useMemoMatches = content.match(/useMemo\([^,]+,\s*\[([^\]]*)\]/g) || [];
        this.log(`  📊 Найдено useMemo: ${useMemoMatches.length}`, 'info');
        
        useMemoMatches.forEach((memo, index) => {
            this.log(`    ${index + 1}. ${memo}`, 'info');
            
            // Проверяем на отсутствующие зависимости
            if (memo.includes('adaptedData') && !memo.includes('adaptedData,')) {
                this.log(`      ⚠️ Возможно отсутствуют зависимости`, 'warning');
            }
        });
        
        // Проверяем React.memo
        if (content.includes('React.memo')) {
            this.log('  ✅ Компонент мемоизирован с React.memo', 'success');
            
            // Проверяем кастомную функцию сравнения
            const memoMatch = content.match(/React\.memo\([^,]+,\s*([^)]+)\)/);
            if (!memoMatch || memoMatch[1].trim() === '') {
                this.log('  ⚠️ Нет кастомной функции сравнения для React.memo', 'warning');
                this.addRecommendation('Добавить кастомную функцию сравнения для React.memo');
            }
        } else {
            this.log('  ❌ Компонент НЕ мемоизирован', 'error');
            this.addIssue('Отсутствие React.memo', 'Компонент перерендеривается при каждом изменении родителя');
        }
    }

    async analyzeAsyncOperations() {
        this.log('\n⏱️ 6. АНАЛИЗ АСИНХРОННЫХ ОПЕРАЦИЙ', 'info');
        
        // Проверяем useEffect в компоненте
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        const useEffectMatches = content.match(/useEffect\([^,]+,\s*\[([^\]]*)\]/g) || [];
        this.log(`  📊 Найдено useEffect: ${useEffectMatches.length}`, 'info');
        
        if (useEffectMatches.length > 0) {
            useEffectMatches.forEach((effect, index) => {
                this.log(`    ${index + 1}. ${effect}`, 'info');
                
                // Проверяем на частые обновления
                if (effect.includes('adaptedData') || effect.includes('selected')) {
                    this.log(`      ⚠️ useEffect зависит от часто меняющихся props`, 'warning');
                    this.addIssue('useEffect с частыми зависимостями', 'Может вызывать частые перерендеры');
                }
            });
        }
        
        // Проверяем setTimeout/setInterval
        if (content.includes('setTimeout') || content.includes('setInterval')) {
            this.log('  ⚠️ Найдены таймеры в компоненте', 'warning');
            this.addIssue('Таймеры в компоненте', 'Могут вызывать асинхронные обновления');
        }
        
        // Проверяем состояние в компоненте
        const useStateMatches = content.match(/useState\(/g) || [];
        if (useStateMatches.length > 0) {
            this.log(`  📊 Найдено локального состояния: ${useStateMatches.length}`, 'info');
            this.addIssue('Локальное состояние в узле', 'Может вызывать нестабильность');
            this.addRecommendation('Минимизировать локальное состояние в узлах');
        }
    }

    addIssue(title, description) {
        this.issues.push({ title, description, severity: 'medium' });
    }

    addRecommendation(text) {
        if (!this.recommendations.includes(text)) {
            this.recommendations.push(text);
        }
    }

    generateSolutionPlan() {
        this.log('\n📋 ПЛАН РЕШЕНИЯ ОСТАВШИХСЯ ПРОБЛЕМ', 'critical');
        this.log('=' * 70, 'critical');
        
        this.log(`\n❌ НАЙДЕНО ПРОБЛЕМ: ${this.issues.length}`, 'error');
        
        if (this.issues.length > 0) {
            this.issues.forEach((issue, index) => {
                this.log(`\n${index + 1}. ${issue.title}`, 'error');
                this.log(`   ${issue.description}`, 'warning');
            });
        }
        
        this.log(`\n💡 РЕКОМЕНДАЦИИ (${this.recommendations.length}):`, 'info');
        
        if (this.recommendations.length > 0) {
            this.recommendations.forEach((rec, index) => {
                this.log(`${index + 1}. ${rec}`, 'warning');
            });
        }
        
        // Приоритетные исправления
        this.log('\n🔥 ПРИОРИТЕТНЫЕ ИСПРАВЛЕНИЯ:', 'critical');
        
        const criticalFixes = [
            '1. Мемоизировать nodeTypes в React Flow',
            '2. Обернуть все обработчики событий в useCallback',
            '3. Вынести inline style объекты в useMemo',
            '4. Заменить "transition: all" на конкретные свойства',
            '5. Добавить кастомную функцию сравнения для React.memo'
        ];
        
        criticalFixes.forEach(fix => {
            this.log(fix, 'error');
        });
        
        // Сохраняем результаты
        const results = {
            timestamp: new Date().toISOString(),
            issues: this.issues,
            recommendations: this.recommendations,
            criticalFixes,
            summary: {
                totalIssues: this.issues.length,
                totalRecommendations: this.recommendations.length,
                severity: this.issues.length > 3 ? 'high' : 'medium'
            }
        };
        
        fs.writeFileSync('test/results/remaining-flickering-analysis.json', JSON.stringify(results, null, 2));
        this.log('\n📄 Результаты сохранены в test/results/remaining-flickering-analysis.json', 'info');
        
        return this.issues.length;
    }
}

// Запуск анализа
async function runAnalysis() {
    const analysis = new RemainingFlickeringAnalysis();
    const issuesFound = await analysis.analyze();
    
    if (issuesFound > 0) {
        console.log('\n⚠️ Найдены проблемы, требующие исправления');
        process.exit(1);
    } else {
        console.log('\n✅ Дополнительных проблем не найдено');
        process.exit(0);
    }
}

if (require.main === module) {
    runAnalysis().catch(error => {
        console.error('Ошибка анализа:', error);
        process.exit(1);
    });
}

module.exports = { RemainingFlickeringAnalysis };