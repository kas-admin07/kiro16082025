/**
 * Углубленный анализ различий между узлом "точка входа" и другими узлами
 * Цель: найти причину почему entry-point не мигает, а остальные мигают
 */

const fs = require('fs');
const path = require('path');

class EntryPointFlickeringAnalysis {
    constructor() {
        this.findings = [];
        this.criticalDifferences = [];
        this.possibleCauses = [];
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
        this.log('🔍 УГЛУБЛЕННЫЙ АНАЛИЗ: ПОЧЕМУ ENTRY-POINT НЕ МИГАЕТ', 'critical');
        this.log('=' * 80, 'info');

        // 1. Анализ данных узлов в тестовых ботах
        await this.analyzeNodeDataStructure();
        
        // 2. Детальный анализ NodeDataAdapter
        await this.analyzeNodeDataAdapterDifferences();
        
        // 3. Анализ рендеринга ImprovedNode
        await this.analyzeImprovedNodeConditionalLogic();
        
        // 4. Анализ CSS стилей и их влияния
        await this.analyzeCSSImpactOnStability();
        
        // 5. Анализ React Flow конфигурации
        await this.analyzeReactFlowNodeConfiguration();
        
        // 6. Анализ handles и их стабильности
        await this.analyzeHandlesStability();
        
        // 7. Анализ мемоизации и оптимизации
        await this.analyzeMemoizationDifferences();

        this.generateDetailedReport();
    }

    async analyzeNodeDataStructure() {
        this.log('\n📊 1. ДЕТАЛЬНЫЙ АНАЛИЗ СТРУКТУРЫ ДАННЫХ УЗЛОВ', 'info');
        
        const testBots = [
            'data/bots/bot_01_main_test_bot.json',
            'data/bots/bot_test_visual_editor.json',
            'data/bots/bot_ux_demo.json'
        ];
        
        let entryPointNodes = [];
        let otherNodes = [];
        
        testBots.forEach(botPath => {
            if (fs.existsSync(botPath)) {
                const botData = JSON.parse(fs.readFileSync(botPath, 'utf8'));
                const nodes = botData.configuration?.nodes || [];
                
                nodes.forEach(node => {
                    if (node.type === 'entry-point') {
                        entryPointNodes.push(node);
                    } else {
                        otherNodes.push(node);
                    }
                });
            }
        });
        
        this.log(`  📍 Entry-point узлов: ${entryPointNodes.length}`, 'info');
        this.log(`  📍 Других узлов: ${otherNodes.length}`, 'info');
        
        if (entryPointNodes.length > 0 && otherNodes.length > 0) {
            const entryPoint = entryPointNodes[0];
            const otherNode = otherNodes[0];
            
            // Глубокое сравнение структуры
            this.log('\n  🔬 ГЛУБОКОЕ СРАВНЕНИЕ СТРУКТУРЫ:', 'warning');
            
            // Проверяем стабильность ключей
            const entryKeys = this.getAllKeys(entryPoint);
            const otherKeys = this.getAllKeys(otherNode);
            
            this.log(`    Entry-point все ключи: ${entryKeys.sort().join(', ')}`, 'info');
            this.log(`    Другой узел все ключи: ${otherKeys.sort().join(', ')}`, 'info');
            
            // Ищем различия в структуре
            const keyDifferences = this.findKeyDifferences(entryKeys, otherKeys);
            if (keyDifferences.length > 0) {
                this.log(`    🔥 КРИТИЧЕСКИЕ РАЗЛИЧИЯ В КЛЮЧАХ: ${keyDifferences.join(', ')}`, 'critical');
                this.addCriticalDifference('Различия в структуре ключей', keyDifferences.join(', '));
                this.addPossibleCause('Различная структура данных может вызывать нестабильность рендеринга');
            }
            
            // Проверяем стабильность значений
            this.analyzeValueStability(entryPoint, otherNode);
        }
    }

