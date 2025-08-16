/**
 * Генератор TypeScript/React кода на основе словаря команд
 * Упрощает разработку через автоматизацию типовых паттернов
 */

const fs = require('fs');
const path = require('path');

class TypeScriptGenerator {
    constructor() {
        this.commands = this.loadCommands();
        this.templates = this.loadTemplates();
    }

    /**
     * Загрузка словаря команд
     */
    loadCommands() {
        const commandsPath = path.join(__dirname, 'typescript_commands.json');
        return JSON.parse(fs.readFileSync(commandsPath, 'utf8'));
    }

    /**
     * Загрузка шаблонов кода
     */
    loadTemplates() {
        return {
            asyncHook: `import { useState, useCallback } from 'react';
import { useNotifications } from '../components/Notifications/NotificationSystem';

export interface {{name}}Options {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: (result: any) => void;
  onError?: (error: Error) => void;
}

export const use{{name}} = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<any>(null);
  const { showSuccess, showError } = useNotifications();

  const execute = useCallback(async <T>(
    operation: () => Promise<T>,
    options: {{name}}Options = {}
  ): Promise<T | null> => {
    const {
      successMessage = 'Операция выполнена успешно',
      errorMessage = 'Произошла ошибка',
      onSuccess,
      onError
    } = options;

    setIsLoading(true);
    setError(null);

    try {
      const result = await operation();
      setData(result);
      showSuccess(successMessage);
      onSuccess?.(result);
      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);
      showError(errorMessage);
      onError?.(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [showSuccess, showError]);

  return { isLoading, error, data, execute };
};
`,
            contextProvider: `import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Типы для {{entity}}
interface {{entity}} {
{{fields}}
}

interface {{entity}}State {
  items: {{entity}}[];
  current: {{entity}} | null;
  loading: boolean;
  error: string | null;
}

type {{entity}}Action =
{{actions}};

const initial{{entity}}State: {{entity}}State = {
  items: [],
  current: null,
  loading: false,
  error: null,
};

const {{entity}}Context = createContext<{
  state: {{entity}}State;
  dispatch: React.Dispatch<{{entity}}Action>;
} | undefined>(undefined);

function {{entity}}Reducer(state: {{entity}}State, action: {{entity}}Action): {{entity}}State {
  switch (action.type) {
{{reducerCases}}
    default:
      return state;
  }
}

export const {{entity}}Provider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer({{entity}}Reducer, initial{{entity}}State);

  return (
    <{{entity}}Context.Provider value={{ state, dispatch }}>
      {children}
    </{{entity}}Context.Provider>
  );
};

export const use{{entity}} = () => {
  const context = useContext({{entity}}Context);
  if (context === undefined) {
    throw new Error('use{{entity}} must be used within a {{entity}}Provider');
  }
  return context;
};
`,
            crudOperations: `import { {{entity}} } from './types';

const API_BASE = '{{apiBase}}';

/**
 * CRUD операции для {{entity}}
 */
export class {{entity}}Service {
  /**
   * Получить все {{entity}}
   */
  static async getAll(): Promise<{{entity}}[]> {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error('Ошибка загрузки {{entity}}');
    }
    return response.json();
  }

  /**
   * Получить {{entity}} по ID
   */
  static async getById(id: string): Promise<{{entity}}> {
    const response = await fetch(\`\${API_BASE}/\${id}\`);
    if (!response.ok) {
      throw new Error('{{entity}} не найден');
    }
    return response.json();
  }

  /**
   * Создать новый {{entity}}
   */
  static async create(data: Omit<{{entity}}, 'id'>): Promise<{{entity}}> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка создания {{entity}}');
    }
    return response.json();
  }

  /**
   * Обновить {{entity}}
   */
  static async update(id: string, data: Partial<{{entity}}>): Promise<{{entity}}> {
    const response = await fetch(\`\${API_BASE}/\${id}\`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка обновления {{entity}}');
    }
    return response.json();
  }

  /**
   * Удалить {{entity}}
   */
  static async delete(id: string): Promise<void> {
    const response = await fetch(\`\${API_BASE}/\${id}\`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Ошибка удаления {{entity}}');
    }
  }
}
`,
            errorBoundary: `import React from 'react';

interface {{name}}Props {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

interface {{name}}State {
  hasError: boolean;
  error?: Error;
}

class {{name}} extends React.Component<{{name}}Props, {{name}}State> {
  constructor(props: {{name}}Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): {{name}}State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('{{name}} Error:', error, errorInfo);
    // Отправка ошибки в систему мониторинга
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error!} resetError={this.resetError} />;
      }

      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h3>{{title}}</h3>
          <p>{{message}}</p>
          <button onClick={this.resetError}>
            Попробовать снова
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default {{name}};
`
        };
    }

    /**
     * Генерация кода по команде
     */
    generate(command) {
        const { action, ...params } = command;
        const [category, type] = action.split('.');

        switch (category) {
            case 'state':
                return this.generateState(type, params);
            case 'crud':
                return this.generateCrud(type, params);
            case 'components':
                return this.generateComponent(type, params);
            case 'hooks':
                return this.generateHook(type, params);
            default:
                throw new Error(`Неизвестная категория команды: ${category}`);
        }
    }

