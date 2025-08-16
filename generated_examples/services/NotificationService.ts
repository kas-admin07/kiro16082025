import { Notification } from './types';

const API_BASE = '/api/notifications';

/**
 * CRUD операции для Notification
 */
export class NotificationService {
  /**
   * Получить все Notification
   */
  static async getAll(): Promise<Notification[]> {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error('Ошибка загрузки Notification');
    }
    return response.json();
  }

  /**
   * Получить Notification по ID
   */
  static async getById(id: string): Promise<Notification> {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) {
      throw new Error('Notification не найден');
    }
    return response.json();
  }

  /**
   * Создать новый Notification
   */
  static async create(data: Omit<Notification, 'id'>): Promise<Notification> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка создания Notification');
    }
    return response.json();
  }

  /**
   * Обновить Notification
   */
  static async update(id: string, data: Partial<Notification>): Promise<Notification> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Ошибка обновления Notification');
    }
    return response.json();
  }

  /**
   * Удалить Notification
   */
  static async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Ошибка удаления Notification');
    }
  }
}
