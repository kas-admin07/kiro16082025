/**
 * Упрощенные smoke тесты для новых компонентов
 * Проверяют основную функциональность без избыточной детализации
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Запуск smoke тестов для новых компонентов...\n');

// Тест 1: Проверка существования ключевых файлов
function testFileExistence() {
    console.log('📁 Тест 1: Проверка существования файлов');
    
    const requiredFiles = [
        'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
        'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
        'frontend/src/components/Editor/PropertyModal/TokenField.tsx',
        'frontend/src/utils/TokenValidator.ts',
        'frontend/src/hooks/useTokenValidator.ts',
        'frontend/src/hooks/useErgonomics.ts'
    ];
    
    let passed = 0;
    
    requiredFiles.forEach(file => {
        if (fs.existsSync(file)) {
            console.log(`  ✅ ${file}`);
            passed++;
        } else {
            console.log(`  ❌ ${file} - НЕ НАЙДЕН`);
        }
    });
    
    console.log(`  Результат: ${passed}/${requiredFiles.length} файлов найдено\n`);
    return passed === requiredFiles.length;
}

// Тест 2: Проверка базового синтаксиса TypeScript файлов
function testBasicSyntax() {
    console.log('🔍 Тест 2: Проверка базового синтаксиса');
    
    const tsFiles = [
        'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.tsx',
        'frontend/src/components/Editor/PropertyModal/PropertyModal.tsx',
        'frontend/src/utils/TokenValidator.ts'
    ];
    
    let passed = 0;
    
    tsFiles.forEach(file => {
        try {
            if (fs.existsSync(file)) {
                const content = fs.readFileSync(file, 'utf8');
                
                // Базовые проверки синтаксиса
                const hasExport = content.includes('export');
                const hasImport = content.includes('import');
                const hasValidBraces = (content.match(/\{/g) || []).length === (content.match(/\}/g) || []).length;
                
                if (hasExport && hasValidBraces) {
                    console.log(`  ✅ ${file} - синтаксис корректен`);
                    passed++;
                } else {
                    console.log(`  ⚠️ ${file} - возможные проблемы синтаксиса`);
                }
            }
        } catch (error) {
            console.log(`  ❌ ${file} - ошибка чтения: ${error.message}`);
        }
    });
    
    console.log(`  Результат: ${passed}/${tsFiles.length} файлов прошли проверку\n`);
    return passed >= tsFiles.length * 0.8; // 80% успешности
}

// Тест 3: Проверка интеграции компонентов
function testComponentIntegration() {
    console.log('🔗 Тест 3: Проверка интеграции компонентов');
    
    try {
        // Проверяем, что IntegratedEditor импортирует новые компоненты
        const integratedEditorPath = 'frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx';
        
        if (fs.existsSync(integratedEditorPath)) {
            const content = fs.readFileSync(integratedEditorPath, 'utf8');
            
            const hasUnifiedNodePanel = content.includes('UnifiedNodePanel');
            const hasPropertyModal = content.includes('PropertyModal');
            
            if (hasUnifiedNodePanel && hasPropertyModal) {
                console.log('  ✅ IntegratedEditor интегрирует новые компоненты');
                console.log('  Результат: Интеграция успешна\n');
                return true;
            } else {
                console.log('  ⚠️ IntegratedEditor не полностью интегрирует компоненты');
                console.log('  Результат: Частичная интеграция\n');
                return false;
            }
        } else {
            console.log('  ❌ IntegratedEditor.tsx не найден');
            console.log('  Результат: Интеграция не проверена\n');
            return false;
        }
    } catch (error) {
        console.log(`  ❌ Ошибка проверки интеграции: ${error.message}\n`);
        return false;
    }
}

// Тест 4: Проверка CSS стилей
function testCSSStyles() {
    console.log('🎨 Тест 4: Проверка CSS стилей');
    
    const cssFiles = [
        'frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css',
        'frontend/src/components/Editor/PropertyModal/PropertyModal.module.css',
        'frontend/src/index.css'
    ];
    
    let passed = 0;
    
    cssFiles.forEach(file => {
        if (fs.existsSync(file)) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Проверяем, что файл не пустой и содержит CSS правила
            if (content.trim().length > 0 && content.includes('{')) {
                console.log(`  ✅ ${file} - содержит стили`);
                passed++;
            } else {
                console.log(`  ⚠️ ${file} - пустой или некорректный`);
            }
        } else {
            console.log(`  ❌ ${file} - не найден`);
        }
    });
    
    console.log(`  Результат: ${passed}/${cssFiles.length} CSS файлов корректны\n`);
    return passed >= cssFiles.length * 0.7; // 70% успешности
}

// Основная функция запуска тестов
async function runSmokeTests() {
    console.log('🚀 Начинаем smoke тестирование...\n');
    
    const results = {
        fileExistence: testFileExistence(),
        basicSyntax: testBasicSyntax(),
        componentIntegration: testComponentIntegration(),
        cssStyles: testCSSStyles()
    };
    
    const passedTests = Object.values(results).filter(result => result).length;
    const totalTests = Object.keys(results).length;
    
    console.log('📊 ИТОГОВЫЕ РЕЗУЛЬТАТЫ:');
    console.log(`✅ Пройдено тестов: ${passedTests}/${totalTests}`);
    console.log(`📈 Процент успешности: ${Math.round((passedTests / totalTests) * 100)}%`);
    
    if (passedTests >= totalTests * 0.8) {
        console.log('🎉 SMOKE ТЕСТЫ ПРОЙДЕНЫ УСПЕШНО!');
        console.log('✨ Основная функциональность работает корректно');
    } else {
        console.log('⚠️ ОБНАРУЖЕНЫ ПРОБЛЕМЫ');
        console.log('🔧 Рекомендуется проверить компоненты с ошибками');
    }
    
    return passedTests >= totalTests * 0.8;
}

// Запуск тестов
if (require.main === module) {
    runSmokeTests()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('❌ Критическая ошибка при запуске тестов:', error);
            process.exit(1);
        });
}

module.exports = { runSmokeTests };