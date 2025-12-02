import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';

const Header: React.FC = () => {
  const location = useLocation();
  const { auth, logout } = useAppStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
    <header className="sticky top-0 z-40 bg-background/50 backdrop-blur-md supports-[backdrop-filter]:bg-background/20">
      <div className="container flex items-center justify-between h-16 px-4">
        <h1 className="text-2xl font-bold tracking-tight text-primary drop-shadow-sm">
          {getPageTitle()}
        </h1>
        <div className="flex items-center gap-2">
          {auth.currentUser && (
            <div className="relative" ref={menuRef}>
              <button
                className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-white border border-primary/20 shadow-sm hover:shadow-md transition-all"
                onClick={() => setShowUserMenu(!showUserMenu)}
                aria-label="User menu"
                aria-expanded={showUserMenu}
              >
                <span className="hidden sm:inline text-sm font-bold text-foreground mr-2">{auth.currentUser.alias}</span>
                <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground font-bold shadow-inner">
                  {auth.currentUser.alias.charAt(0).toUpperCase()}
                </span>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 mt-3 w-56 border-0 rounded-2xl bg-white text-popover-foreground shadow-xl ring-1 ring-black/5 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="px-4 py-3 bg-muted/30">
                    <div className="text-sm font-bold text-foreground">{auth.currentUser.alias}</div>
                    <div className="text-xs text-muted-foreground truncate">{auth.currentUser.email}</div>
                  </div>
                  <button
                    className="w-full text-left px-4 py-3 hover:bg-destructive/10 hover:text-destructive transition-colors font-medium text-sm"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
