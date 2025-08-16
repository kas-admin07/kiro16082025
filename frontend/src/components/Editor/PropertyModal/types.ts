import { Node } from 'reactflow';

export interface PropertyModalProps {
  isOpen: boolean;
  nodeId: string | null;
  node: Node | null;
  onClose: () => void;
  onSave: (nodeId: string, data: any) => void;
  onNodeUpdate?: (nodeId: string, data: any) => void;
}

export interface ModalState {
  isOpen: boolean;
  nodeId: string | null;
  position: ModalPosition;
  size: ModalSize;
  zIndex: number;
}

export interface ModalPosition {
  x: number;
  y: number;
  type: 'center' | 'custom';
}

export interface ModalSize {
  width: number;
  height: number;
  maxWidth?: number;
  maxHeight?: number;
}

export interface PropertyFormData {
  [key: string]: any;
}

export interface PropertyFieldConfig {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'number' | 'color' | 'file' | 'multinode';
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: (value: any) => string | null;
  description?: string;
}

export interface PropertyField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'number' | 'token' | 'multinode';
  value: any;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  required?: boolean;
  disabled?: boolean;
  platform?: string; // Для типа 'token'
  description?: string;
  validation?: {
    isValidating?: boolean;
    isValid?: boolean;
    error?: string;
    botInfo?: any;
  };
}