    async analyzeNodeDataAdapterDifferences() {
        this.log('\n🔧 2. ДЕТАЛЬНЫЙ АНАЛИЗ NodeDataAdapter', 'info');
        
        const adapterPath = 'frontend/src/utils/NodeDataAdapter.ts';
        if (!fs.existsSync(adapterPath)) {
            this.log('  ❌ NodeDataAdapter не найден', 'error');
            return;
        }
        
        const content = fs.readFileSync(adapterPath, 'utf8');
        
        // Ищем специфичную логику для entry-point
        this.log('  🔍 Поиск специфичной логики для entry-point:', 'warning');
        
        // Анализируем case для entry-point
        const entryPointCaseMatch = content.match(/case\s+['\"]entry-point['\"][\s\S]*?break;|case\s+['\"]entry-point['\"][\s\S]*?return[\s\S]*?;/);
        if (entryPointCaseMatch) {
            const entryPointCase = entryPointCaseMatch[0];
            this.log('    📋 Entry-point case найден:', 'info');
            this.log(`    ${entryPointCase.substring(0, 300)}...`, 'info');
            
            // Проверяем что возвращается для entry-point
            const returnMatch = entryPointCase.match(/return\s*\{[\s\S]*?\}/);
            if (returnMatch) {
                const returnObject = returnMatch[0];
                this.log('    🔍 Entry-point возвращает:', 'warning');
                this.log(`    ${returnObject}`, 'info');
                
                // Ищем isEntryPoint: true
                if (returnObject.includes('isEntryPoint: true')) {
                    this.log('    🔥 НАЙДЕНО: isEntryPoint: true - это может быть ключом!', 'critical');
                    this.addCriticalDifference('isEntryPoint флаг', 'Entry-point имеет isEntryPoint: true');
                    this.addPossibleCause('Флаг isEntryPoint может влиять на стабильность рендеринга');
                }
            }
        }
        
        // Сравниваем с другими case
        const allCases = content.match(/case\s+['\"][^'\"]+['\"][\s\S]*?(?=case|default|$)/g) || [];
        this.log(`  📊 Всего case найдено: ${allCases.length}`, 'info');
        
        if (allCases.length > 1) {
            const otherCase = allCases.find(c => !c.includes('entry-point'));
            if (otherCase) {
                this.log('    📋 Другой case для сравнения:', 'info');
                this.log(`    ${otherCase.substring(0, 200)}...`, 'info');
                
                // Сравниваем структуру возвращаемых объектов
                this.compareReturnStructures(entryPointCaseMatch[0], otherCase);
            }
        }
    }

    async analyzeImprovedNodeConditionalLogic() {
        this.log('\n🎨 3. АНАЛИЗ УСЛОВНОЙ ЛОГИКИ В ImprovedNode', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (!fs.existsSync(nodePath)) {
            this.log('  ❌ ImprovedNode не найден', 'error');
            return;
        }
        
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Ищем все условия с isEntryPoint
        const isEntryPointConditions = content.match(/\{[^}]*isEntryPoint[^}]*\}/g) || [];
        this.log(`  📍 Условий с isEntryPoint: ${isEntryPointConditions.length}`, 'info');
        
        isEntryPointConditions.forEach((condition, index) => {
            this.log(`    Условие ${index + 1}: ${condition}`, 'warning');
            
            // Проверяем влияет ли на handles
            if (condition.includes('Handle') || condition.includes('target') || condition.includes('source')) {
                this.log(`    🔥 КРИТИЧНО: Условие влияет на handles!`, 'critical');
                this.addCriticalDifference('Условные handles', condition);
                this.addPossibleCause('Условные handles могут вызывать нестабильность других узлов');
            }
            
            // Проверяем влияет ли на стили
            if (condition.includes('className') || condition.includes('style')) {
                this.log(`    ⚠️ Условие влияет на стили: ${condition}`, 'warning');
                this.addCriticalDifference('Условные стили', condition);
            }
        });
        
        // Ищем различия в рендеринге handles
        const handleMatches = content.match(/<Handle[\s\S]*?\/>/g) || [];
        this.log(`  🔌 Найдено Handle элементов: ${handleMatches.length}`, 'info');
        
        handleMatches.forEach((handle, index) => {
            this.log(`    Handle ${index + 1}: ${handle.substring(0, 100)}...`, 'info');
            
            if (handle.includes('isEntryPoint')) {
                this.log(`    🔥 КРИТИЧНО: Handle зависит от isEntryPoint!`, 'critical');
                this.addCriticalDifference('Handle зависимость от isEntryPoint', handle);
                this.addPossibleCause('Различные handles для entry-point могут влиять на стабильность других узлов');
            }
        });
    }

    async analyzeCSSImpactOnStability() {
        this.log('\n🎨 4. АНАЛИЗ ВЛИЯНИЯ CSS НА СТАБИЛЬНОСТЬ', 'info');
        
        const cssPath = 'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css';
        if (!fs.existsSync(cssPath)) {
            this.log('  ❌ CSS файл не найден', 'error');
            return;
        }
        
        const content = fs.readFileSync(cssPath, 'utf8');
        
        // Анализируем стили для entryPointNode
        const entryPointStyleMatch = content.match(/\.entryPointNode\s*\{[^}]+\}/s);
        if (entryPointStyleMatch) {
            const entryPointStyle = entryPointStyleMatch[0];
            this.log('  📋 Стиль entryPointNode:', 'info');
            this.log(`    ${entryPointStyle}`, 'info');
            
            // Проверяем на потенциально проблемные свойства
            const problematicProps = [
                'transform', 'transition', 'animation', 'position', 'z-index',
                'will-change', 'backface-visibility', 'perspective'
            ];
            
            problematicProps.forEach(prop => {
                if (entryPointStyle.includes(prop)) {
                    this.log(`    ⚠️ Найдено потенциально проблемное свойство: ${prop}`, 'warning');
                    this.addCriticalDifference(`CSS свойство ${prop}`, `Entry-point использует ${prop}`);
                }
            });
        }
        
        // Сравниваем с обычным стилем узла
        const improvedNodeStyleMatch = content.match(/\.improvedNode\s*\{[^}]+\}/s);
        if (improvedNodeStyleMatch && entryPointStyleMatch) {
            const improvedNodeStyle = improvedNodeStyleMatch[0];
            this.log('  📋 Стиль improvedNode:', 'info');
            this.log(`    ${improvedNodeStyle}`, 'info');
            
            // Сравниваем различия
            this.compareCSSStyles(entryPointStyleMatch[0], improvedNodeStyle);
        }
    }

    async analyzeReactFlowNodeConfiguration() {
        this.log('\n⚛️ 5. АНАЛИЗ КОНФИГУРАЦИИ REACT FLOW', 'info');
        
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (!fs.existsSync(editorPath)) {
            this.log('  ❌ IntegratedEditor не найден', 'error');
            return;
        }
        
        const content = fs.readFileSync(editorPath, 'utf8');
        
        // Ищем nodeTypes конфигурацию
        const nodeTypesMatch = content.match(/nodeTypes\s*=\s*\{[\s\S]*?\}/);
        if (nodeTypesMatch) {
            const nodeTypesConfig = nodeTypesMatch[0];
            this.log('  📋 Конфигурация nodeTypes найдена:', 'info');
            
            // Проверяем как настроен entry-point
            if (nodeTypesConfig.includes('entry-point')) {
                this.log('    ✅ Entry-point найден в nodeTypes', 'success');
                
                // Проверяем используется ли тот же компонент
                const entryPointConfigMatch = nodeTypesConfig.match(/'entry-point':\s*[^,}]+/);
                if (entryPointConfigMatch) {
                    this.log(`    📋 Entry-point конфигурация: ${entryPointConfigMatch[0]}`, 'info');
                    
                    // Сравниваем с другими типами
                    const otherTypeMatches = nodeTypesConfig.match(/'[^']+(?<!entry-point)':\s*[^,}]+/g) || [];
                    if (otherTypeMatches.length > 0) {
                        const firstOtherType = otherTypeMatches[0];
                        this.log(`    📋 Другой тип для сравнения: ${firstOtherType}`, 'info');
                        
                        if (entryPointConfigMatch[0].split(':')[1].trim() === firstOtherType.split(':')[1].trim()) {
                            this.log('    ✅ Используется тот же компонент', 'success');
                        } else {
                            this.log('    🔥 КРИТИЧНО: Используются разные компоненты!', 'critical');
                            this.addCriticalDifference('Разные компоненты в nodeTypes', 
                                `Entry-point: ${entryPointConfigMatch[0]}, Other: ${firstOtherType}`);
                            this.addPossibleCause('Разные компоненты могут иметь разную стабильность рендеринга');
                        }
                    }
                }
            }
        }
    }

