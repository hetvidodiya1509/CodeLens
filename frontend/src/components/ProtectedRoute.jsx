import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-dark-50 dark:bg-dark-950 transition-colors duration-300">
        <div className="relative flex items-center justify-center">
          {/* Animated rings for a premium glowing spin indicator */}
          <div className="absolute w-12 h-12 rounded-full border-4 border-brand-100 dark:border-brand-900 opacity-20"></div>
          <div className="w-12 h-12 rounded-full border-4 border-t-brand-500 border-r-brand-500 border-b-transparent border-l-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
