/* COMPONENT ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/components/Header.jsx 
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { IoClose, IoMenu } from "react-icons/io5";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth(); //use the global auth context
  const [burgerOpen, setBurgerOpen] = useState(false);
  
  //debug - verify auth state
  console.log('Header Auth State:', { user, isAuthenticated });

  //check if the current page is an active quiz page
  const isQuizActive = /\/sessions\/.*\/questions\//.test(location.pathname) || 
                       /\/sessions\/.*\/demographics/.test(location.pathname) || 
                       /\/sessions\/.*\/results/.test(location.pathname);

  //don't render header during active quiz
  if (isQuizActive) {
    return null;
  }
  const handleLogout = async () => {
    try {
      //use the logout function from AuthContext
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleBurgerMenu = () => {
    setBurgerOpen(!burgerOpen);
  }

  return (
    <header className="app-header">
      <div className="header-logo">
        <Link to="/" className="logo-link logo-black">
          <img src="/quizapplogoBlack.png" alt="Project Logo" className="app-logo" style={{ height: '40px' }} />
        </Link>
        <Link to="/" className="logo-link logo-white">
          <img src="/quizapplogoWhite.png" alt="Project Logo" className="app-logo" style={{ height: '40px' }} />
        </Link>
        {isAuthenticated && (
          <>
            {user && (
              <li className="nav-item hello-user">Hello, {user.name}</li>
            )}
          </>
        )}
      </div>
      <div className="header-actions">
        
        <nav className="main-nav">
          <ul>
            <li className="nav-item">
              <Link to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link to="/quizzes">Quizzes</Link>
            </li>
            <li className="nav-item">
              <Link to="/educators">Educators</Link>
            </li>
            {/* Conditional rendering based on authentication status */}
            {isAuthenticated ? (
              <>
                <li className="nav-item">
                  <Link to="/profile" className="nav-link">Profile</Link>
                </li>
                {/* Show these links only when logged in */}
                {user && (user.role === 'admin' || user.role === 'researcher') && (
                  <li className="nav-item"><Link to="/educators/dashboard">Dashboard</Link></li>
                )}
                {user && user.role === 'admin' && (
                  <li className="nav-item"><Link to="/admin/dashboard">Admin Dashboard</Link></li>
                )}
                <li>
                  <button onClick={handleLogout} className="logout-button">
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                {/* Show these links only when logged out */}
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Register</Link></li>
              </>
            )}
          </ul>
          <div>
            <button className="hamburger" onClick={handleBurgerMenu}>
              <IoMenu />
            </button>
          </div>
          {burgerOpen && (
            <div className="burger-menu">
              <div className="burger-header">
                <button className="close-button" onClick={handleBurgerMenu}>
                  <IoClose />
                </button>
              </div>
              <ul>
                <li>
                  <Link to="/" onClick={handleBurgerMenu}>Home</Link>
                </li>
                <li>
                  <Link to="/quizzes" onClick={handleBurgerMenu}>Quizzes</Link>
                </li>
                <li>
                  <Link to="/educators" onClick={handleBurgerMenu}>Educators</Link>
                </li>
                {isAuthenticated ? (
                  <>
                    <li><Link to="/profile" onClick={handleBurgerMenu}>Profile</Link></li>
                    {user && (user.role === 'admin' || user.role === 'researcher') && (
                      <li><Link to="/educators/dashboard" onClick={handleBurgerMenu}>Dashboard</Link></li>
                    )}
                    {user && user.role === 'admin' && (
                      <li><Link to="/admin/dashboard" onClick={handleBurgerMenu}>Admin Dashboard</Link></li>
                    )}
                    <li><button onClick={() => {handleLogout(); handleBurgerMenu();}}>Logout</button></li>
                  </>
                ) : (
                  <>
                    <li><Link to="/login" className="auth-button" onClick={handleBurgerMenu}>Login</Link></li>
                    <li><Link to="/register" className="auth-button" onClick={handleBurgerMenu}>Register</Link></li>
                  </>
                )}
              </ul>
            </div>
          )}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

export default Header;