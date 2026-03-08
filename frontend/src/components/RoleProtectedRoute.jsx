import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RoleProtectedRoute = ({ 
  children, 
  requiredRoles, 
  redirectTo = '/login',
  fallback = <div>Loading...</div>,
  redirectOnDenied = true
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  
  //show loading state while authentication is being checked
  if (loading) {
    return fallback;
  }
  
  //redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }
  
  //ensure requiredRoles is always an array for consistent checking
  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  
  //check if user has one of the required roles
  const hasRequiredRole = roles.includes(user.role);
  
  if (!hasRequiredRole) {
    //if redirectOnDenied is true, redirect to home page
    if (redirectOnDenied) {
      return <Navigate to="/" replace />;
    }
}
  //user has the required role, render the protected content
  return children;
};

//convenience components for specific roles
export const AdminProtectedRoute = ({ children, ...props }) => (
  <RoleProtectedRoute requiredRoles="admin" {...props}>
    {children}
  </RoleProtectedRoute>
);

export const ResearcherProtectedRoute = ({ children, ...props }) => (
  <RoleProtectedRoute requiredRoles="researcher" {...props}>
    {children}
  </RoleProtectedRoute>
);

export const ResearcherOrAdminProtectedRoute = ({ children, ...props }) => (
  <RoleProtectedRoute requiredRoles={['researcher', 'admin']} {...props}>
    {children}
  </RoleProtectedRoute>
);

export default RoleProtectedRoute;
