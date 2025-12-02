import React from 'react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'medium', 
  message,
  className = '' 
}) => {
  const sizeClass = {
    small: 'h-4 w-4',
    medium: 'h-6 w-6', 
    large: 'h-10 w-10'
  }[size];

  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`} role="status" aria-live="polite">
      <div className={`animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground ${sizeClass}`} aria-hidden="true"></div>
      {message && (
        <p className="text-sm opacity-80" aria-label={message}>
          {message}
        </p>
      )}
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default LoadingSpinner;