    /**
     * Генерация состояния
     */
    generateState(type, params) {
        switch (type) {
            case 'async':
                return this.replaceTemplate(this.templates.asyncHook, {
                    name: this.capitalize(params.name)
                });
            case 'context':
                return this.generateContext(params);
            default:
                throw new Error(`Неизвестный тип состояния: ${type}`);
        }
    }

    /**
     * Генерация контекста
     */
    generateContext(params) {
        const { entity, state, actions } = params;
        
        const fields = state.map(field => `  ${field}: any;`).join('\n');
        const actionTypes = actions.map(action => 
            `  | { type: '${action}'; payload: any }`
        ).join('\n');
        const reducerCases = actions.map(action => 
            `    case '${action}':\n      return { ...state, ...action.payload };`
        ).join('\n');

        return this.replaceTemplate(this.templates.contextProvider, {
            entity: this.capitalize(entity),
            fields,
            actions: actionTypes,
            reducerCases
        });
    }

    /**
     * Генерация CRUD операций
     */
    generateCrud(type, params) {
        if (type === 'generate') {
            const { entity, endpoints } = params;
            return this.replaceTemplate(this.templates.crudOperations, {
                entity: this.capitalize(entity),
                apiBase: endpoints.base
            });
        }
        throw new Error(`Неизвестный тип CRUD: ${type}`);
    }

    /**
     * Генерация компонентов
     */
    generateComponent(type, params) {
        switch (type) {
            case 'error_boundary':
                return this.generateErrorBoundary(params);
            case 'lazy':
                return this.generateLazyComponents(params);
            default:
                throw new Error(`Неизвестный тип компонента: ${type}`);
        }
    }

    /**
     * Генерация Error Boundary
     */
    generateErrorBoundary(params) {
        const { name, fallback } = params;
        return this.replaceTemplate(this.templates.errorBoundary, {
            name,
            title: fallback.title,
            message: 'Попробуйте перезагрузить страницу или обратитесь к администратору.'
        });
    }

    /**
     * Генерация Lazy компонентов
     */
    generateLazyComponents(params) {
        const { components, fallback } = params;
        
        return components.map(comp => {
            return `const ${comp.name} = React.lazy(() => import('${comp.path}'));`;
        }).join('\n') + `\n\n// Использование:\n<Suspense fallback={<${fallback} />}>\n  <${components[0].name} />\n</Suspense>`;
    }

    /**
     * Генерация хуков
     */
    generateHook(type, params) {
        // Реализация генерации хуков
        return `// Хук ${type} будет реализован`;
    }

    /**
     * Замена переменных в шаблоне
     */
    replaceTemplate(template, variables) {
        let result = template;
        Object.entries(variables).forEach(([key, value]) => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            result = result.replace(regex, value);
        });
        return result;
    }

    /**
     * Капитализация строки
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    /**
     * Сохранение сгенерированного кода в файл
     */
    saveToFile(code, filePath) {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, code, 'utf8');
        console.log(`Код сохранен в: ${filePath}`);
    }

    /**
     * Демонстрация использования
     */
    demo() {
        console.log('=== Демонстрация TypeScript Generator ===\n');

        // 1. Генерация async хука
        const asyncHook = this.generate({
            action: 'state.async',
            name: 'botData'
        });
        console.log('1. Async Hook:');
        console.log(asyncHook.substring(0, 200) + '...\n');

        // 2. Генерация контекста
        const context = this.generate({
            action: 'state.context',
            entity: 'bot',
            state: ['bots', 'currentBot', 'loading', 'error'],
            actions: ['SET_LOADING', 'SET_BOTS', 'UPDATE_BOT']
        });
        console.log('2. Context Provider:');
        console.log(context.substring(0, 200) + '...\n');

        // 3. Генерация CRUD
        const crud = this.generate({
            action: 'crud.generate',
            entity: 'bot',
            endpoints: { base: '/api/bots' }
        });
        console.log('3. CRUD Operations:');
        console.log(crud.substring(0, 200) + '...\n');

        // 4. Генерация Error Boundary
        const errorBoundary = this.generate({
            action: 'components.error_boundary',
            name: 'EditorErrorBoundary',
            fallback: {
                title: 'Произошла ошибка в редакторе'
            }
        });
        console.log('4. Error Boundary:');
        console.log(errorBoundary.substring(0, 200) + '...\n');

        console.log('=== Экономия кода ===');
        console.log('• useAsyncOperation: 158 строк → 1 команда');
        console.log('• AppContext: 235 строк → 1 команда');
        console.log('• CRUD операции: ~100 строк → 1 команда');
        console.log('• Error Boundary: ~50 строк → 1 команда');
        console.log('\nОбщая экономия: ~60% кода!');
    }
}

// Экспорт и демонстрация
if (require.main === module) {
    const generator = new TypeScriptGenerator();
    generator.demo();
}

module.exports = TypeScriptGenerator;