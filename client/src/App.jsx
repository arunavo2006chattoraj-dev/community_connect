import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';

// Pages
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import LoginRegister from './pages/LoginRegister';
import DashboardIndex from './pages/Dashboard/index';

// Shared Shell Components
import Navbar from './components/Navbar';
import Loader from './components/ui/Loader';

const NavigationRouter = () => {
  const { user, loading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  // Sync state on history push/pops
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  if (loading) {
    return <Loader fullPage={true} />;
  }

  // Render correct page view
  const renderView = () => {
    switch (currentPath) {
      case '/':
        return (
          <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300 flex flex-col">
            <Navbar currentPath="/" />
            <LandingPage />
          </div>
        );

      case '/about':
        return (
          <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300 flex flex-col">
            <Navbar currentPath="/about" />
            <AboutPage />
          </div>
        );

      case '/login':
      case '/register':
        return (
          <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300 flex flex-col">
            <Navbar currentPath="/login" />
            <LoginRegister />
          </div>
        );

      // Workspace deep-links (renders our dashboard index shell with deep links)
      case '/dashboard':
      case '/issues':
      case '/skills':
      case '/volunteers':
      case '/notifications':
      case '/profile':
        return <DashboardIndex />;

      default:
        // Fallback to Home
        return (
          <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300 flex flex-col">
            <Navbar currentPath="/" />
            <LandingPage />
          </div>
        );
    }
  };

  return renderView();
};

export const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <NavigationRouter />
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
