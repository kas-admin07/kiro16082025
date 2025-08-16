import { useState, useEffect, useCallback } from 'react';
import nodeDictionaryService from '../services/NodeDictionaryService';

interface NodeDefinition {
  key: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  parameters: Record<string, any>;
  code: string;
  tags: string[];
}

interface NodeCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  order: number;
}

interface UseNodeDictionaryReturn {
  nodes: NodeDefinition[];
  categories: NodeCategory[];
  isLoading: boolean;
  error: string | null;
  getNode: (key: string) => NodeDefinition | undefined;
  getNodesByCategory: (categoryId: string) => NodeDefinition[];
  searchNodes: (query: string) => NodeDefinition[];
  reload: () => Promise<void>;
  isReady: boolean;
}

export const useNodeDictionary = (): UseNodeDictionaryReturn => {
  const [nodes, setNodes] = useState<NodeDefinition[]>([]);
  const [categories, setCategories] = useState<NodeCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDictionary = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      await nodeDictionaryService.loadDictionary();
      
      setNodes(nodeDictionaryService.getAllNodes());
      setCategories(nodeDictionaryService.getCategories());
      
      console.log('📚 Словарь узлов загружен в хук:', {
        nodes: nodeDictionaryService.getAllNodes().length,
        categories: nodeDictionaryService.getCategories().length
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setError(errorMessage);
      console.error('Ошибка загрузки словаря в хуке:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Загружаем словарь при монтировании
  useEffect(() => {
    loadDictionary();
  }, [loadDictionary]);

  const getNode = useCallback((key: string) => {
    return nodeDictionaryService.getNode(key);
  }, []);

  const getNodesByCategory = useCallback((categoryId: string) => {
    return nodeDictionaryService.getNodesByCategory(categoryId);
  }, []);

  const searchNodes = useCallback((query: string) => {
    return nodeDictionaryService.searchNodes(query);
  }, []);

  const reload = useCallback(async () => {
    await loadDictionary();
  }, [loadDictionary]);

  return {
    nodes,
    categories,
    isLoading,
    error,
    getNode,
    getNodesByCategory,
    searchNodes,
    reload,
    isReady: nodeDictionaryService.isReady()
  };
};