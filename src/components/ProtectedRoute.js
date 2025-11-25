import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, userData } = useAuth();

  if (!currentUser) {
    return <Navigate to="/register" />;
  }

  if (adminOnly && userData?.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return children;
}