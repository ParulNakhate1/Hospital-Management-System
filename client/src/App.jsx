import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import EmergencyPage from './components/EmergencyPage';
import PatientBillsPage from './components/PatientBillsPage';
import AdminPortalPage from './components/AdminPortalPage';

function App() {
  const [activePage, setActivePage] = useState('home');
  const [theme, setTheme] = useState(() => localStorage.getItem('hms_theme') || 'light');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hms_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hms_theme', theme);
  }, [theme]);

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  function handleAuthSuccess(token, userData) {
    localStorage.setItem('hms_token', token);
    localStorage.setItem('hms_user', JSON.stringify(userData));
    setUser(userData);
  }

  function handleLogout() {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    setUser(null);
    setActivePage('home');
  }

  return (
    <div className="app-shell">
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="main-content">
        {activePage === 'home' && <HomePage setActivePage={setActivePage} />}
        {activePage === 'emergency' && <EmergencyPage />}
        {activePage === 'patient' && (
          <PatientBillsPage
            user={user}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
          />
        )}
        {activePage === 'admin' && (
          <AdminPortalPage
            user={user}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