    async analyzeHandlesStability() {
        this.log('\n🔌 6. АНАЛИЗ СТАБИЛЬНОСТИ HANDLES', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Ищем логику handles
        const handleLogic = content.match(/(!adaptedData\.isEntryPoint[\s\S]*?Handle[\s\S]*?\/>)/g) || [];
        
        this.log(`  📍 Найдено условных handles: ${handleLogic.length}`, 'info');
        
        handleLogic.forEach((handle, index) => {
            this.log(`    Условный handle ${index + 1}:`, 'warning');
            this.log(`    ${handle.substring(0, 200)}...`, 'info');
            
            // Это критично - условные handles могут вызывать проблемы
            this.addCriticalDifference('Условный handle', handle);
            this.addPossibleCause('Условные handles создают разную структуру DOM для разных типов узлов');
        });
        
        // Ищем безусловные handles
        const unconditionalHandles = content.match(/(?<!!)Handle[\s\S]*?\/>(?!\s*\})/g) || [];
        this.log(`  📍 Найдено безусловных handles: ${unconditionalHandles.length}`, 'info');
        
        if (handleLogic.length > 0 && unconditionalHandles.length > 0) {
            this.log('  🔥 КРИТИЧНО: Смешанная логика handles - условные и безусловные!', 'critical');
            this.addCriticalDifference('Смешанная логика handles', 'Есть и условные и безусловные handles');
            this.addPossibleCause('Смешанная логика handles может вызывать нестабильность рендеринга');
        }
    }

