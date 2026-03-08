/* COMPONENT ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/App.jsx
MADE BY JAKUB OLSZEWSKI
*/

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import QuizListingPage from './pages/QuizListingPage';
import QuizFrontPage from './pages/QuizFrontPage';
import QuizQuestionPage from './pages/QuizQuestionPage';
import DemographicsPage from './pages/DemographicsPage';
import ResultsPage from './pages/ResultsPage';
import EducatorsListPage from './pages/EducatorsListPage';
import EducatorProfilePage from './pages/EducatorProfilePage';
import ForEducatorsPage from './pages/for-educators/ForEducatorsPage.jsx';
import Header from './components/Header';
import Footer from './components/Footer';
import { ThemeProvider } from './contexts/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/forgotPassword';
import ResetPassword from './pages/resetPassword';
import VerifyEmail from './components/VerifyEmail';
import AdminDashboard from './pages/AdminDashboard';
import RequestEducator from './pages/RequestEducator';
import ProfilePage from './pages/ProfilePage';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import { AdminProtectedRoute, ResearcherOrAdminProtectedRoute } from './components/RoleProtectedRoute';
import NotFound from './pages/NotFound';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <div className="app-container">
          <BrowserRouter>
            <Header />
            <Routes>
              {/*public routes*/}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/quizzes" element={<QuizListingPage />} />
              <Route path="/quizzes/:quizId" element={<QuizFrontPage />} />
              <Route path="/quizzes/:quizId/sessions/:sessionId/questions/:questionId" element={<QuizQuestionPage />} />
              <Route path="/sessions/:sessionId/demographics" element={<DemographicsPage />} />
              <Route path="/sessions/:sessionId/results" element={<ResultsPage />} />
              <Route path="/educators" element={<EducatorsListPage />} />
              <Route path="/educators/:educatorId" element={<EducatorProfilePage />} />

              <Route path="/profile" element={
              <ProtectedRoute>
              <ProfilePage />
              </ProtectedRoute>
              } />

              {/*protected routes*/}
              <Route path="/educators/dashboard/*" element={
                <ResearcherOrAdminProtectedRoute>
                  <ForEducatorsPage />
                </ResearcherOrAdminProtectedRoute>
              } />
              <Route path="/admin/dashboard" element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              } />
              <Route path="/request-educator" element={
                <ProtectedRoute>
                  <RequestEducator />
                </ProtectedRoute>
              } />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
          </BrowserRouter>
        </div>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;