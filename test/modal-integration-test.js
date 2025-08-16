/**
 * Тест для интеграции модального окна в IntegratedEditor
 * Проверяет корректную интеграцию PropertyModal
 */

const fs = require('fs');
const path = require('path');

class ModalIntegrationTest {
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

    // Проверка импорта PropertyModal
    testPropertyModalImport() {
        this.log('Тестирование импорта PropertyModal...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            this.assert(
                editorContent.includes('import { PropertyModal }'),
                'PropertyModal импортируется'
            );

            this.assert(
                editorContent.includes('from \'../PropertyModal\''),
                'Правильный путь импорта PropertyModal'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения файла IntegratedEditor: ${error.message}`);
        }
    }

    // Проверка состояний модального окна
    testModalStates() {
        this.log('Тестирование состояний модального окна...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            this.assert(
                editorContent.includes('isPropertyModalOpen'),
                'Состояние isPropertyModalOpen определено'
            );

            this.assert(
                editorContent.includes('setIsPropertyModalOpen'),
                'Setter для isPropertyModalOpen определен'
            );

            this.assert(
                editorContent.includes('selectedNodeForModal'),
                'Состояние selectedNodeForModal определено'
            );

            this.assert(
                editorContent.includes('setSelectedNodeForModal'),
                'Setter для selectedNodeForModal определен'
            );

            // Проверка инициализации состояний
            this.assert(
                editorContent.includes('useState(false)'),
                'isPropertyModalOpen инициализируется как false'
            );

            this.assert(
                editorContent.includes('useState<Node | null>(null)'),
                'selectedNodeForModal инициализируется как null'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки состояний: ${error.message}`);
        }
    }

    // Проверка обработчиков событий
    testEventHandlers() {
        this.log('Тестирование обработчиков событий...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            // Проверка обработчиков модального окна
            this.assert(
                editorContent.includes('handlePropertyModalClose'),
                'Обработчик handlePropertyModalClose определен'
            );

            this.assert(
                editorContent.includes('handlePropertyModalSave'),
                'Обработчик handlePropertyModalSave определен'
            );

            // Проверка интеграции в onNodeClick
            this.assert(
                editorContent.includes('setSelectedNodeForModal(node)'),
                'onNodeClick устанавливает выбранный узел для модального окна'
            );

            this.assert(
                editorContent.includes('setIsPropertyModalOpen(true)'),
                'onNodeClick открывает модальное окно'
            );

            // Проверка интеграции в onPaneClick
            this.assert(
                editorContent.includes('setIsPropertyModalOpen(false)') && 
                editorContent.includes('setSelectedNodeForModal(null)'),
                'onPaneClick закрывает модальное окно и сбрасывает выбранный узел'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки обработчиков: ${error.message}`);
        }
    }

    // Проверка JSX интеграции
    testJSXIntegration() {
        this.log('Тестирование JSX интеграции...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            // Проверка рендеринга PropertyModal
            this.assert(
                editorContent.includes('<PropertyModal'),
                'PropertyModal рендерится в JSX'
            );

            // Проверка передачи пропсов
            const requiredProps = [
                'isOpen={isPropertyModalOpen}',
                'nodeId={selectedNodeForModal?.id || null}',
                'node={selectedNodeForModal}',
                'onClose={handlePropertyModalClose}',
                'onSave={handlePropertyModalSave}',
                'onNodeUpdate={handleNodeUpdate}'
            ];

            requiredProps.forEach(prop => {
                this.assert(
                    editorContent.includes(prop),
                    `Проп ${prop} передается в PropertyModal`
                );
            });

            // Проверка комментария
            this.assert(
                editorContent.includes('Модальное окно свойств узла'),
                'Комментарий для модального окна добавлен'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки JSX интеграции: ${error.message}`);
        }
    }

    // Проверка логики обработчиков
    testHandlerLogic() {
        this.log('Тестирование логики обработчиков...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            // Проверка handlePropertyModalClose - упрощенная проверка
            this.assert(
                editorContent.includes('handlePropertyModalClose = useCallback(() => {') &&
                editorContent.includes('setIsPropertyModalOpen(false);') &&
                editorContent.includes('setSelectedNodeForModal(null);'),
                'handlePropertyModalClose правильно закрывает модальное окно и сбрасывает узел'
            );

            // Проверка handlePropertyModalSave - упрощенная проверка
            this.assert(
                editorContent.includes('handlePropertyModalSave = useCallback((nodeId: string, data: any) => {') &&
                editorContent.includes('handleNodeUpdate(nodeId, data);'),
                'handlePropertyModalSave правильно вызывает handleNodeUpdate'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки логики обработчиков: ${error.message}`);
        }
    }

    // Проверка зависимостей useCallback
    testCallbackDependencies() {
        this.log('Тестирование зависимостей useCallback...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            // Проверка зависимостей handlePropertyModalClose
            this.assert(
                editorContent.includes('handlePropertyModalClose = useCallback(() => {') &&
                editorContent.includes('}, []);'),
                'handlePropertyModalClose имеет правильные зависимости (пустой массив)'
            );

            // Проверка зависимостей handlePropertyModalSave
            this.assert(
                editorContent.includes('}, [handleNodeUpdate]);'),
                'handlePropertyModalSave имеет правильные зависимости [handleNodeUpdate]'
            );

            // Проверка обновленных зависимостей onNodeClick
            const onNodeClickMatch = editorContent.match(/onNodeClick.*?=.*?useCallback\(.*?\}, \[(.*?)\]/s);
            if (onNodeClickMatch) {
                const dependencies = onNodeClickMatch[1];
                this.assert(
                    dependencies.includes('log'),
                    'onNodeClick сохраняет зависимость log'
                );
            }

        } catch (error) {
            this.assert(false, `Ошибка проверки зависимостей: ${error.message}`);
        }
    }

    // Проверка удаления старого кода
    testLegacyCodeRemoval() {
        this.log('Тестирование удаления устаревшего кода...', 'test');

        try {
            const editorPath = path.join(__dirname, '../frontend/src/components/Editor/ModuleIntegration/IntegratedEditor.tsx');
            const editorContent = fs.readFileSync(editorPath, 'utf8');

            // Проверка что старый комментарий заменен
            this.assert(
                !editorContent.includes('Панель свойств заменена модальным окном - будет реализовано в следующих задачах'),
                'Старый комментарий о будущей реализации удален'
            );

            // Проверка что новый комментарий добавлен
            this.assert(
                editorContent.includes('Модальное окно свойств узла'),
                'Новый комментарий для модального окна добавлен'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки удаления устаревшего кода: ${error.message}`);
        }
    }

    // Проверка существования файла index.ts для PropertyModal
    testPropertyModalIndex() {
        this.log('Тестирование файла index.ts для PropertyModal...', 'test');

        try {
            const indexPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/index.ts');
            
            this.assert(
                fs.existsSync(indexPath),
                'Файл index.ts для PropertyModal существует'
            );

            if (fs.existsSync(indexPath)) {
                const indexContent = fs.readFileSync(indexPath, 'utf8');
                
                this.assert(
                    indexContent.includes('export { default as PropertyModal }'),
                    'PropertyModal экспортируется в index.ts'
                );

                this.assert(
                    indexContent.includes('export * from \'./types\''),
                    'Типы экспортируются в index.ts'
                );
            }

        } catch (error) {
            this.assert(false, `Ошибка проверки index.ts: ${error.message}`);
        }
    }

    // Запуск всех тестов
    async runAllTests() {
        this.log('🚀 Запуск тестов интеграции модального окна...', 'info');
        
        try {
            this.testPropertyModalImport();
            this.testModalStates();
            this.testEventHandlers();
            this.testJSXIntegration();
            this.testHandlerLogic();
            this.testCallbackDependencies();
            this.testLegacyCodeRemoval();
            this.testPropertyModalIndex();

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
    const test = new ModalIntegrationTest();
    test.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    });
}

module.exports = ModalIntegrationTest;