    async analyzeMemoizationDifferences() {
        this.log('\n🧠 7. АНАЛИЗ МЕМОИЗАЦИИ И ОПТИМИЗАЦИИ', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Ищем мемоизацию
        const memoMatches = content.match(/React\.memo|useMemo|useCallback/g) || [];
        this.log(`  📍 Найдено оптимизаций: ${memoMatches.length}`, 'info');
        
        if (memoMatches.length > 0) {
            this.log(`    Типы оптимизаций: ${[...new Set(memoMatches)].join(', ')}`, 'info');
        }
        
        // Проверяем экспорт компонента
        const exportMatch = content.match(/export\s+(?:default\s+)?(?:React\.memo\()?(\w+)/);
        if (exportMatch) {
            this.log(`  📋 Экспорт компонента: ${exportMatch[0]}`, 'info');
            
            if (exportMatch[0].includes('memo')) {
                this.log('    ✅ Компонент мемоизирован', 'success');
            } else {
                this.log('    ⚠️ Компонент НЕ мемоизирован', 'warning');
                this.addPossibleCause('Отсутствие мемоизации может вызывать лишние перерендеры');
            }
        }
        
        // Проверяем зависимости в IntegratedEditor
        const editorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        if (fs.existsSync(editorPath)) {
            const editorContent = fs.readFileSync(editorPath, 'utf8');
            
            // Ищем MemoizedImprovedNode
            if (editorContent.includes('MemoizedImprovedNode')) {
                this.log('  ✅ Используется MemoizedImprovedNode', 'success');
            } else {
                this.log('  ⚠️ MemoizedImprovedNode не найден', 'warning');
                this.addPossibleCause('Отсутствие мемоизации в nodeTypes может вызывать проблемы');
            }
        }
    }

    // Вспомогательные методы
    getAllKeys(obj, prefix = '') {
        let keys = [];
        for (let key in obj) {
            const fullKey = prefix ? `${prefix}.${key}` : key;
            keys.push(fullKey);
            if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                keys = keys.concat(this.getAllKeys(obj[key], fullKey));
            }
        }
        return keys;
    }

    findKeyDifferences(keys1, keys2) {
        const set1 = new Set(keys1);
        const set2 = new Set(keys2);
        const differences = [];
        
        for (let key of set1) {
            if (!set2.has(key)) {
                differences.push(`+${key}`);
            }
        }
        
        for (let key of set2) {
            if (!set1.has(key)) {
                differences.push(`-${key}`);
            }
        }
        
        return differences;
    }

    analyzeValueStability(entryPoint, otherNode) {
        this.log('\n  🔍 АНАЛИЗ СТАБИЛЬНОСТИ ЗНАЧЕНИЙ:', 'info');
        
        // Проверяем специальные поля
        const criticalFields = ['id', 'type', 'position', 'config'];
        
        criticalFields.forEach(field => {
            const entryValue = entryPoint[field];
            const otherValue = otherNode[field];
            
            if (typeof entryValue !== typeof otherValue) {
                this.log(`    🔥 КРИТИЧНО: Разные типы для ${field}`, 'critical');
                this.addCriticalDifference(`Тип поля ${field}`, 
                    `Entry: ${typeof entryValue}, Other: ${typeof otherValue}`);
            }
            
            if (typeof entryValue === 'object' && entryValue !== null) {
                const entryKeys = Object.keys(entryValue).sort();
                const otherKeys = Object.keys(otherValue || {}).sort();
                
                if (JSON.stringify(entryKeys) !== JSON.stringify(otherKeys)) {
                    this.log(`    ⚠️ Разные ключи в ${field}`, 'warning');
                    this.addCriticalDifference(`Ключи в ${field}`, 
                        `Entry: ${entryKeys.join(',')}, Other: ${otherKeys.join(',')}`);
                }
            }
        });
    }

    compareReturnStructures(entryPointCase, otherCase) {
        this.log('\n  🔍 СРАВНЕНИЕ СТРУКТУР ВОЗВРАТА:', 'info');
        
        const entryReturn = entryPointCase.match(/return\s*\{[\s\S]*?\}/);
        const otherReturn = otherCase.match(/return\s*\{[\s\S]*?\}/);
        
        if (entryReturn && otherReturn) {
            const entryProps = this.extractObjectProperties(entryReturn[0]);
            const otherProps = this.extractObjectProperties(otherReturn[0]);
            
            this.log(`    Entry-point свойства: ${entryProps.join(', ')}`, 'info');
            this.log(`    Другой узел свойства: ${otherProps.join(', ')}`, 'info');
            
            const differences = this.findKeyDifferences(entryProps, otherProps);
            if (differences.length > 0) {
                this.log(`    🔥 КРИТИЧНЫЕ РАЗЛИЧИЯ: ${differences.join(', ')}`, 'critical');
                this.addCriticalDifference('Различия в возвращаемых свойствах', differences.join(', '));
            }
        }
    }

    extractObjectProperties(returnStatement) {
        const props = [];
        const matches = returnStatement.match(/(\w+):/g) || [];
        matches.forEach(match => {
            props.push(match.replace(':', ''));
        });
        return props;
    }

    compareCSSStyles(entryStyle, otherStyle) {
        this.log('\n  🔍 СРАВНЕНИЕ CSS СТИЛЕЙ:', 'info');
        
        const entryProps = this.extractCSSProperties(entryStyle);
        const otherProps = this.extractCSSProperties(otherStyle);
        
        const differences = this.findKeyDifferences(entryProps, otherProps);
        if (differences.length > 0) {
            this.log(`    🔥 РАЗЛИЧИЯ В CSS: ${differences.join(', ')}`, 'critical');
            this.addCriticalDifference('Различия в CSS свойствах', differences.join(', '));
            this.addPossibleCause('Различные CSS свойства могут влиять на стабильность рендеринга');
        }
    }

    extractCSSProperties(cssRule) {
        const props = [];
        const matches = cssRule.match(/([a-z-]+)\s*:/g) || [];
        matches.forEach(match => {
            props.push(match.replace(':', '').trim());
        });
        return props;
    }

    addCriticalDifference(category, details) {
        this.criticalDifferences.push({ 
            category, 
            details, 
            timestamp: new Date().toISOString(),
            severity: 'critical'
        });
    }

    addPossibleCause(cause) {
        if (!this.possibleCauses.includes(cause)) {
            this.possibleCauses.push(cause);
        }
    }

    generateDetailedReport() {
        this.log('\n📋 ДЕТАЛЬНЫЙ ОТЧЕТ О ПРИЧИНАХ МИГАНИЯ', 'critical');
        this.log('=' * 80, 'critical');
        
        this.log(`\n🔥 КРИТИЧНЫХ РАЗЛИЧИЙ НАЙДЕНО: ${this.criticalDifferences.length}`, 'critical');
        
        if (this.criticalDifferences.length > 0) {
            this.criticalDifferences.forEach((diff, index) => {
                this.log(`\n${index + 1}. ${diff.category}:`, 'critical');
                this.log(`   ${diff.details}`, 'error');
            });
        }
        
        this.log(`\n🎯 ВОЗМОЖНЫЕ ПРИЧИНЫ МИГАНИЯ (${this.possibleCauses.length}):`, 'warning');
        
        this.possibleCauses.forEach((cause, index) => {
            this.log(`${index + 1}. ${cause}`, 'error');
        });
        
        // Генерируем приоритетные рекомендации
        this.generatePriorityRecommendations();
        
        // Сохраняем детальный отчет
        this.saveDetailedReport();
        
        return this.criticalDifferences.length > 0;
    }

    generatePriorityRecommendations() {
        this.log('\n💡 ПРИОРИТЕТНЫЕ РЕКОМЕНДАЦИИ ПО ИСПРАВЛЕНИЮ:', 'info');
        
        // Анализируем найденные проблемы и генерируем рекомендации
        const hasConditionalHandles = this.criticalDifferences.some(d => 
            d.category.includes('handle') || d.category.includes('Handle'));
        
        const hasIsEntryPointFlag = this.criticalDifferences.some(d => 
            d.details.includes('isEntryPoint'));
        
        const hasCSSdifferences = this.criticalDifferences.some(d => 
            d.category.includes('CSS'));
        
        const hasStructuralDifferences = this.criticalDifferences.some(d => 
            d.category.includes('структур') || d.category.includes('ключ'));
        
        if (hasConditionalHandles) {
            this.log('1. 🔥 КРИТИЧНО: Убрать условные handles для entry-point', 'critical');
            this.log('   - Все узлы должны иметь одинаковые handles', 'error');
            this.recommendations.push('Унифицировать handles для всех типов узлов');
        }
        
        if (hasIsEntryPointFlag) {
            this.log('2. 🔥 КРИТИЧНО: Убрать специальную обработку isEntryPoint в рендеринге', 'critical');
            this.log('   - Флаг isEntryPoint должен использоваться только для стилей', 'error');
            this.recommendations.push('Ограничить использование isEntryPoint только стилями');
        }
        
        if (hasCSSdifferences) {
            this.log('3. ⚠️ Унифицировать CSS свойства между типами узлов', 'warning');
            this.recommendations.push('Использовать одинаковые CSS свойства для стабильности');
        }
        
        if (hasStructuralDifferences) {
            this.log('4. ⚠️ Унифицировать структуру данных всех узлов', 'warning');
            this.recommendations.push('Обеспечить одинаковую структуру данных для всех типов');
        }
        
        this.log('5. 🔧 Добавить мемоизацию для стабильности', 'info');
        this.log('6. 🔧 Использовать единый компонент для всех типов узлов', 'info');
        
        this.recommendations.push('Добавить React.memo для оптимизации');
        this.recommendations.push('Создать единый универсальный компонент узла');
    }

    saveDetailedReport() {
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                criticalDifferencesFound: this.criticalDifferences.length,
                possibleCausesIdentified: this.possibleCauses.length,
                recommendationsGenerated: this.recommendations.length
            },
            criticalDifferences: this.criticalDifferences,
            possibleCauses: this.possibleCauses,
            recommendations: this.recommendations,
            conclusion: this.generateConclusion()
        };
        
