export interface NodeCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface NodeDefinition {
  type: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color?: string;
  defaultData: any;
  tags: string[];
}

export interface UnifiedNodePanelProps {
  onNodeAdd: (nodeType: string, position?: { x: number; y: number }) => void;
  onNodeHelpRequest?: (nodeType: string) => void;
  className?: string;
}

export interface NodeItemProps {
  node: NodeDefinition;
  onAdd: (nodeType: string) => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
  onHelpRequest?: (nodeType: string) => void;
}