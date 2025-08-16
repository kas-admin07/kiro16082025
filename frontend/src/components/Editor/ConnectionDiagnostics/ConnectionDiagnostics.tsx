import React, { useEffect, useState } from 'react';
import { useReactFlow } from 'reactflow';
import styles from './ConnectionDiagnostics.module.css';

interface HandleInfo {
  nodeId: string;
  handleId: string;
  type: 'source' | 'target';
  position: { x: number; y: number };
  element?: HTMLElement;
}

interface ConnectionDiagnosticsProps {
  isVisible: boolean;
  onClose: () => void;
}

const ConnectionDiagnostics: React.FC<ConnectionDiagnosticsProps> = ({ isVisible, onClose }) => {
  const { getNodes, getEdges } = useReactFlow();
  const [handles, setHandles] = useState<HandleInfo[]>([]);
  const [diagnostics, setDiagnostics] = useState<string[]>([]);

  useEffect(() => {
    if (!isVisible) return;

    const diagnoseConnections = () => {
      const nodes = getNodes();
      const edges = getEdges();
      const foundHandles: HandleInfo[] = [];
      const issues: string[] = [];

      // Найти все handles в DOM
      nodes.forEach(node => {
        const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
        if (!nodeElement) {
          issues.push(`Узел ${node.id} не найден в DOM`);
          return;
        }

        const nodeHandles = nodeElement.querySelectorAll('.react-flow__handle');
        nodeHandles.forEach((handleElement: Element) => {
          const htmlElement = handleElement as HTMLElement;
          const rect = htmlElement.getBoundingClientRect();
          const handleId = htmlElement.getAttribute('data-handleid') || 'default';
          const handleType = htmlElement.classList.contains('source') ? 'source' : 'target';

          foundHandles.push({
            nodeId: node.id,
            handleId,
            type: handleType,
            position: { x: rect.left, y: rect.top },
            element: htmlElement
          });
        });
      });

      // Проверить соединения
      edges.forEach(edge => {
        const sourceHandle = foundHandles.find(h => 
          h.nodeId === edge.source && h.handleId === (edge.sourceHandle || 'default') && h.type === 'source'
        );
        const targetHandle = foundHandles.find(h => 
          h.nodeId === edge.target && h.handleId === (edge.targetHandle || 'default') && h.type === 'target'
        );

        if (!sourceHandle) {
          issues.push(`Не найден source handle для соединения ${edge.id}`);
        }
        if (!targetHandle) {
          issues.push(`Не найден target handle для соединения ${edge.id}`);
        }
      });

      setHandles(foundHandles);
      setDiagnostics(issues);
    };

    diagnoseConnections();
  }, [isVisible, getNodes, getEdges]);

  if (!isVisible) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <h3>Диагностика соединений</h3>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>
        
        <div className={styles.content}>
          <div className={styles.section}>
            <h4>Найденные handles ({handles.length})</h4>
            <div className={styles.handlesList}>
              {handles.map((handle, index) => (
                <div key={index} className={styles.handleItem}>
                  <span className={styles.nodeId}>{handle.nodeId}</span>
                  <span className={styles.handleType}>{handle.type}</span>
                  <span className={styles.handleId}>{handle.handleId}</span>
                  <span className={styles.position}>
                    x: {Math.round(handle.position.x)}, y: {Math.round(handle.position.y)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h4>Проблемы ({diagnostics.length})</h4>
            <div className={styles.issuesList}>
              {diagnostics.length === 0 ? (
                <div className={styles.noIssues}>✅ Проблем не обнаружено</div>
              ) : (
                diagnostics.map((issue, index) => (
                  <div key={index} className={styles.issue}>
                    ⚠️ {issue}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionDiagnostics;