import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';

const Header: React.FC = () => {
  const location = useLocation();
  const { auth, logout } = useAppStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'Dashboard';
      case '/add':
        return 'Add Item';
      case '/settings':
        return 'Settings';
      default:
        if (location.pathname.startsWith('/edit/')) {
          return 'Edit Item';
        }
        return 'NoWaste';
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  return (
    <header className="header">
      <h1 className="header-title">
        {getPageTitle()}
      </h1>
      <div className="header-actions">
        {auth.currentUser && (
          <div className="user-menu-container" ref={menuRef}>
            <button
              className="user-menu-trigger"
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-label="User menu"
              aria-expanded={showUserMenu}
            >
              <span className="user-avatar">
                {auth.currentUser.alias.charAt(0).toUpperCase()}
              </span>
              <span className="user-name">{auth.currentUser.alias}</span>
              <span className={`user-menu-arrow ${showUserMenu ? 'open' : ''}`}>
                ▼
              </span>
            </button>
            
            {showUserMenu && (
              <div className="user-menu-dropdown">
                <div className="user-menu-header">
                  <div className="user-menu-name">{auth.currentUser.alias}</div>
                  <div className="user-menu-email">{auth.currentUser.email}</div>
                </div>
                <div className="user-menu-divider"></div>
                <button
                  className="user-menu-item"
                  onClick={handleLogout}
                >
                  <span className="user-menu-icon">🚪</span>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header; 