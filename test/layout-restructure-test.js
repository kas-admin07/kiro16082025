/**
 * Тест для реструктуризации layout редактора
 * Проверяет обновленную компоновку без правой панели
 */

const fs = require('fs');
const path = require('path');

class LayoutRestructureTest {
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

    // Проверка обновленного CSS layout
    testCSSLayout() {
        this.log('Тестирование обновленного CSS layout...', 'test');

        try {
            const cssPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css');
            const cssContent = fs.readFileSync(cssPath, 'utf8');

            // Проверка новой grid структуры
            this.assert(
                cssContent.includes('grid-template-columns: 280px 1fr'),
                'Grid columns обновлены на 280px 1fr (без правой панели)'
            );

            this.assert(
                cssContent.includes('"unified-panel flow"'),
                'Grid areas обновлены для unified-panel'
            );

            this.assert(
                !cssContent.includes('"library flow property"'),
                'Старая grid area с property панелью удалена'
            );

            // Проверка новых классов
            this.assert(
                cssContent.includes('.unifiedPanel'),
                'CSS класс .unifiedPanel добавлен'
            );

            this.assert(
                cssContent.includes('grid-area: unified-panel'),
                'Grid area unified-panel определена'
            );

            // Проверка удаления старых классов
            this.assert(
                !cssContent.includes('grid-area: property'),
                'Старая grid area property удалена'
            );

            // Проверка адаптивности
            this.assert(
                cssContent.includes('grid-template-columns: 260px 1fr'),
                'Адаптивные стили для планшетов обновлены'
            );

            this.assert(
                cssContent.includes('grid-template-columns: 1fr'),
                'Адаптивные стили для мобильных устройств обновлены'
            );

            // Проверка темной темы
            this.assert(
                cssContent.includes('.unifiedPanel,') && cssContent.includes('background: #374151'),
                'Стили темной темы для unified panel добавлены'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения CSS файла: ${error.message}`);
        }
    }

    // Проверка обновленного IntegratedEditor
    testIntegratedEditorUpdates() {
        this.log('Тестирование обновлений IntegratedEditor...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            // Проверка импорта UnifiedNodePanel
            this.assert(
                editorContent.includes('import { UnifiedNodePanel }'),
                'UnifiedNodePanel импортируется'
            );

            this.assert(
                !editorContent.includes('import NodeLibrary from'),
                'Старый импорт NodeLibrary удален'
            );

            // Проверка использования UnifiedNodePanel
            this.assert(
                editorContent.includes('<UnifiedNodePanel'),
                'UnifiedNodePanel используется в JSX'
            );

            this.assert(
                editorContent.includes('className={styles.unifiedPanel}'),
                'Правильный CSS класс для unified panel'
            );

            // Проверка удаления PropertyPanel
            this.assert(
                !editorContent.includes('<PropertyPanel'),
                'PropertyPanel удален из JSX'
            );

            this.assert(
                !editorContent.includes('className={styles.propertyPanel}'),
                'CSS класс propertyPanel удален'
            );

            // Проверка комментариев
            this.assert(
                editorContent.includes('Унифицированная панель узлов'),
                'Комментарий для унифицированной панели добавлен'
            );

            this.assert(
                editorContent.includes('модальным окном в следующих задачах'),
                'Комментарий о модальном окне добавлен'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения файла IntegratedEditor: ${error.message}`);
        }
    }

