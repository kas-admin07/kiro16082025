/**
 * Экспорт всех специализированных форм узлов
 */

export { default as SendMessageForm } from './SendMessageForm';
export { default as InlineKeyboardForm } from './InlineKeyboardForm';
export { default as CommandTriggerForm } from './CommandTriggerForm';
export { default as TextConditionForm } from './TextConditionForm';
export { default as UserConditionForm } from './UserConditionForm';
export { default as SaveDataForm } from './SaveDataForm';
export { default as LoadDataForm } from './LoadDataForm';
export { default as HttpRequestForm } from './HttpRequestForm';
export { default as SendPhotoForm } from './SendPhotoForm';
export { default as WebhookTriggerForm } from './WebhookTriggerForm';
export { default as SwitchConditionForm } from './SwitchConditionForm';

// Типы для форм
export interface NodeFormProps {
  formData: any;
  onChange: (key: string, value: any) => void;
  disabled?: boolean;
}