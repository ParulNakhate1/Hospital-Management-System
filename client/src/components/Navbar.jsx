import React from 'react';

function Navbar({ activePage, setActivePage, user, onLogout, theme, onToggleTheme }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand-btn" onClick={() => setActivePage('home')}>
          CarePlus Hospital
        </button>

        <nav className="nav-links">
          <button
            className={`nav-btn ${activePage === 'home' ? 'active' : ''}`}
            onClick={() => setActivePage('home')}
          >
            Home
          </button>

          <button
            className={`nav-btn emergency-nav ${activePage === 'emergency' ? 'active' : ''}`}
            onClick={() => setActivePage('emergency')}
          >
            Emergency (No Login)
          </button>

          {user && user.role === 'patient' ? (
            <>
              <button
                className={`nav-btn ${activePage === 'patient' ? 'active' : ''}`}
                onClick={() => setActivePage('patient')}
              >
                Bill Payments ({user.name})
              </button>
              <button className="nav-btn" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className={`nav-btn ${activePage === 'patient' ? 'active' : ''}`}
              onClick={() => setActivePage('patient')}
            >
              Patient Login (Bills)
            </button>
          )}

          {user && user.role === 'admin' ? (
            <>
              <button
                className={`nav-btn ${activePage === 'admin' ? 'active' : ''}`}
                onClick={() => setActivePage('admin')}
              >
                Admin Portal
              </button>
              <button className="nav-btn" onClick={onLogout}>
                Admin Logout
              </button>
            </>
          ) : (
            <button
              className={`nav-btn ${activePage === 'admin' ? 'active' : ''}`}
              onClick={() => setActivePage('admin')}
            >
              Admin Portal
            </button>
          )}

          <button className="theme-toggle-btn" onClick={onToggleTheme}>
            {theme === 'light' ? 'Dark Mode (Navy)' : 'Light Mode (Sky Blue)'}
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
