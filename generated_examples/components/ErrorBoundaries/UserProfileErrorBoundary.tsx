import React from 'react';

interface UserProfileErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

interface UserProfileErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class UserProfileErrorBoundary extends React.Component<UserProfileErrorBoundaryProps, UserProfileErrorBoundaryState> {
  constructor(props: UserProfileErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): UserProfileErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('UserProfileErrorBoundary Error:', error, errorInfo);
    // Отправка ошибки в систему мониторинга
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error!} resetError={this.resetError} />;
      }

      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h3>Ошибка загрузки профиля пользователя</h3>
          <p>Попробуйте перезагрузить страницу или обратитесь к администратору.</p>
          <button onClick={this.resetError}>
            Попробовать снова
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default UserProfileErrorBoundary;
