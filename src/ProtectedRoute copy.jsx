import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { useEffect } from 'react';

const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem('authToken');
  const navigate = useNavigate(); // Initialize navigate

  useEffect(() => {
    if (!user) {
      navigate('/auth/login', { replace: true });
    }
  }, [user, navigate]);

  if (!user) {
    return null; // Prevent rendering protected content before redirect
  }

  return children;
};

export default ProtectedRoute;
