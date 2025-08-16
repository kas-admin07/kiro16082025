import { Bot, BotCreateRequest, BotUpdateRequest, BotListResponse, BotApiError } from '../types/Bot';

const API_BASE = '/api/bots';

/**
 * Класс для работы с API ботов
 * Предоставляет полный набор CRUD операций
 */
export class BotService {
  /**
   * Получить список всех ботов
   */
  static async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<BotListResponse> {
    const searchParams = new URLSearchParams();
    
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.search) searchParams.append('search', params.search);
    
    const url = `${API_BASE}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || 'Ошибка при загрузке списка ботов');
    }
    
    return response.json();
  }

  /**
   * Получить бота по ID
   */
  static async getById(id: string): Promise<Bot> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при загрузке бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Создать нового бота
   */
  static async create(data: BotCreateRequest): Promise<Bot> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || 'Ошибка при создании бота');
    }
    
    return response.json();
  }

  /**
   * Обновить существующего бота
   */
  static async update(id: string, data: BotUpdateRequest): Promise<Bot> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при обновлении бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Удалить бота
   */
  static async delete(id: string): Promise<{ success: boolean }> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при удалении бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Тестировать бота
   */
  static async test(id: string): Promise<{ status: string; message: string; details?: any }> {
    const response = await fetch(`${API_BASE}/${id}/test`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при тестировании бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Получить статистику бота
   */
  static async getStats(id: string): Promise<{
    messagesProcessed: number;
    activeUsers: number;
    lastActivity: string | null;
    dailyStats: Array<{ date: string; messages: number; users: number }>;
  }> {
    const response = await fetch(`${API_BASE}/${id}/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при загрузке статистики бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Запустить бота
   */
  static async start(id: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE}/${id}/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при запуске бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Остановить бота
   */
  static async stop(id: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE}/${id}/stop`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при остановке бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Клонировать бота
   */
  static async clone(id: string, newName: string): Promise<Bot> {
    const response = await fetch(`${API_BASE}/${id}/clone`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: newName }),
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при клонировании бота с ID: ${id}`);
    }
    
    return response.json();
  }

  /**
   * Экспортировать конфигурацию бота
   */
  static async export(id: string): Promise<Blob> {
    const response = await fetch(`${API_BASE}/${id}/export`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при экспорте бота с ID: ${id}`);
    }
    
    return response.blob();
  }

  /**
   * Импортировать конфигурацию бота
   */
  static async import(file: File): Promise<Bot> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE}/import`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || 'Ошибка при импорте бота');
    }
    
    return response.json();
  }

  /**
   * Получить логи бота
   */
  static async getLogs(id: string, params?: {
    page?: number;
    limit?: number;
    level?: 'error' | 'warn' | 'info' | 'debug';
    startDate?: string;
    endDate?: string;
  }): Promise<{
    logs: Array<{
      id: string;
      timestamp: string;
      level: string;
      message: string;
      details?: any;
    }>;
    total: number;
    page: number;
    limit: number;
  }> {
    const searchParams = new URLSearchParams();
    
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.level) searchParams.append('level', params.level);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    
    const url = `${API_BASE}/${id}/logs${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const error: BotApiError = await response.json();
      throw new Error(error.message || `Ошибка при загрузке логов бота с ID: ${id}`);
    }
    
    return response.json();
  }
}