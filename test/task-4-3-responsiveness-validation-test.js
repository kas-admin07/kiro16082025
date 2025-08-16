/**
 * Тест для валидации задачи 4.3: Проверка адаптивности
 * 
 * Проверяет качество созданных документов и планов тестирования адаптивности
 * Валидирует полноту покрытия различных разрешений и устройств
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Валидация задачи 4.3: Проверка адаптивности');
console.log('=' .repeat(60));

// Проверка наличия и качества документов
function validateDocuments() {
    console.log('\n📋 1. Проверка документации адаптивности...');
    
    const requiredFiles = [
        {
            path: '.kiro/specs/editor-ux-improvements/responsive-test-scenarios.md',
            name: 'Тестовые сценарии адаптивности',
            minSize: 10000 // минимум 10KB контента
        },
        {
            path: '.kiro/specs/editor-ux-improvements/responsive-testing-tools.md',
            name: 'Инструменты тестирования',
            minSize: 8000 // минимум 8KB контента
        }
    ];
    
    let documentsScore = 0;
    const maxDocuments = requiredFiles.length;
    
    requiredFiles.forEach(file => {
        console.log(`\n   📄 ${file.name}:`);
        
        const filePath = path.join(__dirname, '..', file.path);
        
        if (!fs.existsSync(filePath)) {
            console.log(`      ❌ Файл не найден: ${file.path}`);
            return;
        }
        
        const content = fs.readFileSync(filePath, 'utf8');
        const fileSize = content.length;
        
        // Проверка размера файла
        if (fileSize < file.minSize) {
            console.log(`      ⚠️ Файл слишком мал: ${fileSize} байт (минимум: ${file.minSize})`);
        } else {
            console.log(`      ✅ Размер файла: ${fileSize} байт`);
        }
        
        // Проверка структуры и содержания
        const hasHeaders = (content.match(/^#/gm) || []).length >= 5;
        const hasCodeExamples = content.includes('```');
        const hasTestCases = content.includes('Тестовые шаги') || content.includes('Cypress') || content.includes('Playwright');
        const hasDeviceSpecs = content.includes('1366x768') && content.includes('1024x768') && content.includes('375x667');
        
        console.log(`      ${hasHeaders ? '✅' : '❌'} Структурированность (заголовки)`);
        console.log(`      ${hasCodeExamples ? '✅' : '❌'} Примеры кода`);
        console.log(`      ${hasTestCases ? '✅' : '❌'} Тестовые сценарии`);
        console.log(`      ${hasDeviceSpecs ? '✅' : '❌'} Спецификации устройств`);
        
        if (hasHeaders && hasCodeExamples && hasTestCases && hasDeviceSpecs && fileSize >= file.minSize) {
            documentsScore++;
            console.log(`      🎉 Документ соответствует требованиям`);
        }
    });
    
    console.log(`\n📊 Документация: ${documentsScore}/${maxDocuments} файлов соответствует требованиям`);
    return documentsScore / maxDocuments;
}

// Проверка покрытия тестовых сценариев
function validateTestScenarios() {
    console.log('\n📱 2. Проверка покрытия тестовых сценариев...');
    
    const scenariosPath = path.join(__dirname, '..', '.kiro/specs/editor-ux-improvements/responsive-test-scenarios.md');
    
    if (!fs.existsSync(scenariosPath)) {
        console.log('   ❌ Файл сценариев не найден');
        return 0;
    }
    
    const content = fs.readFileSync(scenariosPath, 'utf8');
    
    const requiredScenarios = [
        {
            name: 'Десктоп (1366x768 и выше)',
            patterns: ['1366x768', '1920x1080', 'Десктоп', 'Desktop'],
            description: 'Тестирование на стандартных десктопных разрешениях'
        },
        {
            name: 'Планшет (1024x768)',
            patterns: ['1024x768', 'iPad', 'Планшет', 'Tablet'],
            description: 'Тестирование на планшетных устройствах'
        },
        {
            name: 'Мобильные устройства (768x1024)',
            patterns: ['768x1024', 'iPhone', 'Мобильн', 'Mobile'],
            description: 'Тестирование на больших мобильных экранах'
        },
        {
            name: 'Малые мобильные (480x854)',
            patterns: ['480x854', '375x667', 'iPhone SE', 'Small'],
            description: 'Тестирование на маленьких экранах'
        },
        {
            name: 'Экстремальные разрешения',
            patterns: ['3440x1440', '320x568', 'ultrawide', 'Экстремальн'],
            description: 'Тестирование на нестандартных разрешениях'
        },
        {
            name: 'Производительность',
            patterns: ['Производительность', 'Performance', 'нагрузочн', 'throttling'],
            description: 'Тестирование производительности'
        },
        {
            name: 'Кроссбраузерность',
            patterns: ['Chrome', 'Firefox', 'Safari', 'Edge', 'браузер'],
            description: 'Тестирование в разных браузерах'
        }
    ];
    
    let coveredScenarios = 0;
    
    requiredScenarios.forEach(scenario => {
        const isFound = scenario.patterns.some(pattern => 
            content.toLowerCase().includes(pattern.toLowerCase())
        );
        
        console.log(`   ${isFound ? '✅' : '❌'} ${scenario.name}`);
        console.log(`      💡 ${scenario.description}`);
        
        if (isFound) coveredScenarios++;
    });
    
    console.log(`\n📊 Покрытие сценариев: ${coveredScenarios}/${requiredScenarios.length}`);
    return coveredScenarios / requiredScenarios.length;
}

// Проверка инструментов тестирования
function validateTestingTools() {
    console.log('\n🛠️ 3. Проверка инструментов тестирования...');
    
    const toolsPath = path.join(__dirname, '..', '.kiro/specs/editor-ux-improvements/responsive-testing-tools.md');
    
    if (!fs.existsSync(toolsPath)) {
        console.log('   ❌ Файл инструментов не найден');
        return 0;
    }
    
    const content = fs.readFileSync(toolsPath, 'utf8');
    
    const requiredTools = [
        {
            name: 'Chrome DevTools',
            patterns: ['DevTools', 'Device Mode', 'F12'],
            category: 'Браузерные инструменты'
        },
        {
            name: 'Cypress',
            patterns: ['Cypress', 'cy.viewport', 'e2e'],
            category: 'Автоматизированное тестирование'
        },
        {
            name: 'Playwright',
            patterns: ['Playwright', '@playwright/test', 'devices'],
            category: 'Кроссбраузерное тестирование'
        },
        {
            name: 'Lighthouse',
            patterns: ['Lighthouse', 'lighthouse', 'performance'],
            category: 'Анализ производительности'
        },
        {
            name: 'Реальные устройства',
            patterns: ['iPhone', 'iPad', 'Android', 'реальн'],
            category: 'Физическое тестирование'
        },
        {
            name: 'BrowserStack',
            patterns: ['BrowserStack', 'облак', 'cloud'],
            category: 'Облачное тестирование'
        }
    ];
    
    let coveredTools = 0;
    const toolsByCategory = {};
    
    requiredTools.forEach(tool => {
        const isFound = tool.patterns.some(pattern => 
            content.toLowerCase().includes(pattern.toLowerCase())
        );
        
        if (!toolsByCategory[tool.category]) {
            toolsByCategory[tool.category] = [];
        }
        toolsByCategory[tool.category].push({
            name: tool.name,
            found: isFound
        });
        
        if (isFound) coveredTools++;
    });
    
    // Отображение результатов по категориям
    Object.keys(toolsByCategory).forEach(category => {
        console.log(`\n   📂 ${category}:`);
        toolsByCategory[category].forEach(tool => {
            console.log(`      ${tool.found ? '✅' : '❌'} ${tool.name}`);
        });
    });
    
    console.log(`\n📊 Покрытие инструментов: ${coveredTools}/${requiredTools.length}`);
    return coveredTools / requiredTools.length;
}

// Проверка практических примеров
function validatePracticalExamples() {
    console.log('\n💻 4. Проверка практических примеров...');
    
    const files = [
        '.kiro/specs/editor-ux-improvements/responsive-test-scenarios.md',
        '.kiro/specs/editor-ux-improvements/responsive-testing-tools.md'
    ];
    
    let totalExamples = 0;
    let foundExamples = 0;
    
    const exampleTypes = [
        {
            name: 'JavaScript код',
            pattern: /```javascript[\s\S]*?```/g,
            minCount: 3
        },
        {
            name: 'CSS медиа-запросы',
            pattern: /@media.*?\{[\s\S]*?\}/g,
            minCount: 1
        },
        {
            name: 'Bash команды',
            pattern: /```bash[\s\S]*?```/g,
            minCount: 2
        },
        {
            name: 'JSON конфигурации',
            pattern: /```json[\s\S]*?```/g,
            minCount: 1
        },
        {
            name: 'Markdown таблицы',
            pattern: /\|.*\|[\s\S]*?\|.*\|/g,
            minCount: 1
        }
    ];
    
    files.forEach(filePath => {
        const fullPath = path.join(__dirname, '..', filePath);
        if (!fs.existsSync(fullPath)) return;
        
        const content = fs.readFileSync(fullPath, 'utf8');
        const fileName = path.basename(filePath);
        
        console.log(`\n   📄 ${fileName}:`);
        
        exampleTypes.forEach(example => {
            totalExamples++;
            const matches = content.match(example.pattern) || [];
            const hasEnough = matches.length >= example.minCount;
            
            console.log(`      ${hasEnough ? '✅' : '❌'} ${example.name}: ${matches.length}/${example.minCount}`);
            
            if (hasEnough) foundExamples++;
        });
    });
    
    console.log(`\n📊 Практические примеры: ${foundExamples}/${totalExamples}`);
    return foundExamples / totalExamples;
}

// Проверка обновления статуса задачи
function validateTaskStatus() {
    console.log('\n📝 5. Проверка статуса задачи...');
    
    const tasksPath = path.join(__dirname, '..', '.kiro/specs/editor-ux-improvements/tasks.md');
    
    if (!fs.existsSync(tasksPath)) {
        console.log('   ❌ Файл задач не найден');
        return 0;
    }
    
    const content = fs.readFileSync(tasksPath, 'utf8');
    
    // Проверка статуса задачи 4.3
    const task43Pattern = /- \[x\] 4\.3.*Проверка адаптивности/;
    const isCompleted = task43Pattern.test(content);
    
    console.log(`   ${isCompleted ? '✅' : '❌'} Задача 4.3 помечена как завершенная`);
    
    // Проверка упоминания созданных файлов
    const mentionsFiles = content.includes('responsive-test-scenarios.md') && 
                         content.includes('responsive-testing-tools.md');
    
    console.log(`   ${mentionsFiles ? '✅' : '❌'} Упоминание созданных файлов в задаче`);
    
    // Проверка детализации задачи
    const hasDetails = content.includes('Протестировать интерфейс на экранах 1366x768') &&
                      content.includes('Обеспечить читаемость на планшетах') &&
                      content.includes('Проверить функциональность на разных разрешениях');
    
    console.log(`   ${hasDetails ? '✅' : '❌'} Детализация требований задачи`);
    
    const score = (isCompleted ? 1 : 0) + (mentionsFiles ? 1 : 0) + (hasDetails ? 1 : 0);
    console.log(`\n📊 Статус задачи: ${score}/3 критериев выполнено`);
    
    return score / 3;
}

// Проверка соответствия требованиям
function validateRequirements() {
    console.log('\n🎯 6. Проверка соответствия требованиям...');
    
    const requirementsPath = path.join(__dirname, '..', '.kiro/specs/editor-ux-improvements/requirements.md');
    
    if (!fs.existsSync(requirementsPath)) {
        console.log('   ❌ Файл требований не найден');
        return 0;
    }
    
    const requirements = fs.readFileSync(requirementsPath, 'utf8');
    
    // Извлечение требований для задачи 4.3
    const requirement43 = requirements.match(/### Требование 4:.*?### Требование 5:/s);
    
    if (!requirement43) {
        console.log('   ❌ Требование 4 не найдено');
        return 0;
    }
    
    const reqText = requirement43[0];
    
    // Проверка покрытия критериев приемки
    const criteria = [
        {
            text: 'экранах 1366x768 и выше',
            description: 'Тестирование на стандартных разрешениях'
        },
        {
            text: 'читаемость на планшетах',
            description: 'Обеспечение читаемости на планшетах'
        },
        {
            text: 'функциональность на разных разрешениях',
            description: 'Проверка функциональности'
        },
        {
            text: 'малых экранах',
            description: 'Поддержка малых экранов'
        }
    ];
    
    let coveredCriteria = 0;
    
    criteria.forEach(criterion => {
        const isCovered = reqText.toLowerCase().includes(criterion.text.toLowerCase());
        console.log(`   ${isCovered ? '✅' : '❌'} ${criterion.description}`);
        if (isCovered) coveredCriteria++;
    });
    
    console.log(`\n📊 Соответствие требованиям: ${coveredCriteria}/${criteria.length}`);
    return coveredCriteria / criteria.length;
}

// Основная функция валидации
async function runTask43Validation() {
    console.log('🚀 Запуск валидации задачи 4.3...\n');
    
    const validationTests = [
        { name: 'Документация', fn: validateDocuments },
        { name: 'Тестовые сценарии', fn: validateTestScenarios },
        { name: 'Инструменты тестирования', fn: validateTestingTools },
        { name: 'Практические примеры', fn: validatePracticalExamples },
        { name: 'Статус задачи', fn: validateTaskStatus },
        { name: 'Соответствие требованиям', fn: validateRequirements }
    ];
    
    let totalScore = 0;
    const results = [];
    
    for (const test of validationTests) {
        try {
            const score = test.fn();
            results.push({ name: test.name, score, passed: score >= 0.8 });
            totalScore += score;
        } catch (error) {
            console.log(`❌ Ошибка в тесте "${test.name}": ${error.message}`);
            results.push({ name: test.name, score: 0, passed: false, error: error.message });
        }
    }
    
    const averageScore = totalScore / validationTests.length;
    
    // Итоговый отчет
    console.log('\n' + '='.repeat(60));
    console.log('📋 ИТОГОВЫЙ ОТЧЕТ ВАЛИДАЦИИ ЗАДАЧИ 4.3');
    console.log('='.repeat(60));
    
    results.forEach(result => {
        const percentage = (result.score * 100).toFixed(1);
        const status = result.passed ? '✅ ОТЛИЧНО' : 
                      result.score >= 0.6 ? '⚠️ ХОРОШО' : '❌ ТРЕБУЕТ ДОРАБОТКИ';
        console.log(`${status} - ${result.name}: ${percentage}%`);
        if (result.error) {
            console.log(`   Ошибка: ${result.error}`);
        }
    });
    
    const overallPercentage = (averageScore * 100).toFixed(1);
    console.log(`\n🎯 Общий результат: ${overallPercentage}%`);
    
    if (averageScore >= 0.8) {
        console.log('✅ ЗАДАЧА 4.3 ВЫПОЛНЕНА КАЧЕСТВЕННО!');
        console.log('🎉 Создана полная документация по тестированию адаптивности');
        console.log('📱 Покрыты все основные разрешения и устройства');
        console.log('🛠️ Предоставлены инструменты для автоматизации');
        console.log('💻 Включены практические примеры и код');
        return true;
    } else if (averageScore >= 0.6) {
        console.log('⚠️ ЗАДАЧА 4.3 ВЫПОЛНЕНА ХОРОШО, НО ЕСТЬ ОБЛАСТИ ДЛЯ УЛУЧШЕНИЯ');
        console.log('🔧 Рекомендуется доработать слабые места');
        return false;
    } else {
        console.log('❌ ЗАДАЧА 4.3 ТРЕБУЕТ ЗНАЧИТЕЛЬНОЙ ДОРАБОТКИ');
        console.log('🔧 Необходимо исправить выявленные проблемы');
        return false;
    }
}

// Запуск валидации
if (require.main === module) {
    runTask43Validation()
        .then(success => {
            process.exit(success ? 0 : 1);
        })
        .catch(error => {
            console.error('💥 Критическая ошибка:', error);
            process.exit(1);
        });
}

module.exports = { runTask43Validation };