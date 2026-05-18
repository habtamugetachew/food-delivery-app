import React, { useState, useEffect } from 'react';
import { Moon, Sun, Zap } from 'lucide-react';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import DriverDashboard from './components/DriverDashboard';
import { NotificationProvider } from './context/NotificationContext';
import './components/Notification.css';

const CustomCursor = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updatePos = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);
      
      const target = e.target;
      const isClickable = target.tagName.toLowerCase() === 'button' || 
                          target.tagName.toLowerCase() === 'a' || 
                          target.closest('button') || 
                          target.closest('a') ||
                          target.tagName.toLowerCase() === 'input' ||
                          target.tagName.toLowerCase() === 'select';
      setIsHovering(isClickable);
    };
    
    const handleMouseLeave = () => setIsVisible(false);
    
    window.addEventListener('mousemove', updatePos);
    document.body.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
      window.removeEventListener('mousemove', updatePos);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <>
      <div style={{
        position: 'fixed', top: pos.y, left: pos.x, width: '10px', height: '10px',
        background: 'var(--primary-color)', borderRadius: '50%',
        transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 99999,
        transition: 'transform 0.1s',
        boxShadow: '0 0 10px var(--primary-color)'
      }} />
      <div style={{
        position: 'fixed', top: pos.y, left: pos.x, 
        width: isHovering ? '60px' : '30px', 
        height: isHovering ? '60px' : '30px',
        border: `2px solid ${isHovering ? 'var(--secondary-color)' : 'var(--primary-color)'}`, 
        borderRadius: '50%',
        transform: 'translate(-50%, -50%)', pointerEvents: 'none', zIndex: 99998,
        transition: 'width 0.3s, height 0.3s, border-color 0.3s, background-color 0.3s',
        opacity: isHovering ? 0.8 : 0.5,
        backgroundColor: isHovering ? 'rgba(0, 208, 132, 0.1)' : 'transparent',
        backdropFilter: isHovering ? 'blur(2px)' : 'none'
      }} />
    </>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('isAuthenticated') === 'true';
  });
  const [user, setUser] = useState(() => {
    return sessionStorage.getItem('user') || '';
  });
  const [role, setRole] = useState(() => {
    return sessionStorage.getItem('role') || '';
  });
  const [showRegister, setShowRegister] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
    }
  }, [isDarkMode]);

  // Handle Browser Back Button for Login/Register
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state && event.state.page === 'register') {
        setShowRegister(true);
      } else {
        setShowRegister(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleToggleRegister = (show) => {
    if (show) {
      window.history.pushState({ page: 'register' }, '');
    } else if (showRegister) {
      window.history.back();
    }
    setShowRegister(show);
  };

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleLogin = (username, selectedRole) => {
    setUser(username);
    setRole(selectedRole);
    setIsAuthenticated(true);
    // Clear both storages first to prevent conflicts
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('role');
    sessionStorage.removeItem('isAuthenticated');

    // Save everything in sessionStorage so it is destroyed on tab close
    sessionStorage.setItem('user', username);
    sessionStorage.setItem('role', selectedRole);
    sessionStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser('');
    setRole('');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('role');
    sessionStorage.removeItem('isAuthenticated');
  };

  return (
    <NotificationProvider>
      <CustomCursor />
      <div 
        className="animate-float"
        onClick={toggleTheme}
        style={{
          position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999,
          display: 'flex', alignItems: 'center', gap: '8px',
          background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
          border: '1px solid var(--border-glass)', borderRadius: '30px',
          padding: '4px', cursor: 'pointer', backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)', width: '84px', height: '42px'
        }}
        title="Toggle Theme"
      >
        <div style={{
          position: 'absolute', top: '4px', left: isDarkMode ? '44px' : '4px',
          width: '32px', height: '32px', borderRadius: '50%',
          background: isDarkMode ? 'rgba(255,255,255,0.15)' : 'white', 
          transition: 'left 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
          boxShadow: isDarkMode ? 'none' : '0 2px 10px rgba(0,0,0,0.1)'
        }} />
        <div style={{ zIndex: 1, flex: 1, display: 'flex', justifyContent: 'center' }}>
          <Zap size={18} color={!isDarkMode ? '#FFD700' : 'var(--text-gray)'} style={{transition: 'color 0.3s'}} />
        </div>
        <div style={{ zIndex: 1, flex: 1, display: 'flex', justifyContent: 'center' }}>
          <Moon size={18} color={isDarkMode ? '#38BDF8' : 'var(--text-gray)'} style={{transition: 'color 0.3s'}} />
        </div>
      </div>

      {!isAuthenticated && !showRegister && <Login onLogin={handleLogin} onSwitchToRegister={() => handleToggleRegister(true)} />}
      {!isAuthenticated && showRegister && <Register onSwitchToLogin={() => handleToggleRegister(false)} />}
      
      {isAuthenticated && role === 'admin' && (
        <AdminDashboard user={user} onLogout={handleLogout} />
      )}
      
      {isAuthenticated && role === 'customer' && (
        <CustomerDashboard user={user} onLogout={handleLogout} />
      )}
      
      {isAuthenticated && role === 'driver' && (
        <DriverDashboard user={user} onLogout={handleLogout} />
      )}
    </NotificationProvider>
  );
}

export default App;