        // Создаем папку results если её нет
        const resultsDir = 'test/results';
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }
        
        const reportPath = path.join(resultsDir, 'entry-point-flickering-analysis.json');
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        
        this.log(`\n📄 Детальный отчет сохранен: ${reportPath}`, 'success');
    }

    generateConclusion() {
        if (this.criticalDifferences.length === 0) {
            return 'Критичных различий не найдено. Проблема может быть в общей логике React Flow.';
        }
        
        const mainIssues = [];
        
        if (this.criticalDifferences.some(d => d.category.includes('handle'))) {
            mainIssues.push('условные handles');
        }
        
        if (this.criticalDifferences.some(d => d.details.includes('isEntryPoint'))) {
            mainIssues.push('специальная обработка isEntryPoint');
        }
        
        if (this.criticalDifferences.some(d => d.category.includes('CSS'))) {
            mainIssues.push('различия в CSS');
        }
        
        return `Основные проблемы: ${mainIssues.join(', ')}. ` +
               `Рекомендуется унификация обработки всех типов узлов.`;
    }
}

// Запуск анализа
async function runAnalysis() {
    const analysis = new EntryPointFlickeringAnalysis();
    const foundIssues = await analysis.analyze();
    
    if (foundIssues) {
        console.log('\n✅ Анализ завершен. Найдены критичные различия.');
        process.exit(0);
    } else {
        console.log('\n❌ Критичные различия не найдены. Требуется дополнительное исследование.');
        process.exit(1);
    }
}

if (require.main === module) {
    runAnalysis().catch(error => {
        console.error('Ошибка анализа:', error);
        process.exit(1);
    });
}

module.exports = { EntryPointFlickeringAnalysis };