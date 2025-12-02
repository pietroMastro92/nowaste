import React from 'react';
import Header from './Header';
import BottomNavigation from './BottomNavigation';
import { useError } from '../../store/useAppStore';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const error = useError();

  return (
    <div className="pb-14 min-h-screen">
      <Header />
      <main className="container py-4">
        {error && (
          <div className="mb-3 px-3 py-2 rounded bg-destructive/10 text-destructive">
            {error}
          </div>
        )}
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
};

export default Layout;
