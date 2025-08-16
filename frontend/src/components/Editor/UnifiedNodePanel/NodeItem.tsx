import React from 'react';
import { NodeItemProps } from './types';
// import UnifiedNodeRenderer from '../NodeRegistry/UnifiedNodeRenderer'; // Не используется
import { uiTranslations } from '../../../utils/moduleTranslations';
import styles from './NodeItem.module.css';

const NodeItem: React.FC<NodeItemProps> = ({
  node,
  onAdd,
  onDragStart,
  onHelpRequest
}) => {
  const handleClick = () => {
    onAdd(node.type);
  };

  const handleDragStart = (event: React.DragEvent) => {
    onDragStart(event, node.type);
  };

  const handleHelpClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (onHelpRequest) {
      onHelpRequest(node.type);
    }
  };

  return (
    <div
      className={styles.nodeItem}
      data-category={node.category}
      draggable
      onDragStart={handleDragStart}
      onClick={handleClick}
      title={node.description}
      style={{
        '--node-color': node.color || '#6366f1'
      } as React.CSSProperties}
    >
      <div className={styles.colorMarker} />
      <div className={styles.nodePreview}>
        <div className={styles.nodeIcon}>
          {node.icon}
        </div>
        <div className={styles.nodeInfo}>
          <div className={styles.nodeName}>
            {node.name}
          </div>
          <div className={styles.nodeDescription}>
            {node.description}
          </div>
        </div>
      </div>
      
      {onHelpRequest && (
        <button
          className={styles.helpButton}
          onClick={handleHelpClick}
          title={uiTranslations.nodeHelp}
        >
          ❓
        </button>
      )}
      
      <div className={styles.dragHandle}>
        ⋮⋮
      </div>
    </div>
  );
};

export default NodeItem;