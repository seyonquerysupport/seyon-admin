import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import SeyonMark from '../components/SeyonMark.jsx';
import { adminApi } from './api.js';

const INPUT = 'w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-11 pr-gutter-md py-gutter-sm text-body-md focus:border-light-primary dark:focus:border-dark-primary focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none';

export default function AdminLogin({ onSignedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await adminApi.login(username.trim(), password);
      setPassword('');
      onSignedIn(data.username);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex-1 w-full flex items-center justify-center px-page-margin py-gutter-xl overflow-hidden">
      {/* Seyon logo-inspired orbital background */}
      <svg viewBox="0 0 1440 900" className="pointer-events-none absolute inset-0 w-full h-full text-brand-forest opacity-40 dark:opacity-65" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="720" cy="450" r="205" fill="currentColor" fillOpacity="0.08"></circle>
        <circle cx="720" cy="450" r="265" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="280 44 170 36" className="animate-orbit-slow"></circle>
        <circle cx="720" cy="450" r="330" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="210 52 120 40 240 58" className="animate-orbit-reverse"></circle>
        <circle cx="720" cy="450" r="405" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="150 64" strokeOpacity="0.6" className="animate-orbit-slow"></circle>
        <line x1="170" y1="1000" x2="1270" y2="-100" stroke="currentColor" strokeWidth="3" strokeOpacity="0.75"></line>
        <line x1="204" y1="1000" x2="1304" y2="-100" stroke="currentColor" strokeWidth="1.75" strokeOpacity="0.55"></line>
        <line x1="990" y1="210" x2="1085" y2="115" stroke="currentColor" strokeWidth="3" strokeOpacity="0.7"></line>
        <line x1="355" y1="785" x2="450" y2="690" stroke="currentColor" strokeWidth="3" strokeOpacity="0.7"></line>
      </svg>

      <section aria-labelledby="reauth-title" className="relative z-10 w-full max-w-md mx-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden animate-surface-in">
        <div className="bg-brand-forest text-light-on-primary px-gutter-xl py-gutter-lg flex items-center gap-gutter-md">
          <div className="w-11 h-11 rounded-full bg-light-surface-container-lowest/10 border border-light-on-primary/25 flex items-center justify-center shrink-0">
            <SeyonMark className="w-7 h-7 text-dark-primary" />
          </div>
          <div>
            <h2 id="reauth-title" className="font-headline text-headline-md text-light-on-primary">Admin Sign In</h2>
            <p className="font-body text-body-md text-light-on-primary-container">Sign in to view and manage enquiries.</p>
          </div>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-gutter-xl flex flex-col gap-gutter-md">
          {error && (
            <div role="alert" className="rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-gutter-sm font-body text-body-md">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg">Admin username</span>
            <div className="relative flex items-center">
              <Icon name="person" className="absolute left-gutter-md text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none" />
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={INPUT}
              />
            </div>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg">Password</span>
            <div className="relative flex items-center">
              <Icon name="lock" className="absolute left-gutter-md text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${INPUT} pr-11`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-gutter-sm inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
              >
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} className="text-title-lg" />
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in to Enquiries'}
          </button>
        </form>
      </section>
    </main>
  );
}