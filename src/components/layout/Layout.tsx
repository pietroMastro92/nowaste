import React from 'react';
import Header from './Header';
import BottomNavigation from './BottomNavigation';
import ErrorMessage from '../common/ErrorMessage';
import { useError } from '../../store/useAppStore';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const error = useError();

  return (
    <>
      <Header />
      <main className="main">
        {error && <ErrorMessage message={error} />}
        {children}
      </main>
      <BottomNavigation />
    </>
  );
};

export default Layout; 