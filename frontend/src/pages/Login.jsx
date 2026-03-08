import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginResponse, setLoginResponse] = useState(null);
  const navigate = useNavigate();
  const { login, user } = useAuth();
  
  console.log("Current auth state in Login page:", { user });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    setLoginResponse(null);
    
    try {
      console.log('Submitting login with:', email);
      const response = await login(email, password);
      setLoginResponse(response);
      
      console.log('Login successful, redirecting based on role:', response.user.role);
      
      //redirect based on user role
      if (response.user.role === 'admin' || response.user.role === 'researcher') {
        navigate("/educators/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error('Login submission error:', error);
      setError(error.message || "Login failed, check your credentials");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Please enter your credentials to login</p>
        
        {error && <div className="auth-error">{error}</div>}
        
        {/* Debug section */}
        {loginResponse && (
          <div className="debug-info" style={{background: '#f0f0f0', padding: '10px', margin: '10px 0', fontSize: '12px'}}>
            <p>Response received: {JSON.stringify(loginResponse)}</p>
            <p>Current user state: {JSON.stringify(user)}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="auth-form">
          {/* Form inputs remain the same */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input 
              type="email" 
              id="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required 
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required 
            />
          </div>

          <button 
            type="submit" 
            className="auth-button-page"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p className="auth-link">
            <Link to="/forgot-password">Forgot your password?</Link>
          </p>

          <p className="auth-link">
            Don't have an account? <Link to="/register">Sign up!</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;