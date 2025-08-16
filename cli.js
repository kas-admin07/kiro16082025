#!/usr/bin/env node

/**
 * CLI интерфейс для TypeScript Generator
 * Позволяет генерировать код через командную строку
 */

const TypeScriptGenerator = require('./typescript_generator');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

class GeneratorCLI {
    constructor() {
        this.generator = new TypeScriptGenerator();
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    /**
     * Главное меню CLI
     */
    async start() {
        console.log('\n🚀 TypeScript Code Generator');
        console.log('================================\n');
        
        const commands = [
            '1. Генерировать async хук',
            '2. Генерировать Context Provider',
            '3. Генерировать CRUD операции',
            '4. Генерировать Error Boundary',
            '5. Генерировать Lazy компоненты',
            '6. Показать примеры команд',
            '7. Выход'
        ];

        commands.forEach(cmd => console.log(cmd));
        
        const choice = await this.question('\nВыберите действие (1-7): ');
        await this.handleChoice(choice);
    }

    /**
     * Обработка выбора пользователя
     */
    async handleChoice(choice) {
        switch (choice) {
            case '1':
                await this.generateAsyncHook();
                break;
            case '2':
                await this.generateContext();
                break;
            case '3':
                await this.generateCrud();
                break;
            case '4':
                await this.generateErrorBoundary();
                break;
            case '5':
                await this.generateLazyComponents();
                break;
            case '6':
                this.showExamples();
                break;
            case '7':
                console.log('\nДо свидания! 👋');
                this.rl.close();
                return;
            default:
                console.log('\nНеверный выбор. Попробуйте снова.');
        }
        
        await this.start();
    }

    /**
     * Генерация async хука
     */
    async generateAsyncHook() {
        console.log('\n📦 Генерация Async Hook');
        console.log('========================');
        
        const name = await this.question('Название хука (например, userData): ');
        
        const code = this.generator.generate({
            action: 'state.async',
            name: name
        });
        
        const fileName = `use${this.capitalize(name)}.ts`;
        const filePath = path.join(process.cwd(), 'src', 'hooks', fileName);
        
        await this.saveCode(code, filePath);
        console.log(`\n✅ Хук создан: ${fileName}`);
    }

    /**
     * Генерация Context Provider
     */
    async generateContext() {
        console.log('\n🏗️ Генерация Context Provider');
        console.log('===============================');
        
        const entity = await this.question('Название сущности (например, user): ');
        const stateFields = await this.question('Поля состояния (через запятую): ');
        const actions = await this.question('Действия (через запятую): ');
        
        const code = this.generator.generate({
            action: 'state.context',
            entity: entity,
            state: stateFields.split(',').map(s => s.trim()),
            actions: actions.split(',').map(s => s.trim())
        });
        
        const fileName = `${this.capitalize(entity)}Context.tsx`;
        const filePath = path.join(process.cwd(), 'src', 'context', fileName);
        
        await this.saveCode(code, filePath);
        console.log(`\n✅ Context создан: ${fileName}`);
    }

    /**
     * Генерация CRUD операций
     */
    async generateCrud() {
        console.log('\n🔧 Генерация CRUD операций');
        console.log('============================');
        
        const entity = await this.question('Название сущности (например, user): ');
        const apiBase = await this.question('Базовый URL API (например, /api/users): ');
        
        const code = this.generator.generate({
            action: 'crud.generate',
            entity: entity,
            endpoints: { base: apiBase }
        });
        
        const fileName = `${this.capitalize(entity)}Service.ts`;
        const filePath = path.join(process.cwd(), 'src', 'services', fileName);
        
        await this.saveCode(code, filePath);
        console.log(`\n✅ CRUD сервис создан: ${fileName}`);
    }

    /**
     * Генерация Error Boundary
     */
    async generateErrorBoundary() {
        console.log('\n🛡️ Генерация Error Boundary');
        console.log('=============================');
        
        const name = await this.question('Название компонента (например, AppErrorBoundary): ');
        const title = await this.question('Заголовок ошибки: ');
        
        const code = this.generator.generate({
            action: 'components.error_boundary',
            name: name,
            fallback: { title: title }
        });
        
        const fileName = `${name}.tsx`;
        const filePath = path.join(process.cwd(), 'src', 'components', 'ErrorBoundaries', fileName);
        
        await this.saveCode(code, filePath);
        console.log(`\n✅ Error Boundary создан: ${fileName}`);
    }

    /**
     * Генерация Lazy компонентов
     */
    async generateLazyComponents() {
        console.log('\n⚡ Генерация Lazy компонентов');
        console.log('==============================');
        
        const components = await this.question('Компоненты (название:путь, через запятую): ');
        const fallback = await this.question('Fallback компонент (например, LoadingSpinner): ');
        
        const componentList = components.split(',').map(comp => {
            const [name, path] = comp.trim().split(':');
            return { name: name.trim(), path: path.trim() };
        });
        
        const code = this.generator.generate({
            action: 'components.lazy',
            components: componentList,
            fallback: fallback
        });
        
        const fileName = 'LazyComponents.tsx';
        const filePath = path.join(process.cwd(), 'src', 'components', fileName);
        
        await this.saveCode(code, filePath);
        console.log(`\n✅ Lazy компоненты созданы: ${fileName}`);
    }

    /**
     * Показать примеры команд
     */
    showExamples() {
        console.log('\n📚 Примеры команд');
        console.log('==================\n');
        
        const examples = [
            {
                title: '1. Async Hook для загрузки данных пользователя:',
                command: 'node cli.js',
                description: 'Выбрать 1 → Ввести "userData"'
            },
            {
                title: '2. Context для управления ботами:',
                command: 'node cli.js',
                description: 'Выбрать 2 → Сущность: "bot" → Поля: "bots,currentBot,loading" → Действия: "SET_BOTS,SET_CURRENT"'
            },
            {
                title: '3. CRUD для API ботов:',
                command: 'node cli.js',
                description: 'Выбрать 3 → Сущность: "bot" → API: "/api/bots"'
            },
            {
                title: '4. Error Boundary для редактора:',
                command: 'node cli.js',
                description: 'Выбрать 4 → Название: "EditorErrorBoundary" → Заголовок: "Ошибка редактора"'
            }
        ];
        
        examples.forEach(example => {
            console.log(`${example.title}`);
            console.log(`Команда: ${example.command}`);
            console.log(`Действия: ${example.description}\n`);
        });
        
        console.log('💡 Совет: Все файлы создаются в соответствующих папках src/');
    }

    /**
     * Сохранение кода в файл
     */
    async saveCode(code, filePath) {
        const dir = path.dirname(filePath);
        
        // Создаем директорию если не существует
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
            console.log(`📁 Создана директория: ${dir}`);
        }
        
        // Проверяем существование файла
        if (fs.existsSync(filePath)) {
            const overwrite = await this.question(`\n⚠️ Файл ${path.basename(filePath)} уже существует. Перезаписать? (y/n): `);
            if (overwrite.toLowerCase() !== 'y') {
                console.log('❌ Операция отменена.');
                return;
            }
        }
        
        fs.writeFileSync(filePath, code, 'utf8');
        console.log(`💾 Файл сохранен: ${filePath}`);
    }

    /**
     * Вспомогательная функция для ввода
     */
    question(prompt) {
        return new Promise(resolve => {
            this.rl.question(prompt, resolve);
        });
    }

    /**
     * Капитализация строки
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Запуск CLI если файл вызван напрямую
if (require.main === module) {
    const cli = new GeneratorCLI();
    cli.start().catch(console.error);
}

module.exports = GeneratorCLI;