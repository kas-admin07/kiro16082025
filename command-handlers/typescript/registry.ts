/**
 * Центральный реестр команд TypeScript
 * Управляет регистрацией и выполнением команд по паттерну функция:команда
 */

type CommandHandler<T = any, R = any> = (params: T) => Promise<R> | R;
type CommandMap = Map<string, CommandHandler>;

interface CommandResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export class CommandRegistry {
  private commands: CommandMap = new Map();
  private modules: Map<string, boolean> = new Map();

  /**
   * Регистрирует команду в реестре
   * @param key - ключ команды в формате "функция:команда"
   * @param handler - обработчик команды
   */
  register(key: string, handler: CommandHandler): void {
    if (this.commands.has(key)) {
      console.warn(`Команда ${key} уже зарегистрирована, перезаписываем`);
    }
    this.commands.set(key, handler);
  }

  /**
   * Выполняет команду по ключу
   * @param key - ключ команды
   * @param params - параметры для команды
   * @returns результат выполнения команды
   */
  async execute<T = any, R = any>(key: string, params?: T): Promise<CommandResult<R>> {
    try {
      // Ленивая загрузка модуля если не загружен
      await this.ensureModuleLoaded(key);
      
      const handler = this.commands.get(key);
      if (!handler) {
        return {
          success: false,
          error: `Команда ${key} не найдена`
        };
      }

      const result = await handler(params);
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Неизвестная ошибка'
      };
    }
  }

  /**
   * Проверяет существование команды
   * @param key - ключ команды
   * @returns true если команда существует
   */
  has(key: string): boolean {
    return this.commands.has(key);
  }

  /**
   * Возвращает список всех зарегистрированных команд
   * @returns массив ключей команд
   */
  list(): string[] {
    return Array.from(this.commands.keys());
  }

  /**
   * Возвращает команды по функции
   * @param module - название функции
   * @returns массив команд функции
   */
  listByModule(module: string): string[] {
    return this.list().filter(key => key.startsWith(`${module}:`));
  }

  /**
   * Ленивая загрузка модуля команд
   * @param key - ключ команды
   */
  private async ensureModuleLoaded(key: string): Promise<void> {
    const [module] = key.split(':');
    
    if (this.modules.has(module)) {
      return;
    }

    try {
      // Динамический импорт модуля
      const moduleExports = await import(`./${module}/index.js`);
      
      // Регистрируем команды из модуля
      if (moduleExports.registerCommands) {
        moduleExports.registerCommands(this);
      }
      
      this.modules.set(module, true);
    } catch (error) {
      console.warn(`Не удалось загрузить модуль ${module}:`, error);
      this.modules.set(module, false);
    }
  }

  /**
   * Очищает все команды (для тестирования)
   */
  clear(): void {
    this.commands.clear();
    this.modules.clear();
  }
}

// Глобальный экземпляр реестра
export const commandRegistry = new CommandRegistry();