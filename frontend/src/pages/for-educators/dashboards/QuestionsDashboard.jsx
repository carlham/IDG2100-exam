import { useState, useEffect } from "react";
import { Link, Routes, Route, useNavigate, useParams } from "react-router-dom";
import { fetchEducatorQuizzes } from "../../../utils/api";
import { useAuth } from "../../../contexts/AuthContext";
import QuestionList from "../questions/QuestionList";
import QuestionCreate from "../questions/QuestionCreate";
import QuestionEdit from "../questions/QuestionEdit";

function QuestionsDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { quizId } = useParams();
  const { user } = useAuth();

  useEffect(() => {
    //load quizzes created by the current educator
    async function loadQuizzes() {
      try {
        if (!user || !user.id) {
          setError("User information not available. Please log in again.");
          setLoading(false);
          return;
        }

        setLoading(true);
        const data = await fetchEducatorQuizzes(user.id);
        setQuizzes(data);
        setError(null);
        
        //if we have a quizId from the URL, select that quiz
        if (quizId) {
          setSelectedQuiz(quizId);
        }
      } catch (err) {
        setError(err.message || "Failed to load quizzes");
      } finally {
        setLoading(false);
      }
    }

    loadQuizzes();
  }, [quizId, user]);

  const handleQuizChange = (e) => {
    const newQuizId = e.target.value;
    setSelectedQuiz(newQuizId);
    if (newQuizId) {
      navigate(`/educators/dashboard/questions/${newQuizId}`);
    } else {
      navigate("/educators/dashboard/questions");
    }
  };

  return (
    <div className="questions-dashboard">
      <h2>Question Management</h2>
      <p>Manage questions within your quizzes. Select a quiz to view, add, edit, or delete its questions.</p>
      
      <div className="quiz-selector">
        <label htmlFor="quiz-select">Select Quiz:</label>
        <select 
          id="quiz-select"
          value={selectedQuiz || ""}
          onChange={handleQuizChange}
          disabled={loading}
        >
          <option value="">-- Select a Quiz --</option>
          {quizzes.map(quiz => (
            <option key={quiz._id} value={quiz._id}>
              {quiz.title}
            </option>
          ))}
        </select>
        
        <Link to="/educators/dashboard/quizzes">
          <button className="secondary-button">Manage Quizzes</button>
        </Link>
      </div>
      
      {error && <div className="error-message">Error: {error}</div>}
      
      <Routes>
        <Route index element={
          <div className="select-quiz-prompt">
            <p>Please select a quiz from the dropdown above to manage its questions.</p>
            <div className="dashboard-info">
              <h3>About Question Management</h3>
              <p>Questions are always associated with a specific quiz. To create or edit questions, you first need to select or create a quiz.</p>
              <p>Each question can include:</p>
              <ul>
                <li>Question text</li>
                <li>Multiple choice options</li>
                <li>A correct answer designation</li>
                <li>An optional stimulus (image, video, or text)</li>
              </ul>
            </div>
          </div>
        } />
        <Route path=":quizId" element={<QuestionList quizId={selectedQuiz} />} />
        <Route path="create/:quizId" element={<QuestionCreate onSuccess={() => navigate(`/educators/dashboard/questions/${selectedQuiz}`)} />} />
        <Route path="edit/:quizId/:questionId" element={<QuestionEdit onSuccess={() => navigate(`/educators/dashboard/questions/${selectedQuiz}`)} />} />
      </Routes>
    </div>
  );
}

export default QuestionsDashboard;
