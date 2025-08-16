import type { Node, Edge } from 'reactflow';
import { formatErrorMessage } from './errorTranslations';
// import { BaseNode } from '../types/nodes';

export interface ValidationError {
  id: string;
  type: 'error' | 'warning';
  message: string;
  nodeId?: string;
  edgeId?: string;
  details?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export class SchemaValidator {
  private nodes: Node[];
  private edges: Edge[];

  constructor(nodes: Node[], edges: Edge[]) {
    this.nodes = nodes;
    this.edges = edges;
  }

  validate(): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    // Проверка на пустую схему
    if (this.nodes.length === 0) {
      warnings.push({
        id: 'empty-schema',
        type: 'warning',
        message: 'Схема не содержит узлов'
      });
      return { isValid: true, errors, warnings }; // Пустая схема не является ошибкой
    }

    // Проверка на дублирующиеся ID узлов
    const nodeIds = this.nodes.map(n => n.id);
    const duplicateIds = nodeIds.filter((id, index) => nodeIds.indexOf(id) !== index);
    if (duplicateIds.length > 0) {
      duplicateIds.forEach(id => {
        errors.push({
          id: `duplicate-node-${id}`,
          type: 'error',
          message: formatErrorMessage('Duplicate node ID', id),
          nodeId: id
        });
      });
    }

    // Проверка на узлы без позиции
    this.nodes.forEach(node => {
      if (!node.position || typeof node.position.x !== 'number' || typeof node.position.y !== 'number') {
        warnings.push({
          id: `no-position-${node.id}`,
          type: 'warning',
          message: `Узел "${node.data?.label || node.id}" не имеет корректной позиции`,
          nodeId: node.id
        });
      }
    });

    // Проверка на изолированные узлы (кроме стартовых)
    this.nodes.forEach(node => {
      const hasIncoming = this.edges.some(edge => edge.target === node.id);
      const hasOutgoing = this.edges.some(edge => edge.source === node.id);
      const isStartNode = node.type === 'entry-point' || node.type === 'start' || 
                         node.data?.triggerType === 'start_command';
      
      if (!hasIncoming && !hasOutgoing && this.nodes.length > 1 && !isStartNode) {
        warnings.push({
          id: `isolated-${node.id}`,
          type: 'warning',
          message: `Узел "${node.data?.label || node.id}" изолирован`,
          nodeId: node.id,
          details: 'Узел не имеет входящих или исходящих соединений'
        });
      }
    });

    // Проверка на недействительные соединения
    this.edges.forEach(edge => {
      const sourceNode = this.nodes.find(n => n.id === edge.source);
      const targetNode = this.nodes.find(n => n.id === edge.target);
      
      if (!sourceNode) {
        errors.push({
          id: `invalid-source-${edge.id}`,
          type: 'error',
          message: formatErrorMessage('Source node not found', edge.source),
          edgeId: edge.id,
          details: `Исходный узел с ID "${edge.source}" не найден в схеме`
        });
      }
      
      if (!targetNode) {
        errors.push({
          id: `invalid-target-${edge.id}`,
          type: 'error',
          message: formatErrorMessage('Target node not found', edge.target),
          edgeId: edge.id,
          details: `Целевой узел с ID "${edge.target}" не найден в схеме`
        });
      }
    });

    // Проверка на циклические соединения
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const hasCycle = (nodeId: string): boolean => {
      if (recursionStack.has(nodeId)) return true;
      if (visited.has(nodeId)) return false;
      
      visited.add(nodeId);
      recursionStack.add(nodeId);
      
      const outgoingEdges = this.edges.filter(edge => edge.source === nodeId);
      for (const edge of outgoingEdges) {
        if (hasCycle(edge.target)) return true;
      }
      
      recursionStack.delete(nodeId);
      return false;
    };
    
    this.nodes.forEach(node => {
      if (!visited.has(node.id) && hasCycle(node.id)) {
        warnings.push({
          id: `cycle-detected-${node.id}`,
          type: 'warning',
          message: formatErrorMessage('Circular dependency detected', node.data?.label || node.id),
          nodeId: node.id,
          details: 'Циклические соединения могут привести к бесконечным циклам'
        });
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}