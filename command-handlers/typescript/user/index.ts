/**
 * Модуль пользовательских команд
 * Содержит команды для работы с пользователями
 */

import type { CommandRegistry } from '../registry.js';

// Типы для пользовательских команд
interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

interface CreateUserParams {
  name: string;
  email: string;
}

interface UpdateUserParams {
  id: string;
  name?: string;
  email?: string;
}

interface GetUserParams {
  id: string;
}

// Простое хранилище пользователей (в реальном проекте - база данных)
const users = new Map<string, User>();

/**
 * Создает нового пользователя
 * @param params - параметры создания пользователя
 * @returns созданный пользователь
 */
async function createUser(params: CreateUserParams): Promise<User> {
  const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const user: User = {
    id,
    name: params.name,
    email: params.email,
    createdAt: new Date()
  };

  users.set(id, user);
  
  console.log(`Пользователь создан: ${user.name} (${user.email})`);
  return user;
}

/**
 * Получает пользователя по ID
 * @param params - параметры получения пользователя
 * @returns пользователь или null
 */
async function getUser(params: GetUserParams): Promise<User | null> {
  const user = users.get(params.id);
  
  if (!user) {
    throw new Error(`Пользователь с ID ${params.id} не найден`);
  }

  return user;
}

/**
 * Обновляет данные пользователя
 * @param params - параметры обновления
 * @returns обновленный пользователь
 */
async function updateUser(params: UpdateUserParams): Promise<User> {
  const user = users.get(params.id);
  
  if (!user) {
    throw new Error(`Пользователь с ID ${params.id} не найден`);
  }

  if (params.name !== undefined) {
    user.name = params.name;
  }
  
  if (params.email !== undefined) {
    user.email = params.email;
  }

  users.set(params.id, user);
  
  console.log(`Пользователь обновлен: ${user.name}`);
  return user;
}

/**
 * Удаляет пользователя
 * @param params - параметры удаления
 * @returns true если удален успешно
 */
async function deleteUser(params: GetUserParams): Promise<boolean> {
  const exists = users.has(params.id);
  
  if (!exists) {
    throw new Error(`Пользователь с ID ${params.id} не найден`);
  }

  users.delete(params.id);
  
  console.log(`Пользователь удален: ${params.id}`);
  return true;
}

/**
 * Получает список всех пользователей
 * @returns массив пользователей
 */
async function listUsers(): Promise<User[]> {
  return Array.from(users.values());
}

/**
 * Проверяет существование пользователя
 * @param params - параметры проверки
 * @returns true если пользователь существует
 */
async function userExists(params: GetUserParams): Promise<boolean> {
  return users.has(params.id);
}

/**
 * Регистрирует все команды модуля в реестре
 * @param registry - экземпляр реестра команд
 */
export function registerCommands(registry: CommandRegistry): void {
  // Регистрируем команды с префиксом "user:"
  registry.register('user:create', createUser);
  registry.register('user:get', getUser);
  registry.register('user:update', updateUser);
  registry.register('user:delete', deleteUser);
  registry.register('user:list', listUsers);
  registry.register('user:exists', userExists);
  
  console.log('Модуль пользовательских команд зарегистрирован');
}

// Экспортируем команды для прямого использования
export {
  createUser,
  getUser,
  updateUser,
  deleteUser,
  listUsers,
  userExists
};

// Экспортируем типы
export type {
  User,
  CreateUserParams,
  UpdateUserParams,
  GetUserParams
};