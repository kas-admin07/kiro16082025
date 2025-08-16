/**
 * Тест загрузки бота в IntegratedEditor с улучшенными узлами
 * Проверяет корректность отображения узлов из тестовых ботов
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Тест загрузки бота в IntegratedEditor');
console.log('=' .repeat(50));

// Функция для создания тестовой HTML страницы
function createTestPage() {
    const testPageContent = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Тест IntegratedEditor с улучшенными узлами</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            background-color: #f5f5f5;
        }
        .test-container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .test-header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e5e5e5;
        }
        .test-section {
            margin-bottom: 30px;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 6px;
        }
        .test-section h3 {
            margin-top: 0;
            color: #333;
        }
        .bot-selector {
            margin-bottom: 20px;
        }
        .bot-selector select {
            padding: 10px;
            font-size: 16px;
            border: 1px solid #ddd;
            border-radius: 4px;
            width: 300px;
        }
        .load-button {
            padding: 10px 20px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
            margin-left: 10px;
        }
        .load-button:hover {
            background-color: #0056b3;
        }
        .editor-container {
            width: 100%;
            height: 600px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background-color: #fafafa;
            position: relative;
        }
        .status-info {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 4px;
            margin-bottom: 20px;
        }
        .status-info h4 {
            margin-top: 0;
            color: #495057;
        }
        .node-list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 10px;
            margin-top: 15px;
        }
        .node-item {
            padding: 10px;
            background-color: white;
            border: 1px solid #dee2e6;
            border-radius: 4px;
            font-size: 14px;
        }
        .node-type {
            font-weight: bold;
            color: #007bff;
        }
        .node-config {
            margin-top: 5px;
            color: #6c757d;
            font-size: 12px;
        }
        .instructions {
            background-color: #e7f3ff;
            padding: 15px;
            border-radius: 4px;
            border-left: 4px solid #007bff;
        }
        .test-results {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 4px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="test-container">
        <div class="test-header">
            <h1>🧪 Тест IntegratedEditor с улучшенными узлами</h1>
            <p>Проверка корректности отображения узлов из тестовых ботов</p>
        </div>

        <div class="test-section">
            <h3>📋 Инструкции по тестированию</h3>
            <div class="instructions">
                <p><strong>Шаги для тестирования:</strong></p>
                <ol>
                    <li>Выберите тестовый бот из списка ниже</li>
                    <li>Нажмите кнопку "Загрузить бот"</li>
                    <li>Откройте консоль разработчика (F12)</li>
                    <li>Перейдите на страницу редактора: <a href="http://localhost:3002" target="_blank">http://localhost:3002</a></li>
                    <li>Загрузите выбранный бот в редакторе</li>
                    <li>Проверьте отображение узлов в улучшенном стиле</li>
                </ol>
                <p><strong>Что проверять:</strong></p>
                <ul>
                    <li>✅ Узлы отображаются с иконками и превью содержимого</li>
                    <li>✅ Цветовая кодировка по категориям (триггеры, действия, условия, данные)</li>
                    <li>✅ Корректное отображение текста и кнопок в превью</li>
                    <li>✅ Работа модального окна настроек при клике на узел</li>
                    <li>✅ Сохранение всех соединений между узлами</li>
                </ul>
            </div>
        </div>

        <div class="test-section">
            <h3>🤖 Выбор тестового бота</h3>
            <div class="bot-selector">
                <select id="botSelector">
                    <option value="">Выберите бот для тестирования</option>
                    <option value="bot_01_main_test_bot">🎯 Основной тестовый бот (6 узлов)</option>
                    <option value="bot_test_visual_editor">🧪 Тестовый визуальный бот (8 узлов)</option>
                </select>
                <button class="load-button" onclick="loadBotInfo()">Загрузить информацию</button>
            </div>
            
            <div id="botInfo" class="status-info" style="display: none;">
                <h4>📊 Информация о боте</h4>
                <div id="botDetails"></div>
                <div id="nodesList" class="node-list"></div>
            </div>
        </div>

        <div class="test-section">
            <h3>🎯 Результаты тестирования</h3>
            <div class="test-results">
                <p><strong>Заполните после тестирования:</strong></p>
                <div>
                    <label>
                        <input type="checkbox" id="nodesDisplay"> 
                        Узлы отображаются в улучшенном стиле ImprovedNode
                    </label>
                </div>
                <div>
                    <label>
                        <input type="checkbox" id="iconsPreview"> 
                        Иконки и превью содержимого работают корректно
                    </label>
                </div>
                <div>
                    <label>
                        <input type="checkbox" id="colorCoding"> 
                        Цветовая кодировка по категориям применяется
                    </label>
                </div>
                <div>
                    <label>
                        <input type="checkbox" id="modalWorks"> 
                        Модальное окно настроек открывается при клике
                    </label>
                </div>
                <div>
                    <label>
                        <input type="checkbox" id="connectionsWork"> 
                        Все соединения между узлами сохранены
                    </label>
                </div>
                <div>
                    <label>
                        <input type="checkbox" id="dragDropWorks"> 
                        Drag & drop узлов работает корректно
                    </label>
                </div>
                <button class="load-button" onclick="generateReport()" style="margin-top: 15px;">
                    Сгенерировать отчет
                </button>
            </div>
            
            <div id="testReport" style="display: none; margin-top: 20px; padding: 15px; background-color: #e8f5e8; border-radius: 4px;">
                <h4>📋 Отчет о тестировании</h4>
                <div id="reportContent"></div>
            </div>
        </div>
    </div>

    <script>
        // Данные тестовых ботов
        const testBots = {
            "bot_01_main_test_bot": {
                "name": "🎯 Основной тестовый бот",
                "description": "Бот с реальным токеном для тестирования визуального редактора",
                "nodes": [
                    {"id": "entry_point", "type": "entry-point", "config": {"description": "Пользователь запускает бота командой /start"}},
                    {"id": "main_menu", "type": "interactive-menu", "config": {"title": "Главное меню", "message": "🎯 Добро пожаловать в основной тестовый бот!\\n\\nВыберите действие:", "buttons": [{"text": "📖 Справка"}, {"text": "🧪 Тест"}, {"text": "ℹ️ О боте"}]}},
                    {"id": "help_menu", "type": "interactive-menu", "config": {"title": "Справка", "message": "📋 Справка по боту"}},
                    {"id": "test_menu", "type": "interactive-menu", "config": {"title": "Результат теста", "message": "✅ Тест прошел успешно!"}},
                    {"id": "about_menu", "type": "interactive-menu", "config": {"title": "О боте", "message": "ℹ️ О боте"}},
                    {"id": "changelog_menu", "type": "interactive-menu", "config": {"title": "История изменений", "message": "📝 История изменений"}}
                ]
            },
            "bot_test_visual_editor": {
                "name": "🧪 Тестовый визуальный бот",
                "description": "Бот для тестирования визуального редактора",
                "nodes": [
                    {"id": "node_start", "type": "trigger-command", "config": {"command": "/start", "description": "Команда запуска бота"}},
                    {"id": "node_welcome", "type": "send_message", "config": {"text": "Добро пожаловать! Это бот создан в визуальном редакторе."}},
                    {"id": "node_help", "type": "trigger-command", "config": {"command": "/help", "description": "Команда помощи"}},
                    {"id": "node_help_text", "type": "send_message", "config": {"text": "Доступные команды:\\n/start - Запуск бота\\n/help - Эта справка\\n/random - Случайное число"}},
                    {"id": "node_random", "type": "trigger-command", "config": {"command": "/random", "description": "Генерация случайного числа"}},
                    {"id": "node_random_gen", "type": "random_number", "config": {"min": 1, "max": 100, "integer": true}},
                    {"id": "node_random_msg", "type": "send_message", "config": {"text": "Ваше случайное число: {random_value}"}},
                    {"id": "node_menu", "type": "interactive-menu", "config": {"title": "Главное меню", "message": "Выберите действие:", "buttons": [{"text": "Помощь"}, {"text": "Случайное число"}]}}
                ]
            }
        };

        function loadBotInfo() {
            const selector = document.getElementById('botSelector');
            const botId = selector.value;
            
            if (!botId) {
                alert('Выберите бот для загрузки');
                return;
            }
            
            const bot = testBots[botId];
            const botInfo = document.getElementById('botInfo');
            const botDetails = document.getElementById('botDetails');
            const nodesList = document.getElementById('nodesList');
            
            // Показываем информацию о боте
            botDetails.innerHTML = \`
                <p><strong>Название:</strong> \${bot.name}</p>
                <p><strong>Описание:</strong> \${bot.description}</p>
                <p><strong>Количество узлов:</strong> \${bot.nodes.length}</p>
                <p><strong>Типы узлов:</strong> \${[...new Set(bot.nodes.map(n => n.type))].join(', ')}</p>
            \`;
            
            // Показываем список узлов
            nodesList.innerHTML = bot.nodes.map(node => \`
                <div class="node-item">
                    <div class="node-type">\${node.type}</div>
                    <div>ID: \${node.id}</div>
                    <div class="node-config">
                        \${node.config.command ? 'Команда: ' + node.config.command : ''}
                        \${node.config.text ? 'Текст: ' + (node.config.text.length > 50 ? node.config.text.substring(0, 50) + '...' : node.config.text) : ''}
                        \${node.config.title ? 'Заголовок: ' + node.config.title : ''}
                        \${node.config.message ? 'Сообщение: ' + (node.config.message.length > 50 ? node.config.message.substring(0, 50) + '...' : node.config.message) : ''}
                        \${node.config.min !== undefined ? \`Диапазон: \${node.config.min}-\${node.config.max}\` : ''}
                    </div>
                </div>
            \`).join('');
            
            botInfo.style.display = 'block';
            
            console.log('🤖 Загружена информация о боте:', bot.name);
            console.log('📊 Узлы бота:', bot.nodes);
        }

        function generateReport() {
            const checks = [
                {id: 'nodesDisplay', label: 'Узлы отображаются в улучшенном стиле'},
                {id: 'iconsPreview', label: 'Иконки и превью работают'},
                {id: 'colorCoding', label: 'Цветовая кодировка применяется'},
                {id: 'modalWorks', label: 'Модальное окно работает'},
                {id: 'connectionsWork', label: 'Соединения сохранены'},
                {id: 'dragDropWorks', label: 'Drag & drop работает'}
            ];
            
            let passedChecks = 0;
            let reportHtml = '<ul>';
            
            checks.forEach(check => {
                const checkbox = document.getElementById(check.id);
                const status = checkbox.checked ? '✅' : '❌';
                if (checkbox.checked) passedChecks++;
                
                reportHtml += \`<li>\${status} \${check.label}</li>\`;
            });
            
            reportHtml += '</ul>';
            
            const percentage = Math.round((passedChecks / checks.length) * 100);
            let statusColor = '#d4edda';
            let statusText = 'ОТЛИЧНО';
            
            if (percentage < 50) {
                statusColor = '#f8d7da';
                statusText = 'ТРЕБУЕТ ДОРАБОТКИ';
            } else if (percentage < 80) {
                statusColor = '#fff3cd';
                statusText = 'ХОРОШО';
            }
            
            const reportContent = document.getElementById('reportContent');
            reportContent.innerHTML = \`
                <div style="background-color: \${statusColor}; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
                    <strong>Результат: \${percentage}% (\${passedChecks}/\${checks.length}) - \${statusText}</strong>
                </div>
                \${reportHtml}
                <p><strong>Рекомендации:</strong></p>
                <ul>
                    <li>Если тесты не проходят, проверьте сборку фронтенда</li>
                    <li>Убедитесь что сервер запущен на порту 3002</li>
                    <li>Проверьте консоль браузера на наличие ошибок</li>
                    <li>Убедитесь что NodeDataAdapter корректно адаптирует данные</li>
                </ul>
            \`;
            
            document.getElementById('testReport').style.display = 'block';
            
            console.log(\`📋 Отчет о тестировании: \${percentage}% (\${passedChecks}/\${checks.length})\`);
        }

        // Автоматически загружаем информацию о первом боте при загрузке страницы
        window.onload = function() {
            document.getElementById('botSelector').value = 'bot_01_main_test_bot';
            loadBotInfo();
        };
    </script>
</body>
</html>
    `;
    
    const testPagePath = path.join(__dirname, '../test-integrated-editor.html');
    fs.writeFileSync(testPagePath, testPageContent);
    
    return testPagePath;
}

// Функция для проверки доступности сервера
async function checkServerAvailability() {
    try {
        const response = await fetch('http://localhost:3002/api/health');
        return response.ok;
    } catch (error) {
        return false;
    }
}

// Основная функция тестирования
async function runBotLoadingTest() {
    try {
        console.log('🚀 Создание тестовой страницы...');
        
        const testPagePath = createTestPage();
        console.log(`✅ Тестовая страница создана: ${testPagePath}`);
        
        console.log('\n🔍 Проверка доступности сервера...');
        const serverAvailable = await checkServerAvailability();
        
        if (serverAvailable) {
            console.log('✅ Сервер доступен на http://localhost:3002');
        } else {
            console.log('⚠️  Сервер недоступен. Запустите сервер командой: node server.js');
        }
        
        console.log('\n📋 Инструкции для тестирования:');
        console.log('1. Откройте файл test-integrated-editor.html в браузере');
        console.log('2. Следуйте инструкциям на странице');
        console.log('3. Перейдите на http://localhost:3002 для тестирования редактора');
        console.log('4. Загрузите один из тестовых ботов');
        console.log('5. Проверьте отображение узлов в улучшенном стиле');
        
        console.log('\n🎯 Что проверять:');
        console.log('✅ Узлы отображаются с иконками и превью');
        console.log('✅ Цветовая кодировка по категориям');
        console.log('✅ Корректное превью текста и кнопок');
        console.log('✅ Работа модального окна настроек');
        console.log('✅ Сохранение соединений между узлами');
        console.log('✅ Drag & drop функциональность');
        
        return {
            success: true,
            testPagePath: testPagePath,
            serverAvailable: serverAvailable
        };
        
    } catch (error) {
        console.error('❌ Ошибка при создании теста:', error.message);
        return {
            success: false,
            error: error.message
        };
    }
}

// Запускаем тест
if (require.main === module) {
    runBotLoadingTest().then(result => {
        if (result.success) {
            console.log('\n✅ Тест подготовлен успешно!');
            console.log(`📄 Откройте файл: ${result.testPagePath}`);
            process.exit(0);
        } else {
            console.log(`\n❌ Ошибка подготовки теста: ${result.error}`);
            process.exit(1);
        }
    });
}

module.exports = { runBotLoadingTest };