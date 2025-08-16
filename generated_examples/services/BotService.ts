import { Bot } from './types';

const API_BASE = '/api/bots';

/**
 * CRUD операции для Bot
 */
export class BotService {
  /**
   * Получить все Bot
   */
  static async getAll(): Promise<Bot[]> {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error('Ошибка загрузки Bot');
    }
    return response.json();
  }

  /**
   * Получить Bot по ID
   */
  static async getById(id: string): Promise<Bot> {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) {
      throw new Error('Bot не найден');
    }
    return response.json();
  }

  /**
   * Создать новый Bot
   */
  static async create(data: Omit<Bot, 'id'>): Promise<Bot> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка создания Bot');
    }
    return response.json();
  }

  /**
   * Обновить Bot
   */
  static async update(id: string, data: Partial<Bot>): Promise<Bot> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка обновления Bot');
    }
    return response.json();
  }

  /**
   * Удалить Bot
   */
  static async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Ошибка удаления Bot');
    }
  }
}
