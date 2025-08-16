export type ButtonLayoutType = 'top' | 'bottom' | 'side';

export interface ButtonLayoutConfig {
  type: ButtonLayoutType;
  label: string;
  description: string;
  icon: string;
}

export interface NodeWithButtonLayout {
  buttonLayout?: ButtonLayoutType;
}

export const BUTTON_LAYOUT_CONFIGS: Record<ButtonLayoutType, ButtonLayoutConfig> = {
  top: {
    type: 'top',
    label: 'Сверху',
    description: 'Кнопки отображаются в верхней части узла',
    icon: '⬆️'
  },
  bottom: {
    type: 'bottom', 
    label: 'Снизу',
    description: 'Кнопки отображаются в нижней части узла',
    icon: '⬇️'
  },
  side: {
    type: 'side',
    label: 'Сбоку',
    description: 'Кнопки отображаются справа от содержимого',
    icon: '➡️'
  }
};