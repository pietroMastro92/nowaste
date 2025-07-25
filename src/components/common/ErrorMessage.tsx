import React from 'react';
import { useAppStore } from '../../store/useAppStore';

interface ErrorMessageProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  onDismiss,
  className = '' 
}) => {
  const clearError = useAppStore(state => state.clearError);

  const handleDismiss = () => {
    if (onDismiss) {
      onDismiss();
    } else {
      clearError();
    }
  };

  return (
    <div 
      className={`error-message ${className}`} 
      role="alert" 
      aria-live="assertive"
    >
      <span>{message}</span>
      <button
        className="btn btn-icon-only"
        onClick={handleDismiss}
        aria-label="Dismiss error"
        type="button"
      >
        ✕
      </button>
    </div>
  );
};

export default ErrorMessage; 