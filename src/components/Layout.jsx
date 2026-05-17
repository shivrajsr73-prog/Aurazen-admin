import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-dark-900 flex items-center justify-center text-brand-cyan font-bold text-xl">Authenticating...</div>;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-dark-900 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
