import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Coupons from './pages/Coupons';
import Reviews from './pages/Reviews';
import Customers from './pages/Customers';
import Employees from './pages/Employees';
import AccessDenied from './pages/AccessDenied';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/access-denied" element={<AccessDenied />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/" element={<Layout />}>
            <Route index element={
              <ProtectedRoute allowedDepartments={['Sales']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="orders" element={
              <ProtectedRoute allowedDepartments={['Sales']}>
                <Orders />
              </ProtectedRoute>
            } />
            <Route path="products" element={
              <ProtectedRoute allowedDepartments={['Engineering']}>
                <Products />
              </ProtectedRoute>
            } />
            <Route path="coupons" element={
              <ProtectedRoute allowedDepartments={['Marketing']}>
                <Coupons />
              </ProtectedRoute>
            } />
            <Route path="reviews" element={
              <ProtectedRoute allowedDepartments={['Support']}>
                <Reviews />
              </ProtectedRoute>
            } />
            <Route path="customers" element={
              <ProtectedRoute allowedDepartments={['Support']}>
                <Customers />
              </ProtectedRoute>
            } />
            <Route path="employees" element={
              <ProtectedRoute allowedDepartments={[]}>
                <Employees />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
