import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/useAuth';
import PropTypes from "prop-types";


export const ProtectedRoute = ({ children }) => {
  const { user, logout, isTokenExpired } = useAuth();
  if (!user || isTokenExpired(user.access_token)) {
    logout();
    return <Navigate to="/" replace />;
  }

  return children;
};

ProtectedRoute.propTypes = {
    children: PropTypes.node.isRequired,
};