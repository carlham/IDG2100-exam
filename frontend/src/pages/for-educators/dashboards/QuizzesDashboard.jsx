import { useState, useEffect } from "react";
import { Link, Routes, Route, useNavigate } from "react-router-dom";
import QuizList from "../quizzes/QuizList";
import QuizCreate from "../quizzes/QuizCreate";
import QuizEdit from "../quizzes/QuizEdit";
import QuizAnalytics from "../analytics/QuizAnalytics";
import { fetchEducatorQuizzes } from "../../../utils/api";
import { useAuth } from "../../../contexts/AuthContext";

function QuizzesDashboard() {
  //get user from Auth context
  const { user } = useAuth();
  console.log("Current user from context:", user);
  const educatorId = user?.id; //access ID safely with optional chaining
  
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  
  const loadQuizzes = async () => {
    try {
      if (!educatorId) {
        console.error("User ID missing in Auth context");
        setError("User ID not found. Please login again or refresh the page.");
        setLoading(false);
        return;
      }
      
      console.log(`Attempting to load quizzes for educator ID: ${educatorId}`);
      setLoading(true);
      const data = await fetchEducatorQuizzes(educatorId);
      console.log("Quizzes loaded successfully:", data);
      setQuizzes(data);
      setError(null);
    } catch (err) {
      console.error("Error loading quizzes:", err);
      setError(err.message || "Failed to load quizzes. Try refreshing the page.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    loadQuizzes();
    navigate("/educators/dashboard/quizzes");
  };
  
  useEffect(() => {
    if (user) {
      console.log("User data changed, reloading quizzes");
      loadQuizzes();
    }
  }, [user, educatorId]); //reload when user or educatorId changes

  return (
    <div className="quizzes-dashboard">
      <h2>Quiz Management</h2>
      <div className="dashboard-actions">
        <Link to="/educators/dashboard/quizzes/create">
          <button className="primary-button">Create New Quiz</button>
        </Link>
        <Link to="/educators/dashboard/quizzes/analytics">
          <button className="secondary-button">View Analytics</button>
        </Link>
      </div>

      <Routes>
        <Route index element={<QuizList quizzes={quizzes} loading={loading} error={error} />} />
        <Route path="create" element={<QuizCreate onSuccess={handleSuccess} />} />
        <Route path=":quizId/edit" element={<QuizEdit onSuccess={handleSuccess} />} />
        <Route path="analytics" element={<QuizAnalytics quizzes={quizzes} />} />
      </Routes>
    </div>
  );
}

export default QuizzesDashboard;
