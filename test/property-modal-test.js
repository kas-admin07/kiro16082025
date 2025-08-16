/**
 * Тест для PropertyModal
 * Проверяет функциональность модального окна свойств узла
 */

const fs = require('fs');
const path = require('path');

class PropertyModalTest {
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
        this.log('Тестирование файлов компонента PropertyModal...', 'test');

        const basePath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal');
        
        const requiredFiles = [
            'PropertyModal.tsx',
            'PropertyModal.module.css',
            'types.ts',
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
            const typesPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/types.ts');
            const typesContent = fs.readFileSync(typesPath, 'utf8');

            this.assert(
                typesContent.includes('interface PropertyModalProps'),
                'Интерфейс PropertyModalProps определен'
            );

            this.assert(
                typesContent.includes('interface ModalState'),
                'Интерфейс ModalState определен'
            );

            this.assert(
                typesContent.includes('interface PropertyFormData'),
                'Интерфейс PropertyFormData определен'
            );

            this.assert(
                typesContent.includes('interface PropertyFieldConfig'),
                'Интерфейс PropertyFieldConfig определен'
            );

            // Проверка обязательных свойств
            this.assert(
                typesContent.includes('isOpen: boolean'),
                'Свойство isOpen определено'
            );

            this.assert(
                typesContent.includes('onClose: () => void'),
                'Callback onClose определен'
            );

            this.assert(
                typesContent.includes('onSave: (nodeId: string, data: any) => void'),
                'Callback onSave определен'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения файла типов: ${error.message}`);
        }
    }

    // Проверка компонента PropertyModal
    testPropertyModalComponent() {
        this.log('Тестирование компонента PropertyModal...', 'test');

        try {
            const componentPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/PropertyModal.tsx');
            const componentContent = fs.readFileSync(componentPath, 'utf8');

            // Проверка импортов
            this.assert(
                componentContent.includes('import React'),
                'React импортируется'
            );

            this.assert(
                componentContent.includes('import { Node } from \'reactflow\''),
                'ReactFlow Node импортируется'
            );

            this.assert(
                componentContent.includes('import { useCanvasLogger }'),
                'CanvasLogger хук импортируется'
            );

            // Проверка основных хуков
            this.assert(
                componentContent.includes('useState'),
                'useState хук используется'
            );

            this.assert(
                componentContent.includes('useEffect'),
                'useEffect хук используется'
            );

            this.assert(
                componentContent.includes('useCallback'),
                'useCallback хук используется'
            );

            // Проверка обработчиков событий
            this.assert(
                componentContent.includes('handleKeyDown'),
                'Обработчик клавиатуры определен'
            );

            this.assert(
                componentContent.includes('handleBackdropClick'),
                'Обработчик клика по фону определен'
            );

            this.assert(
                componentContent.includes('handleSave'),
                'Обработчик сохранения определен'
            );

            this.assert(
                componentContent.includes('handleClose'),
                'Обработчик закрытия определен'
            );

            // Проверка поддержки ESC
            this.assert(
                componentContent.includes('event.key === \'Escape\''),
                'Поддержка клавиши ESC реализована'
            );

            // Проверка автосохранения
            this.assert(
                componentContent.includes('onNodeUpdate'),
                'Автосохранение при переключении узлов реализовано'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения компонента: ${error.message}`);
        }
    }

    // Проверка поддержки различных типов полей
    testFieldTypes() {
        this.log('Тестирование типов полей формы...', 'test');

        try {
            const componentPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/PropertyModal.tsx');
            const componentContent = fs.readFileSync(componentPath, 'utf8');

            // Проверка поддерживаемых типов полей
            const fieldTypes = ['textarea', 'select', 'checkbox', 'number'];
            
            fieldTypes.forEach(type => {
                this.assert(
                    componentContent.includes(`case '${type}':`),
                    `Поддержка поля типа ${type}`
                );
            });

            // Проверка default case для text
            this.assert(
                componentContent.includes('default: // text'),
                'Поддержка поля типа text (default case)'
            );

            // Проверка специфичных конфигураций для типов узлов
            const nodeTypes = ['start', 'action-send-message', 'condition-text-contains', 'trigger-command'];
            
            nodeTypes.forEach(type => {
                this.assert(
                    componentContent.includes(`case '${type}':`),
                    `Конфигурация для узла типа ${type}`
                );
            });

            // Проверка базовых полей
            this.assert(
                componentContent.includes('label'),
                'Базовое поле label определено'
            );

            this.assert(
                componentContent.includes('required: true'),
                'Поддержка обязательных полей'
            );

            this.assert(
                componentContent.includes('placeholder'),
                'Поддержка placeholder текста'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки типов полей: ${error.message}`);
        }
    }

    // Проверка CSS стилей
    testCSSStyles() {
        this.log('Тестирование CSS стилей...', 'test');

        try {
            const cssPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/PropertyModal.module.css');
            const cssContent = fs.readFileSync(cssPath, 'utf8');

            // Проверка основных классов
            const expectedClasses = [
                '.backdrop',
                '.modal',
                '.header',
                '.content',
                '.footer',
                '.closeButton'
            ];

            expectedClasses.forEach(className => {
                this.assert(
                    cssContent.includes(className),
                    `CSS класс ${className} определен`
                );
            });

            // Проверка анимаций
            this.assert(
                cssContent.includes('@keyframes fadeIn'),
                'Анимация fadeIn определена'
            );

            this.assert(
                cssContent.includes('@keyframes slideIn'),
                'Анимация slideIn определена'
            );

            // Проверка адаптивности
            this.assert(
                cssContent.includes('@media (max-width: 768px)'),
                'Адаптивные стили для мобильных устройств'
            );

            // Проверка темной темы
            this.assert(
                cssContent.includes('@media (prefers-color-scheme: dark)'),
                'Стили для темной темы определены'
            );

            // Проверка z-index для модального окна
            this.assert(
                cssContent.includes('z-index: 1000'),
                'Правильный z-index для модального окна'
            );

            // Проверка backdrop-filter
            this.assert(
                cssContent.includes('backdrop-filter: blur'),
                'Эффект размытия фона'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения CSS файла: ${error.message}`);
        }
    }

    // Проверка доступности (accessibility)
    testAccessibility() {
        this.log('Тестирование доступности...', 'test');

        try {
            const componentPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/PropertyModal.tsx');
            const componentContent = fs.readFileSync(componentPath, 'utf8');

            // Проверка ARIA атрибутов
            this.assert(
                componentContent.includes('role="dialog"'),
                'ARIA role dialog определен'
            );

            this.assert(
                componentContent.includes('aria-modal="true"'),
                'ARIA modal атрибут установлен'
            );

            this.assert(
                componentContent.includes('aria-labelledby'),
                'ARIA labelledby для заголовка'
            );

            this.assert(
                componentContent.includes('aria-label="Закрыть"'),
                'ARIA label для кнопки закрытия'
            );

            // Проверка управления фокусом
            this.assert(
                componentContent.includes('tabIndex={-1}'),
                'Управление фокусом модального окна'
            );

            this.assert(
                componentContent.includes('modalRef.current.focus()'),
                'Автоматический фокус на модальном окне'
            );

            // Проверка блокировки скролла фона
            this.assert(
                componentContent.includes('document.body.style.overflow'),
                'Блокировка скролла фона при открытии'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки доступности: ${error.message}`);
        }
    }

    // Проверка экспортов
    testExports() {
        this.log('Тестирование экспортов модуля...', 'test');

        try {
            const indexPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/index.ts');
            const indexContent = fs.readFileSync(indexPath, 'utf8');

            this.assert(
                indexContent.includes('export { default as PropertyModal }'),
                'PropertyModal экспортируется'
            );

            this.assert(
                indexContent.includes('export * from \'./types\''),
                'Типы экспортируются'
            );

        } catch (error) {
            this.assert(false, `Ошибка чтения индексного файла: ${error.message}`);
        }
    }

    // Проверка интеграции с логированием
    testLoggingIntegration() {
        this.log('Тестирование интеграции с логированием...', 'test');

        try {
            const componentPath = path.join(__dirname, '../frontend/src/components/Editor/PropertyModal/PropertyModal.tsx');
            const componentContent = fs.readFileSync(componentPath, 'utf8');

            // Проверка событий логирования
            const logEvents = ['MODAL_OPEN', 'MODAL_SAVE', 'MODAL_CLOSE'];
            
            logEvents.forEach(event => {
                this.assert(
                    componentContent.includes(`'${event}'`),
                    `Событие логирования ${event} определено`
                );
            });

            // Проверка передачи метаданных
            this.assert(
                componentContent.includes('nodeId'),
                'nodeId передается в логи'
            );

            this.assert(
                componentContent.includes('metadata'),
                'Метаданные передаются в логи'
            );

        } catch (error) {
            this.assert(false, `Ошибка проверки логирования: ${error.message}`);
        }
    }

    // Запуск всех тестов
    async runAllTests() {
        this.log('🚀 Запуск тестов PropertyModal...', 'info');
        
        try {
            this.testComponentFiles();
            this.testTypeDefinitions();
            this.testPropertyModalComponent();
            this.testFieldTypes();
            this.testCSSStyles();
            this.testAccessibility();
            this.testExports();
            this.testLoggingIntegration();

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
    const test = new PropertyModalTest();
    test.runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    });
}

module.exports = PropertyModalTest;