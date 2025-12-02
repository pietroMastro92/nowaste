import React from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  actionText?: string;
  actionLink?: string;
  onAction?: () => void;
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  actionLink,
  onAction,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 border rounded-lg bg-card text-card-foreground ${className}`}>
      {icon && (
        <div className="text-4xl mb-2" aria-hidden="true">
          {icon}
        </div>
      )}
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-sm opacity-80 mt-1">{description}</p>
      {(actionText && (actionLink || onAction)) && (
        <div className="mt-4">
          {actionLink ? (
            <Link to={actionLink} className="px-3 py-2 rounded bg-primary text-primary-foreground">
              {actionText}
            </Link>
          ) : (
            <button 
              className="px-3 py-2 rounded bg-primary text-primary-foreground"
              onClick={onAction}
              type="button"
            >
              {actionText}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EmptyState;


