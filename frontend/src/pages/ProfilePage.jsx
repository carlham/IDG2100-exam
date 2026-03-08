import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UserProfile from '../components/UserProfile';
import { fetchUserProfile } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user: authUser, isAuthenticated } = useAuth();

  useEffect(() => {
    async function loadUserData() {
      try {
        if (!isAuthenticated || !authUser) {
          navigate('/login');
          return;
        }

        //get user data from API
        const userDetails = await fetchUserProfile();
        setUser(userDetails);
        setLoading(false);
      } catch (err) {
        console.error('Error loading profile:', err);
        setError(err.message || 'Failed to load user profile');
        setLoading(false);
      }
    }

    loadUserData();
  }, [navigate, isAuthenticated, authUser]);

  if (loading) {
    return <div className="loading">Loading profile...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  if (!user) {
    return <div className="error">User not found. Please <a href="/login">login</a>.</div>;
  }

  const refreshUserData = async () => {
    try {
      const userDetails = await fetchUserProfile();
      setUser(userDetails);
    } catch (err) {
      console.error('Error refreshing profile:', err);
      setError(err.message || 'Failed to refresh user profile');
    }
  };

  return <UserProfile user={user} onUserDataUpdate={refreshUserData} />;
}

export default ProfilePage;