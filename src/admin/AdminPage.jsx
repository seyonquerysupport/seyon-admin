import { useCallback, useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import SeyonMark from '../components/SeyonMark.jsx';
import { adminApi } from './api.js';
import AdminLogin from './AdminLogin.jsx';
import AdminDashboard from './AdminDashboard.jsx';

export default function AdminPage() {
  const [authState, setAuthState] = useState('checking'); // checking | signed-out | signed-in
  const [username, setUsername] = useState('');
  const [dbOnline, setDbOnline] = useState(null);

  // Keep the admin area out of search results
  useEffect(() => {
    document.title = 'Enquiries Dashboard | Seyon Business Solutions Admin';
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
  }, []);

  // Check for an existing session when the page opens
  useEffect(() => {
    adminApi
      .me()
      .then((data) => {
        setUsername(data.username);
        setAuthState('signed-in');
      })
      .catch(() => setAuthState('signed-out'));
  }, []);

  const handleSignedIn = (name) => {
    setUsername(name);
    setAuthState('signed-in');
  };

  const handleSessionExpired = useCallback(() => {
    setUsername('');
    setDbOnline(null);
    setAuthState('signed-out');
  }, []);

  const handleSignOut = async () => {
    try {
      await adminApi.logout();
    } catch (_) {}
    handleSessionExpired();
  };

  const isSignedIn = authState === 'signed-in';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-secondary-container selection:text-light-on-secondary-container overflow-x-clip">
      {/* Sticky Forest-Green Admin Header */}
      <header className="sticky top-0 z-40 bg-brand-forest text-light-on-primary border-b border-light-on-primary/15">
        <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <SeyonMark className="w-9 h-9 text-light-on-primary shrink-0" />
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="font-title text-title-lg text-light-on-primary tracking-tight truncate">Seyon Business Solutions</span>
              <span className="hidden sm:inline-flex px-gutter-sm py-gutter-xs rounded-full bg-light-primary/70 border border-light-on-primary/20 font-label text-label-sm text-dark-primary shrink-0">Admin Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {isSignedIn && dbOnline !== null && (
              <div className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary/60 border border-light-on-primary/20">
                <span className="material-symbols-outlined text-label-lg text-dark-primary" aria-hidden="true">database</span>
                <span className="font-label text-label-sm text-light-on-primary">{dbOnline ? 'MongoDB Connected' : 'MongoDB Offline'}</span>
              </div>
            )}
            {isSignedIn && (
              <div className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary/40 border border-light-on-primary/15">
                <span className="material-symbols-outlined text-label-lg text-dark-primary" aria-hidden="true">verified_user</span>
                <span className="font-label text-label-sm text-light-on-primary">{username}</span>
              </div>
            )}
            <button
              type="button"
              aria-label="Toggle light or dark theme"
              onClick={() => document.documentElement.classList.toggle('dark')}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-on-primary/20 bg-light-primary/40 text-light-on-primary transition-transform duration-state-change ease-state-change hover:bg-light-primary/70 active:scale-95"
            >
              <Icon name="contrast" className="text-title-lg" />
            </button>
            {isSignedIn && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-primary text-dark-on-primary font-label text-label-lg transition-transform duration-state-change ease-state-change hover:opacity-90 active:scale-95"
              >
                <Icon name="logout" className="text-title-lg" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {authState === 'checking' && (
        <main className="flex-1 flex items-center justify-center px-page-margin py-gutter-xl">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Checking your session...</p>
        </main>
      )}

      {authState === 'signed-out' && <AdminLogin onSignedIn={handleSignedIn} />}

      {isSignedIn && (
        <AdminDashboard
          onSessionExpired={handleSessionExpired}
          onLoadResult={setDbOnline}
        />
      )}

      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant py-gutter-md px-page-margin">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="font-body text-body-md text-center sm:text-left">Seyon Business Solutions — Internal Enquiry Portal</span>
          <span className="font-label text-label-sm text-center sm:text-right">GET /api/admin/enquiries • PATCH /api/admin/enquiries/:id</span>
        </div>
      </footer>
    </div>
  );
}