    // Проверка структуры grid areas
    testGridStructure() {
        this.log('Тестирование структуры grid areas...', 'test');

        try {
            const cssPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css');
            const cssContent = fs.readFileSync(cssPath, 'utf8');

            // Проверка основной структуры
            const gridAreasMatch = cssContent.match(/grid-template-areas:\s*"([^"]+)"\s*"([^"]+)"\s*"([^"]+)"/);
            
            if (gridAreasMatch) {
                const [, row1, row2, row3] = gridAreasMatch;
                
                this.assert(
                    row1.includes('status status'),
                    'Первая строка grid: status занимает всю ширину'
                );

                this.assert(
                    row2.includes('unified-panel flow'),
                    'Вторая строка grid: unified-panel и flow'
                );

                this.assert(
                    row3.includes('controls controls'),
                    'Третья строка grid: controls занимает всю ширину'
                );
            } else {
                this.assert(false, 'Grid template areas не найдены');
            }

            // Проверка мобильной версии
            const mobileGridMatch = cssContent.match(/@media \(max-width: 768px\)[^}]*grid-template-areas:\s*"([^"]+)"\s*"([^"]+)"\s*"([^"]+)"\s*"([^"]+)"/);
            
            if (mobileGridMatch) {
                const [, row1, row2, row3, row4] = mobileGridMatch;
                
                this.assert(
                    row1.includes('status') && row2.includes('unified-panel') && row3.includes('flow') && row4.includes('controls'),
                    'Мобильная версия: вертикальное расположение элементов'
                );
            }

        } catch (error) {
            this.assert(false, `Ошибка анализа grid структуры: ${error.message}`);
        }
    }

    // Проверка адаптивности
    testResponsiveness() {
        this.log('Тестирование адаптивности layout...', 'test');

        try {
            const cssPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css');
            const cssContent = fs.readFileSync(cssPath, 'utf8');

            // Проверка breakpoints
            this.assert(
                cssContent.includes('@media (max-width: 1024px)'),
                'Breakpoint для планшетов определен'
            );

            this.assert(
                cssContent.includes('@media (max-width: 768px)'),
                'Breakpoint для мобильных устройств определен'
            );

            // Проверка изменений для планшетов
            const tabletSection = cssContent.match(/@media \(max-width: 1024px\)[^}]*{([^}]+)}/);
            if (tabletSection) {
                this.assert(
                    tabletSection[1].includes('grid-template-columns: 260px 1fr'),
                    'Планшеты: уменьшенная ширина панели (260px)'
                );
            }

            // Проверка изменений для мобильных
            const mobileSection = cssContent.match(/@media \(max-width: 768px\)[^}]*{([^}]+)}/);
            if (mobileSection) {
                this.assert(
                    mobileSection[1].includes('grid-template-columns: 1fr'),
                    'Мобильные: одна колонка'
                );
            }

            // Проверка ограничения высоты панели на мобильных
            this.assert(
                cssContent.includes('max-height: 200px'),
                'Ограничение высоты unified panel на мобильных'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки адаптивности: ${error.message}`);
        }
    }

    // Проверка темной темы
    testDarkTheme() {
        this.log('Тестирование поддержки темной темы...', 'test');

        try {
            const cssPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.module.css');
            const cssContent = fs.readFileSync(cssPath, 'utf8');

            // Проверка медиа-запроса для темной темы
            this.assert(
                cssContent.includes('@media (prefers-color-scheme: dark)'),
                'Медиа-запрос для темной темы определен'
            );

            // Проверка стилей для новых элементов
            const darkThemeStart = cssContent.indexOf('@media (prefers-color-scheme: dark)');
            const darkThemeEnd = cssContent.indexOf('}', cssContent.lastIndexOf('}', cssContent.length));
            
            if (darkThemeStart !== -1) {
                const darkThemeSection = cssContent.substring(darkThemeStart, darkThemeEnd);
                
                this.assert(
                    darkThemeSection.includes('.unifiedPanel'),
                    'Стили темной темы для unified panel определены'
                );

                this.assert(
                    darkThemeSection.includes('background: #374151'),
                    'Правильный цвет фона для темной темы'
                );

                this.assert(
                    darkThemeSection.includes('border-color: #4b5563'),
                    'Правильный цвет границ для темной темы'
                );
            } else {
                this.assert(false, 'Секция темной темы не найдена');
            }

        } catch (error) {
            this.assert(false, `Ошибка проверки темной темы: ${error.message}`);
        }
    }

    // Проверка совместимости с существующими компонентами
    testComponentCompatibility() {
        this.log('Тестирование совместимости компонентов...', 'test');

        try {
            // Проверка существования UnifiedNodePanel
            const unifiedPanelPath = path.join(__dirname, '../frontend/src/components/Editor/UnifiedNodePanel/index.ts');
            this.assert(
                fs.existsSync(unifiedPanelPath),
                'UnifiedNodePanel компонент существует'
            );

            // Проверка экспорта UnifiedNodePanel
            const unifiedPanelContent = fs.readFileSync(unifiedPanelPath, 'utf8');
            this.assert(
                unifiedPanelContent.includes('export { default as UnifiedNodePanel }'),
                'UnifiedNodePanel правильно экспортируется'
            );

            // Проверка что старые компоненты все еще существуют (для обратной совместимости)
            const nodeLibraryPath = path.join(__dirname, '../frontend/src/components/Editor/NodeLibrary/NodeLibrary.tsx');
            this.assert(
                fs.existsSync(nodeLibraryPath),
                'NodeLibrary все еще существует для обратной совместимости'
            );

            const propertyPanelPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyPanel/PropertyPanel.tsx');
            this.assert(
                fs.existsSync(propertyPanelPath),
                'PropertyPanel все еще существует для будущего модального окна'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки совместимости: ${error.message}`);
        }
    }

    // Запуск всех тестов
    async runAllTests() {
        this.log('🚀 Запуск тестов реструктуризации layout...', 'info');
        
        try {
            this.testCSSLayout();
            this.testIntegratedEditorUpdates();
            this.testGridStructure();
            this.testResponsiveness();
            this.testDarkTheme();
            this.testComponentCompatibility();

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
    const test = new LayoutRestructureTest();
    test.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    });
}

module.exports = LayoutRestructureTest;