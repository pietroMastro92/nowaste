import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Settings } from 'lucide-react';


const BottomNavigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname === path;
  };

  return (
    <nav className="fixed bottom-6 left-4 right-4 z-50">
      <div className="bg-white/90 backdrop-blur-md rounded-full shadow-lg border border-white/50 p-2 flex justify-around items-center max-w-md mx-auto">
        <Link 
          to="/dashboard" 
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-full transition-all duration-300 ${isActive('/dashboard') ? 'bg-primary text-primary-foreground shadow-md transform scale-105' : 'text-muted-foreground hover:bg-muted'}`}
          aria-label="Dashboard"
        >
          <LayoutDashboard className="h-5 w-5" />
          <span className="text-[10px] font-bold">Dashboard</span>
        </Link>
        <Link 
          to="/add" 
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-full transition-all duration-300 ${isActive('/add') ? 'bg-primary text-primary-foreground shadow-md transform scale-105' : 'text-muted-foreground hover:bg-muted'}`}
          aria-label="Add item"
        >
          <PlusCircle className="h-5 w-5" />
          <span className="text-[10px] font-bold">Add</span>
        </Link>
        <Link 
          to="/settings" 
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-full transition-all duration-300 ${isActive('/settings') ? 'bg-primary text-primary-foreground shadow-md transform scale-105' : 'text-muted-foreground hover:bg-muted'}`}
          aria-label="Settings"
        >
          <Settings className="h-5 w-5" />
          <span className="text-[10px] font-bold">Settings</span>
        </Link>
      </div>
    </nav>
  );
};

export default BottomNavigation;
