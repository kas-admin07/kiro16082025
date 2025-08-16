/**
 * Финальная проверка исправления проблемы мигания узлов
 * Проверяет что все узлы имеют одинаковую стабильную структуру
 */

const fs = require('fs');

class FlickeringFixVerification {
    constructor() {
        this.issues = [];
        this.fixes = [];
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

    async verify() {
        this.log('🔍 ФИНАЛЬНАЯ ПРОВЕРКА ИСПРАВЛЕНИЯ МИГАНИЯ УЗЛОВ', 'info');
        this.log('=' * 70, 'info');

        // 1. Проверяем унификацию handles
        await this.verifyHandlesUnification();
        
        // 2. Проверяем унификацию CSS стилей
        await this.verifyCSSUnification();
        
        // 3. Проверяем устранение условной логики
        await this.verifyConditionalLogicRemoval();
        
        // 4. Проверяем структурную стабильность
        await this.verifyStructuralStability();

        this.generateVerificationReport();
    }

    async verifyHandlesUnification() {
        this.log('\n🔌 1. ПРОВЕРКА УНИФИКАЦИИ HANDLES', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        if (!fs.existsSync(nodePath)) {
            this.addIssue('ImprovedNode.tsx не найден');
            return;
        }
        
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Проверяем что условные handles убраны
        const conditionalHandles = content.match(/\{!adaptedData\.isEntryPoint\s*&&[\s\S]*?Handle[\s\S]*?\}/g);
        if (conditionalHandles) {
            this.addIssue('Найдены условные handles - не исправлено');
            this.log('  ❌ Условные handles все еще присутствуют', 'error');
        } else {
            this.addFix('Условные handles убраны');
            this.log('  ✅ Условные handles успешно убраны', 'success');
        }
        
        // Проверяем что все handles теперь безусловные с visibility через useMemo
        const visibilityHandles = content.match(/visibility:\s*adaptedData\.isEntryPoint\s*\?\s*['"']hidden['"']\s*as\s*const\s*:\s*['"']visible['"']\s*as\s*const/);
        if (visibilityHandles) {
            this.addFix('Handles унифицированы через visibility');
            this.log('  ✅ Handles унифицированы через CSS visibility', 'success');
        } else {
            // Проверяем альтернативный синтаксис
            const altVisibility = content.match(/targetHandleStyle.*visibility/s);
            if (altVisibility) {
                this.addFix('Handles унифицированы через visibility (useMemo)');
                this.log('  ✅ Handles унифицированы через CSS visibility (useMemo)', 'success');
            } else {
                this.addIssue('Handles не унифицированы через visibility');
                this.log('  ❌ Handles не унифицированы', 'error');
            }
        }
        
        // Проверяем pointerEvents
        const pointerEvents = content.match(/pointerEvents:\s*adaptedData\.isEntryPoint\s*\?\s*['"']none['"']\s*as\s*const\s*:\s*['"']auto['"']\s*as\s*const/);
        if (pointerEvents) {
            this.addFix('pointerEvents настроены для entry-point');
            this.log('  ✅ pointerEvents правильно настроены', 'success');
        } else {
            // Проверяем альтернативный синтаксис
            const altPointerEvents = content.match(/targetHandleStyle.*pointerEvents/s);
            if (altPointerEvents) {
                this.addFix('pointerEvents настроены для entry-point (useMemo)');
                this.log('  ✅ pointerEvents правильно настроены (useMemo)', 'success');
            } else {
                this.addIssue('pointerEvents не настроены');
                this.log('  ⚠️ pointerEvents не настроены', 'warning');
            }
        }
    }

    async verifyCSSUnification() {
        this.log('\n🎨 2. ПРОВЕРКА УНИФИКАЦИИ CSS СТИЛЕЙ', 'info');
        
        const cssPath = 'frontend/src/components/Editor/CustomNodes/ImprovedNodes.module.css';
        if (!fs.existsSync(cssPath)) {
            this.addIssue('CSS файл не найден');
            return;
        }
        
        const content = fs.readFileSync(cssPath, 'utf8');
        
        // Проверяем что entryPointNode теперь наследует от improvedNode
        const inheritancePattern = /\.improvedNode\.entryPointNode/;
        if (inheritancePattern.test(content)) {
            this.addFix('entryPointNode наследует от improvedNode');
            this.log('  ✅ CSS наследование настроено правильно', 'success');
        } else {
            this.addIssue('entryPointNode не наследует от improvedNode');
            this.log('  ❌ CSS наследование не настроено', 'error');
        }
        
        // Проверяем что базовые свойства присутствуют
        const baseProperties = [
            'border-radius', 'min-width', 'max-width', 
            'box-shadow', 'transition', 'position', 'cursor'
        ];
        
        let missingProperties = [];
        baseProperties.forEach(prop => {
            // Проверяем что свойство есть в improvedNode
            const propRegex = new RegExp(`${prop.replace('-', '\\-')}:`);
            if (!propRegex.test(content)) {
                missingProperties.push(prop);
            }
        });
        
        if (missingProperties.length === 0) {
            this.addFix('Все базовые CSS свойства присутствуют');
            this.log('  ✅ Все базовые CSS свойства на месте', 'success');
        } else {
            this.addIssue(`Отсутствуют CSS свойства: ${missingProperties.join(', ')}`);
            this.log(`  ❌ Отсутствуют: ${missingProperties.join(', ')}`, 'error');
        }
        
        // Проверяем line-clamp исправление
        if (content.includes('line-clamp: 2')) {
            this.addFix('CSS предупреждение line-clamp исправлено');
            this.log('  ✅ line-clamp предупреждение исправлено', 'success');
        } else {
            this.addIssue('line-clamp предупреждение не исправлено');
            this.log('  ⚠️ line-clamp предупреждение остается', 'warning');
        }
    }

    async verifyConditionalLogicRemoval() {
        this.log('\n🔄 3. ПРОВЕРКА УСТРАНЕНИЯ УСЛОВНОЙ ЛОГИКИ', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Проверяем что getNodeClass использует базовый класс
        const getNodeClassMatch = content.match(/const baseClass = ([^;]+);/);
        if (getNodeClassMatch) {
            const baseClassLogic = getNodeClassMatch[1];
            
            if (baseClassLogic.includes('styles.improvedNode') && !baseClassLogic.includes('?')) {
                this.addFix('Базовый класс унифицирован');
                this.log('  ✅ Базовый класс всегда improvedNode', 'success');
            } else {
                this.addIssue('Базовый класс все еще условный');
                this.log('  ❌ Базовый класс все еще условный', 'error');
            }
        }
        
        // Проверяем что entryPointClass добавляется отдельно
        const entryPointClassMatch = content.match(/entryPointClass.*adaptedData\.isEntryPoint/);
        if (entryPointClassMatch) {
            this.addFix('entryPointClass добавляется как модификатор');
            this.log('  ✅ entryPointClass правильно добавляется', 'success');
        } else {
            this.addIssue('entryPointClass не найден');
            this.log('  ❌ entryPointClass не найден', 'error');
        }
    }

    async verifyStructuralStability() {
        this.log('\n🏗️ 4. ПРОВЕРКА СТРУКТУРНОЙ СТАБИЛЬНОСТИ', 'info');
        
        const nodePath = 'frontend/src/components/Editor/CustomNodes/ImprovedNode.tsx';
        const content = fs.readFileSync(nodePath, 'utf8');
        
        // Подсчитываем количество Handle элементов
        const handleMatches = content.match(/<Handle[\s\S]*?\/>/g) || [];
        this.log(`  📊 Найдено Handle элементов: ${handleMatches.length}`, 'info');
        
        // Проверяем что все Handle безусловные
        let conditionalHandles = 0;
        let unconditionalHandles = 0;
        
        handleMatches.forEach(handle => {
            // Проверяем что handle использует visibility вместо условного рендеринга
            if (handle.includes('visibility:') && (handle.includes('adaptedData.isEntryPoint') || handle.includes('adaptedData.category'))) {
                unconditionalHandles++;
            } else if (handle.includes('{') && handle.includes('&&')) {
                // Это старый условный рендеринг
                conditionalHandles++;
            } else {
                // Обычный безусловный handle
                unconditionalHandles++;
            }
        });
        
        this.log(`  📊 Условных handles: ${conditionalHandles}`, conditionalHandles > 0 ? 'error' : 'success');
        this.log(`  📊 Безусловных handles: ${unconditionalHandles}`, 'info');
        
        if (conditionalHandles === 0) {
            this.addFix('Все handles безусловные');
            this.log('  ✅ Структура DOM стабилизирована', 'success');
        } else {
            this.addIssue(`Остались условные handles: ${conditionalHandles}`);
            this.log('  ❌ Структура DOM нестабильна', 'error');
        }
        
        // Проверяем мемоизацию
        if (content.includes('React.memo')) {
            this.addFix('Компонент мемоизирован');
            this.log('  ✅ React.memo присутствует', 'success');
        } else {
            this.addIssue('Компонент не мемоизирован');
            this.log('  ❌ React.memo отсутствует', 'error');
        }
    }

    addIssue(issue) {
        this.issues.push(issue);
    }

    addFix(fix) {
        this.fixes.push(fix);
    }

    generateVerificationReport() {
        this.log('\n📋 ИТОГОВЫЙ ОТЧЕТ ПРОВЕРКИ', 'info');
        this.log('=' * 70, 'info');
        
        this.log(`\n✅ ИСПРАВЛЕНИЙ ПРИМЕНЕНО: ${this.fixes.length}`, 'success');
        if (this.fixes.length > 0) {
            this.fixes.forEach((fix, index) => {
                this.log(`${index + 1}. ${fix}`, 'success');
            });
        }
        
        this.log(`\n❌ ПРОБЛЕМ ОСТАЛОСЬ: ${this.issues.length}`, this.issues.length > 0 ? 'error' : 'success');
        if (this.issues.length > 0) {
            this.issues.forEach((issue, index) => {
                this.log(`${index + 1}. ${issue}`, 'error');
            });
        }
        
        // Общая оценка
        const totalChecks = this.fixes.length + this.issues.length;
        const successRate = totalChecks > 0 ? Math.round((this.fixes.length / totalChecks) * 100) : 0;
        
        this.log(`\n📊 УСПЕШНОСТЬ ИСПРАВЛЕНИЯ: ${successRate}%`, successRate >= 80 ? 'success' : 'warning');
        
        if (this.issues.length === 0) {
            this.log('\n🎉 ВСЕ ИСПРАВЛЕНИЯ ПРИМЕНЕНЫ УСПЕШНО!', 'success');
            this.log('Проблема мигания узлов должна быть решена.', 'success');
        } else {
            this.log('\n⚠️ ТРЕБУЮТСЯ ДОПОЛНИТЕЛЬНЫЕ ИСПРАВЛЕНИЯ', 'warning');
            this.log('Некоторые проблемы остались нерешенными.', 'warning');
        }
        
        return this.issues.length === 0;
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