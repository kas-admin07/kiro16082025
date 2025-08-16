/**
 * Хук для миграции данных модулей в SimplifiedEditor
 * Обеспечивает автоматическую миграцию при загрузке данных
 */

import { useState, useCallback, useEffect } from 'react';
import { Node, Edge } from 'reactflow';
import ModuleDataMigration, { ModuleData } from '../utils/ModuleDataMigration';

interface MigrationState {
  isLoading: boolean;
  isCompleted: boolean;
  hasError: boolean;
  error: string | null;
  stats: {
    colorZones: { original: number; migrated: number };
    edgeLabels: { original: number; migrated: number };
    expandedNodes: { original: number; migrated: number };
    buttonLayouts: { original: number; migrated: number };
  } | null;
}

interface UseModuleDataMigrationResult {
  migrationState: MigrationState;
  migrateData: (data: any, nodes: Node[], edges: Edge[]) => Promise<ModuleData>;
  migrateBotData: (botData: any) => Promise<any>;
  restoreFromBackup: (backupKey: string) => Promise<any | null>;
  getBackupList: () => Array<{ key: string; timestamp: string; type: string }>;
  cleanupOldBackups: () => number;
  resetMigrationState: () => void;
}

export const useModuleDataMigration = (): UseModuleDataMigrationResult => {
  const [migrationState, setMigrationState] = useState<MigrationState>({
    isLoading: false,
    isCompleted: false,
    hasError: false,
    error: null,
    stats: null
  });

  /**
   * Мигрирует данные модулей
   */
  const migrateData = useCallback(async (
    data: any, 
    nodes: Node[], 
    edges: Edge[]
  ): Promise<ModuleData> => {
    setMigrationState(prev => ({
      ...prev,
      isLoading: true,
      hasError: false,
      error: null
    }));

    try {
      // Проверяем, нужна ли миграция
      if (!ModuleDataMigration.needsMigration(data)) {
        console.log('Миграция данных модулей не требуется');
        
        // Конвертируем в нужный формат
        const moduleData: ModuleData = {
          buttonLayouts: data.buttonLayouts || {},
          edgeLabels: data.edgeLabels || {},
          colorZones: data.colorZones || [],
          expandedNodes: new Set(data.expandedNodes || [])
        };

        setMigrationState(prev => ({
          ...prev,
          isLoading: false,
          isCompleted: true
        }));

        return moduleData;
      }

      console.log('Начинаем миграцию данных модулей...');

      // Выполняем миграцию
      const migratedData = ModuleDataMigration.migrateModuleData(data, nodes, edges);

      // Валидируем результат
      const validation = ModuleDataMigration.validateMigratedData(migratedData);
      if (!validation.isValid) {
        throw new Error(`Ошибка валидации мигрированных данных: ${validation.errors.join(', ')}`);
      }

      // Получаем статистику
      const stats = ModuleDataMigration.getMigrationStats(data, migratedData);

      // Конвертируем в формат ModuleData
      const moduleData: ModuleData = {
        buttonLayouts: migratedData.buttonLayouts,
        edgeLabels: migratedData.edgeLabels,
        colorZones: migratedData.colorZones,
        expandedNodes: migratedData.expandedNodes
      };

      setMigrationState(prev => ({
        ...prev,
        isLoading: false,
        isCompleted: true,
        stats
      }));

      console.log('Миграция данных модулей завершена успешно:', stats);
      return moduleData;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка миграции';
      
      console.error('Ошибка миграции данных модулей:', error);
      
      setMigrationState(prev => ({
        ...prev,
        isLoading: false,
        hasError: true,
        error: errorMessage
      }));

      // В случае ошибки возвращаем пустые данные
      return {
        buttonLayouts: {},
        edgeLabels: {},
        colorZones: [],
        expandedNodes: new Set()
      };
    }
  }, []);

  /**
   * Мигрирует данные бота целиком
   */
  const migrateBotData = useCallback(async (botData: any): Promise<any> => {
    setMigrationState(prev => ({
      ...prev,
      isLoading: true,
      hasError: false,
      error: null
    }));

    try {
      const migratedBotData = ModuleDataMigration.migrateBotConfiguration(botData);
      
      setMigrationState(prev => ({
        ...prev,
        isLoading: false,
        isCompleted: true
      }));

      return migratedBotData;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка миграции данных бота';
      
      console.error('Ошибка миграции данных бота:', error);
      
      setMigrationState(prev => ({
        ...prev,
        isLoading: false,
        hasError: true,
        error: errorMessage
      }));

      // В случае ошибки возвращаем исходные данные
      return botData;
    }
  }, []);

  /**
   * Восстанавливает данные из резервной копии
   */
  const restoreFromBackup = useCallback(async (backupKey: string): Promise<any | null> => {
    setMigrationState(prev => ({
      ...prev,
      isLoading: true,
      hasError: false,
      error: null
    }));

    try {
      const restoredData = ModuleDataMigration.restoreFromBackup(backupKey);
      
      setMigrationState(prev => ({
        ...prev,
        isLoading: false,
        isCompleted: true
      }));

      return restoredData;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка восстановления данных';
      
      console.error('Ошибка восстановления из резервной копии:', error);
      
      setMigrationState(prev => ({
        ...prev,
        isLoading: false,
        hasError: true,
        error: errorMessage
      }));

      return null;
    }
  }, []);

  /**
   * Получает список резервных копий
   */
  const getBackupList = useCallback(() => {
    return ModuleDataMigration.getBackupList();
  }, []);

  /**
   * Очищает старые резервные копии
   */
  const cleanupOldBackups = useCallback(() => {
    return ModuleDataMigration.cleanupOldBackups();
  }, []);

  /**
   * Сбрасывает состояние миграции
   */
  const resetMigrationState = useCallback(() => {
    setMigrationState({
      isLoading: false,
      isCompleted: false,
      hasError: false,
      error: null,
      stats: null
    });
  }, []);

  // Автоматическая очистка старых резервных копий при монтировании
  useEffect(() => {
    const cleanup = () => {
      try {
        const cleanedCount = ModuleDataMigration.cleanupOldBackups();
        if (cleanedCount > 0) {
          console.log(`Автоматически очищено ${cleanedCount} старых резервных копий`);
        }
      } catch (error) {
        console.warn('Ошибка автоматической очистки резервных копий:', error);
      }
    };

    // Выполняем очистку через небольшую задержку
    const timeoutId = setTimeout(cleanup, 1000);

    return () => clearTimeout(timeoutId);
  }, []);

  return {
    migrationState,
    migrateData,
    migrateBotData,
    restoreFromBackup,
    getBackupList,
    cleanupOldBackups,
    resetMigrationState
  };
};

export default useModuleDataMigration;