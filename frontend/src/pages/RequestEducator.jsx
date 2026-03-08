import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ResearcherRequestForm from "../components/ResearcherRequestForm";
import { useAuth } from '../contexts/AuthContext';

function RequestEducator() {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        } else if (user.role === "researcher" || user.role === "admin") {
            navigate('/quizzes');
        }
    }, [user, isAuthenticated, navigate]);
    
    return (
        <div className="request-educator-page">
          <div className="container">
            <h1>Become an Educator</h1>
            <p className="description">
              To create quizzes on our platform, you need to have educator privileges. 
              Please fill out the form below to request educator status.
            </p>
            
            <div className="benefits-section">
              <h2>Benefits of Being an Educator</h2>
              <ul>
                <li>Create interactive quizzes for your students</li>
                <li>Access detailed analytics on student performance</li>
                <li>Build a repository of educational content</li>
                <li>Contribute to the educational community</li>
              </ul>
            </div>
            
            <div className="form-container">
              <ResearcherRequestForm />
            </div>
          </div>
        </div>
    );
}
    
export default RequestEducator;