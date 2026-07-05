import React, { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isAuthPage = ['/login', '/register', '/owner/register'].includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      {/* pt-16 offsets the fixed navbar height; Home page hero handles its own padding */}
      <main className={`flex-grow ${isHome ? '' : 'pt-16'}`} role="main">
        {children}
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
};
