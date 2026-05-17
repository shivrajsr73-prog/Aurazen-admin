import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedDepartments }) => {
  const { currentUser, userRole, userDepartment, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center text-brand-cyan font-bold text-xl">
        Checking permissions...
      </div>
    );
  }

  // If not logged in, redirect to login page
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isOwner = userRole?.toLowerCase() === 'owner';

  // Owners always bypass all restrictions
  if (isOwner) {
    return children;
  }

  // Check department-based access
  const isDeptAllowed = allowedDepartments ? allowedDepartments.includes(userDepartment) : true;

  if (!isDeptAllowed) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
};

export default ProtectedRoute;
