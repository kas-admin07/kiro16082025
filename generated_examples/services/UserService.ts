import { User } from './types';

const API_BASE = '/api/users';

/**
 * CRUD операции для User
 */
export class UserService {
  /**
   * Получить все User
   */
  static async getAll(): Promise<User[]> {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error('Ошибка загрузки User');
    }
    return response.json();
  }

  /**
   * Получить User по ID
   */
  static async getById(id: string): Promise<User> {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) {
      throw new Error('User не найден');
    }
    return response.json();
  }

  /**
   * Создать новый User
   */
  static async create(data: Omit<User, 'id'>): Promise<User> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка создания User');
    }
    return response.json();
  }

  /**
   * Обновить User
   */
  static async update(id: string, data: Partial<User>): Promise<User> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка обновления User');
    }
    return response.json();
  }

  /**
   * Удалить User
   */
  static async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Ошибка удаления User');
    }
  }
}
