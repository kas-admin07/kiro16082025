/**
 * Исполнитель команд TypeScript
 * Предоставляет дополнительные возможности для выполнения команд
 */

import { CommandRegistry, commandRegistry } from './registry.js';

interface ExecutionContext {
  userId?: string;
  sessionId?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface ExecutionOptions {
  timeout?: number;
  retries?: number;
  context?: Partial<ExecutionContext>;
}

interface ExecutionLog {
  command: string;
  params: any;
  context: ExecutionContext;
  startTime: number;
  endTime?: number;
  success: boolean;
  result?: any;
  error?: string;
}

export class CommandExecutor {
  private registry: CommandRegistry;
  private logs: ExecutionLog[] = [];
  private maxLogs = 1000;

  constructor(registry?: CommandRegistry) {
    this.registry = registry || commandRegistry;
  }

  /**
   * Выполняет команду с дополнительными опциями
   * @param command - ключ команды
   * @param params - параметры команды
   * @param options - опции выполнения
   * @returns результат выполнения
   */
  async execute<T = any, R = any>(
    command: string,
    params?: T,
    options: ExecutionOptions = {}
  ): Promise<R> {
    const context: ExecutionContext = {
      timestamp: Date.now(),
      ...options.context
    };

    const log: ExecutionLog = {
      command,
      params,
      context,
      startTime: Date.now(),
      success: false
    };

    try {
      const result = await this.executeWithTimeout(
        command,
        params,
        options.timeout || 30000
      );

      log.success = result.success;
      log.result = result.data;
      log.error = result.error;
      log.endTime = Date.now();

      if (!result.success) {
        throw new Error(result.error || 'Команда завершилась с ошибкой');
      }

      return result.data;
    } catch (error) {
      log.error = error instanceof Error ? error.message : 'Неизвестная ошибка';
      log.endTime = Date.now();
      
      // Повторные попытки
      if (options.retries && options.retries > 0) {
        console.warn(`Повторная попытка выполнения ${command}, осталось: ${options.retries}`);
        return this.execute(command, params, {
          ...options,
          retries: options.retries - 1
        });
      }

      throw error;
    } finally {
      this.addLog(log);
    }
  }

  /**
   * Выполняет команду с таймаутом
   * @param command - ключ команды
   * @param params - параметры
   * @param timeout - таймаут в миллисекундах
   * @returns результат выполнения
   */
  private async executeWithTimeout<T = any, R = any>(
    command: string,
    params?: T,
    timeout: number = 30000
  ) {
    return Promise.race([
      this.registry.execute<T, R>(command, params),
      new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`Команда ${command} превысила таймаут ${timeout}мс`));
        }, timeout);
      })
    ]);
  }

  /**
   * Выполняет несколько команд параллельно
   * @param commands - массив команд с параметрами
   * @param options - опции выполнения
   * @returns массив результатов
   */
  async executeParallel<T = any>(
    commands: Array<{ command: string; params?: any }>,
    options: ExecutionOptions = {}
  ): Promise<T[]> {
    const promises = commands.map(({ command, params }) =>
      this.execute<any, T>(command, params, options)
    );

    return Promise.all(promises);
  }

  /**
   * Выполняет команды последовательно
   * @param commands - массив команд с параметрами
   * @param options - опции выполнения
   * @returns массив результатов
   */
  async executeSequential<T = any>(
    commands: Array<{ command: string; params?: any }>,
    options: ExecutionOptions = {}
  ): Promise<T[]> {
    const results: T[] = [];
    
    for (const { command, params } of commands) {
      const result = await this.execute<any, T>(command, params, options);
      results.push(result);
    }

    return results;
  }

  /**
   * Возвращает логи выполнения команд
   * @param limit - максимальное количество логов
   * @returns массив логов
   */
  getLogs(limit?: number): ExecutionLog[] {
    const logs = [...this.logs].reverse();
    return limit ? logs.slice(0, limit) : logs;
  }

  /**
   * Возвращает статистику выполнения команд
   * @returns объект со статистикой
   */
  getStats() {
    const total = this.logs.length;
    const successful = this.logs.filter(log => log.success).length;
    const failed = total - successful;
    
    const avgExecutionTime = this.logs
      .filter(log => log.endTime)
      .reduce((sum, log) => sum + (log.endTime! - log.startTime), 0) / total;

    return {
      total,
      successful,
      failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      avgExecutionTime: Math.round(avgExecutionTime)
    };
  }

  /**
   * Очищает логи
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * Добавляет лог в историю
   * @param log - лог выполнения
   */
  private addLog(log: ExecutionLog): void {
    this.logs.push(log);
    
    // Ограничиваем размер логов
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }
}

// Глобальный экземпляр исполнителя
export const commandExecutor = new CommandExecutor();