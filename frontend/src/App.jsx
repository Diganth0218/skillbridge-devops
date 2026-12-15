import { useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import MarketplacePage from './components/MarketplacePage';
import MatchesPage from './components/MatchesPage';
import RequestsPage from './components/RequestsPage';
import ProfilePage from './components/ProfilePage';
import AdminOverviewPage from './components/AdminOverviewPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('marketplace');
  const [checkingSession, setCheckingSession] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then((res) => {
        setUser(res.user);
        setActiveTab(res.user.role === 'admin' ? 'admin' : 'marketplace');
      })
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  function handleAuthSuccess({ token, user: loggedInUser }) {
    setToken(token);
    setUser(loggedInUser);
    setActiveTab(loggedInUser.role === 'admin' ? 'admin' : 'marketplace');
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
  }

  if (checkingSession) {
    return (
      <div className="container py-5 text-center text-muted">Loading SkillBridge session...</div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <>
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />
      {user.role === 'admin' ? (
        <AdminOverviewPage />
      ) : (
        <>
          {activeTab === 'marketplace' && <MarketplacePage />}
          {activeTab === 'matches' && <MatchesPage />}
          {activeTab === 'requests' && <RequestsPage />}
          {activeTab === 'profile' && (
            <ProfilePage
              user={user}
              onProfileUpdated={(updated) => setUser(updated)}
              onAccountDeleted={handleLogout}
            />
          )}
        </>
      )}
    </>
  );
}
