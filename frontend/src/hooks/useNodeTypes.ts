/**
 * React хук для работы с типами узлов через NodeTypesService
 * Предоставляет удобный интерфейс для компонентов React
 */

import { useState, useEffect, useCallback } from 'react';
import { nodeTypesService } from '../services/NodeTypesService';

interface NodeConfiguration {
  type: string;
  category: 'triggers' | 'conditions' | 'data' | 'actions' | 'integrations' | 'scenarios';
  name: string;
  description: string;
  icon: string;
  color: string;
  defaultData: Record<string, any>;
  inputs: any[];
  outputs: any[];
  version: string;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

interface UseNodeTypesReturn {
  // Состояние
  configurations: NodeConfiguration[];
  loading: boolean;
  error: string | null;
  isReady: boolean;
  
  // Методы
  getConfiguration: (nodeType: string) => NodeConfiguration | null;
  getConfigurationsByCategory: (category: string) => NodeConfiguration[];
  validateNode: (nodeType: string, nodeData: Record<string, any>) => Promise<ValidationResult>;
  refresh: () => Promise<void>;
  getStats: () => Promise<{ totalNodes: number; categories: Record<string, number> }>;
}

/**
 * Хук для работы с типами узлов
 */
export const useNodeTypes = (): UseNodeTypesReturn => {
  const [configurations, setConfigurations] = useState<NodeConfiguration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState<boolean>(false);

  /**
   * Загрузка конфигураций при монтировании компонента
   */
  useEffect(() => {
    loadConfigurations();
  }, []);

  /**
   * Загрузить конфигурации узлов
   */
  const loadConfigurations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      await nodeTypesService.loadConfigurations();
      const allConfigs = await nodeTypesService.getAllConfigurations();
      
      setConfigurations(allConfigs);
      setIsReady(nodeTypesService.isReady());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(`Ошибка загрузки типов узлов: ${errorMessage}`);
      console.error('Ошибка загрузки типов узлов:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Получить конфигурацию узла по типу
   */
  const getConfiguration = useCallback((nodeType: string): NodeConfiguration | null => {
    return configurations.find(config => config.type === nodeType) || null;
  }, [configurations]);

  /**
   * Получить конфигурации узлов по категории
   */
  const getConfigurationsByCategory = useCallback((category: string): NodeConfiguration[] => {
    return configurations.filter(config => config.category === category);
  }, [configurations]);

  /**
   * Валидировать узел
   */
  const validateNode = useCallback(async (nodeType: string, nodeData: Record<string, any>): Promise<ValidationResult> => {
    try {
      return await nodeTypesService.validateNode(nodeType, nodeData);
    } catch (err) {
      console.error('Ошибка валидации узла:', err);
      return {
        valid: false,
        errors: ['Ошибка валидации узла']
      };
    }
  }, []);

  /**
   * Обновить данные
   */
  const refresh = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      await nodeTypesService.refresh();
      const allConfigs = await nodeTypesService.getAllConfigurations();
      
      setConfigurations(allConfigs);
      setIsReady(nodeTypesService.isReady());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(`Ошибка обновления типов узлов: ${errorMessage}`);
      console.error('Ошибка обновления типов узлов:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Получить статистику
   */
  const getStats = useCallback(async () => {
    return await nodeTypesService.getStats();
  }, []);

  return {
    // Состояние
    configurations,
    loading,
    error,
    isReady,
    
    // Методы
    getConfiguration,
    getConfigurationsByCategory,
    validateNode,
    refresh,
    getStats
  };
};

export default useNodeTypes;