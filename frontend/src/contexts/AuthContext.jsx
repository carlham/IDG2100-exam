import { createContext, useState, useEffect, useContext } from 'react';
import { checkAuthStatus, loginUser, logoutUser } from '../utils/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check authentication status on initial load
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        setLoading(true);
        console.log('Verifying authentication...');
        const userData = await checkAuthStatus();
        console.log('Auth verification result:', userData);
        if (userData && userData.user) {
          setUser(userData.user);
          console.log('User authenticated:', userData.user);
        } else {
          console.log('User data invalid:', userData);
          setUser(null);
        }
        setError(null);
      } catch (err) {
        //only log authentication errors if they're unexpected
        if (!err.message.includes('Authentication failed') && !err.message.includes('Session expired')) {
          console.error('Auth verification failed:', err);
        }
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      console.log('Logging in user:', email);
      const response = await loginUser(email, password);
      console.log('Login response:', response);
      setUser(response.user);
      console.log('User state after login:', response.user);
      setError(null);
      return response;
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setLoading(true);
      console.log('Logging out user...');
      await logoutUser();
      setUser(null);
      console.log('User logged out');
    } catch (err) {
      console.error('Logout error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Provide auth value to the context
  const authValue = {
    user,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={authValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};