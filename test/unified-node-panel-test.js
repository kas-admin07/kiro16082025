/**
 * Тест для UnifiedNodePanel
 * Проверяет основную функциональность унифицированной панели узлов
 */

const fs = require('fs');
const path = require('path');

class UnifiedNodePanelTest {
    constructor() {
        this.testResults = [];
        this.totalTests = 0;
        this.passedTests = 0;
    }

    log(message, type = 'info') {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${type.toUpperCase()}] ${message}`;
        console.log(logMessage);
    }

    assert(condition, message) {
        this.totalTests++;
        if (condition) {
            this.passedTests++;
            this.log(`✅ PASS: ${message}`, 'test');
            this.testResults.push({ test: message, status: 'PASS' });
        } else {
            this.log(`❌ FAIL: ${message}`, 'test');
            this.testResults.push({ test: message, status: 'FAIL' });
        }
    }

    // Проверка существования файлов компонента
    testComponentFiles() {
        this.log('Тестирование файлов компонента UnifiedNodePanel...', 'test');

        const basePath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel');
        
        const requiredFiles = [
            'UnifiedNodePanel.tsx',
            'UnifiedNodePanel.module.css',
            'NodeItem.tsx',
            'NodeItem.module.css',
            'types.ts',
            'nodeCategories.ts',
            'index.ts'
        ];

        requiredFiles.forEach(file => {
            const filePath = path.join(basePath, file);
            this.assert(
                fs.existsSync(filePath),
                `Файл ${file} существует`
            );
        });
    }

    // Проверка структуры типов
    testTypeDefinitions() {
        this.log('Тестирование определений типов...', 'test');

        try {
            const typesPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/types.ts');
            const typesContent = fs.readFileSync(typesPath, 'utf8');

            this.assert(
                typesContent.includes('interface NodeCategory'),
                'Интерфейс NodeCategory определен'
            );

            this.assert(
                typesContent.includes('interface NodeDefinition'),
                'Интерфейс NodeDefinition определен'
            );

            this.assert(
                typesContent.includes('interface UnifiedNodePanelProps'),
                'Интерфейс UnifiedNodePanelProps определен'
            );

            this.assert(
                typesContent.includes('interface NodeItemProps'),
                'Интерфейс NodeItemProps определен'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения файла типов: ${error.message}`);
        }
    }

    // Проверка категорий узлов
    testNodeCategories() {
        this.log('Тестирование категорий узлов...', 'test');

        try {
            const categoriesPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/nodeCategories.ts');
            const categoriesContent = fs.readFileSync(categoriesPath, 'utf8');

            // Проверка основных категорий
            const expectedCategories = [
                'triggers',
                'actions', 
                'conditions',
                'data',
                'integrations',
                'special'
            ];

            expectedCategories.forEach(category => {
                this.assert(
                    categoriesContent.includes(`id: '${category}'`),
                    `Категория ${category} определена`
                );
            });

            // Проверка наличия узлов
            const expectedNodes = [
                'start',
                'action-send-message',
                'condition-text-contains',
                'data-variable-set',
                'integration-http',
                'interactive-menu'
            ];

            expectedNodes.forEach(nodeType => {
                this.assert(
                    categoriesContent.includes(`type: '${nodeType}'`),
                    `Узел ${nodeType} определен`
                );
            });

        } catch (error) {
            this.assert(false, `Ошибка чтения файла категорий: ${error.message}`);
        }
    }

    // Проверка CSS стилей
    testCSSStyles() {
        this.log('Тестирование CSS стилей...', 'test');

        try {
            const cssPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/UnifiedNodePanel.module.css');
            const cssContent = fs.readFileSync(cssPath, 'utf8');

            // Проверка основных классов
            const expectedClasses = [
                '.unifiedPanel',
                '.header',
                '.searchSection',
                '.categoriesSection',
                '.nodesSection',
                '.collapsed'
            ];

            expectedClasses.forEach(className => {
                this.assert(
                    cssContent.includes(className),
                    `CSS класс ${className} определен`
                );
            });

            // Проверка адаптивности
            this.assert(
                cssContent.includes('@media (max-width: 768px)'),
                'Адаптивные стили для мобильных устройств определены'
            );

            // Проверка темной темы
            this.assert(
                cssContent.includes('@media (prefers-color-scheme: dark)'),
                'Стили для темной темы определены'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения CSS файла: ${error.message}`);
        }
    }

    // Проверка экспортов
    testExports() {
        this.log('Тестирование экспортов модуля...', 'test');

        try {
            const indexPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/index.ts');
            const indexContent = fs.readFileSync(indexPath, 'utf8');

            this.assert(
                indexContent.includes('export { default as UnifiedNodePanel }'),
                'UnifiedNodePanel экспортируется'
            );

            this.assert(
                indexContent.includes('export { default as NodeItem }'),
                'NodeItem экспортируется'
            );

            this.assert(
                indexContent.includes('export * from \'./types\''),
                'Типы экспортируются'
            );

            this.assert(
                indexContent.includes('export * from \'./nodeCategories\''),
                'Категории узлов экспортируются'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения индексного файла: ${error.message}`);
        }
    }

    // Проверка структуры данных узлов
    testNodeDataStructure() {
        this.log('Тестирование структуры данных узлов...', 'test');

        try {
            const categoriesPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/nodeCategories.ts');
            const categoriesContent = fs.readFileSync(categoriesPath, 'utf8');

            // Проверка обязательных полей для узлов
            const requiredNodeFields = [
                'type:',
                'name:',
                'description:',
                'category:',
                'icon:',
                'defaultData:',
                'tags:'
            ];

            requiredNodeFields.forEach(field => {
                this.assert(
                    categoriesContent.includes(field),
                    `Поле ${field} присутствует в определениях узлов`
                );
            });

            // Проверка наличия иконок для категорий
            const categoryIcons = ['⚡', '🎯', '🔀', '💾', '🔗', '⭐'];
            categoryIcons.forEach(icon => {
                this.assert(
                    categoriesContent.includes(`icon: '${icon}'`),
                    `Иконка ${icon} определена для категории`
                );
            });

        } catch (error) {
            this.assert(false, `Ошибка анализа структуры данных: ${error.message}`);
        }
    }

    // Запуск всех тестов
    async runAllTests() {
        this.log('🚀 Запуск тестов UnifiedNodePanel...', 'info');
        
        try {
            this.testComponentFiles();
            this.testTypeDefinitions();
            this.testNodeCategories();
            this.testCSSStyles();
            this.testExports();
            this.testNodeDataStructure();

            // Результаты
            this.log(`\n📊 Результаты тестирования:`, 'info');
            this.log(`Всего тестов: ${this.totalTests}`, 'info');
            this.log(`Пройдено: ${this.passedTests}`, 'info');
            this.log(`Провалено: ${this.totalTests - this.passedTests}`, 'info');
            this.log(`Успешность: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`, 'info');

            if (this.passedTests === this.totalTests) {
                this.log('🎉 Все тесты пройдены успешно!', 'info');
                return true;
            } else {
                this.log('❌ Некоторые тесты провалились', 'error');
                return false;
            }

        } catch (error) {
            this.log(`Критическая ошибка при выполнении тестов: ${error.message}`, 'error');
            return false;
        }
    }
}

// Запуск тестов если файл выполняется напрямую
if (require.main === module) {
    const test = new UnifiedNodePanelTest();
    test.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    });
}

module.exports = UnifiedNodePanelTest;