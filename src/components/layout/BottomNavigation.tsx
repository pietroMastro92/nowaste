import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const BottomNavigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname === path;
  };

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      <Link 
        to="/dashboard" 
        className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
        aria-label="Dashboard"
      >
        <span className="material-icons nav-icon" aria-hidden="true">dashboard</span>
        <span>Dashboard</span>
      </Link>
      
      <Link 
        to="/add" 
        className={`nav-item ${isActive('/add') ? 'active' : ''}`}
        aria-label="Add item"
      >
        <span className="material-icons nav-icon" aria-hidden="true">add_circle</span>
        <span>Add</span>
      </Link>
      
      <Link 
        to="/settings" 
        className={`nav-item ${isActive('/settings') ? 'active' : ''}`}
        aria-label="Settings"
      >
        <span className="material-icons nav-icon" aria-hidden="true">settings</span>
        <span>Settings</span>
      </Link>
    </nav>
  );
};

export default BottomNavigation; 