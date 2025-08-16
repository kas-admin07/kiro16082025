import React from 'react';
import { DEFAULT_COLOR_PALETTE, ColorPalette as ColorPaletteType } from './types';
import styles from './ColorPalette.module.css';

interface ColorPaletteProps {
  selectedColor?: string;
  onColorSelect: (color: ColorPaletteType) => void;
  onClose?: () => void;
}

/**
 * Палитра цветов для выбора цвета группы
 */
const ColorPalette: React.FC<ColorPaletteProps> = ({
  selectedColor,
  onColorSelect,
  onClose
}) => {
  const handleColorClick = (color: ColorPaletteType) => {
    onColorSelect(color);
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className={styles.colorPalette}>
      <div className={styles.paletteHeader}>
        <h4>Выберите цвет группы</h4>
        {onClose && (
          <button className={styles.closeButton} onClick={onClose}>
            ✕
          </button>
        )}
      </div>
      
      <div className={styles.colorGrid}>
        {DEFAULT_COLOR_PALETTE.map((color) => (
          <button
            key={color.color}
            className={`${styles.colorButton} ${
              selectedColor === color.color ? styles.selected : ''
            }`}
            style={{
              backgroundColor: color.color,
              borderColor: color.borderColor
            }}
            onClick={() => handleColorClick(color)}
            title={color.name}
          >
            {selectedColor === color.color && (
              <span className={styles.checkmark}>✓</span>
            )}
          </button>
        ))}
      </div>
      
      <div className={styles.paletteFooter}>
        <small>Цвет можно изменить позже</small>
      </div>
    </div>
  );
};

export default ColorPalette;