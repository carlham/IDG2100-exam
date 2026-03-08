import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getQuestionsForQuiz, deleteQuestionFromQuiz } from "../../../utils/api";

function QuestionList({ quizId, onSelectQuestion }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteStatus, setDeleteStatus] = useState({ loading: false, error: null });

  useEffect(() => {
    if (quizId) {
      loadQuestions();
    }
  }, [quizId]);

  async function loadQuestions() {
    try {
      setLoading(true);
      const data = await getQuestionsForQuiz(quizId);
      setQuestions(data);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load questions");
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm("Are you sure you want to delete this question?")) {
      try {
        setDeleteStatus({ loading: true, error: null });
        await deleteQuestionFromQuiz(quizId, questionId);
        //refresh the questions list
        loadQuestions();
        setDeleteStatus({ loading: false, error: null });
      } catch (err) {
        setDeleteStatus({ loading: false, error: err.message || "Failed to delete question" });
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading questions...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  if (!quizId) {
    return (
      <div className="no-quiz-selected">
        <p>Please select a quiz to view its questions.</p>
      </div>
    );
  }

  return (
    <div className="question-list">
      <h3>Questions for Selected Quiz</h3>
      
      {error && <div className="error-message">Error: {error}</div>}
      {deleteStatus.error && <div className="error-message">Error deleting question: {deleteStatus.error}</div>}
      
      {questions.length === 0 ? (
        <p>No questions found for this quiz. Add your first question below.</p>
      ) : (
        <div className="questions-container">
          {questions.map((question) => (
            <div key={question._id} className="question-card">                <div className="question-content">
                  <h4>{question.text}</h4>
                  <div className="question-details">
                    <p><strong>Type:</strong> {question.type}</p>
                    
                    {question.stimuli && question.stimuli.length > 0 && (
                      <div className="question-stimuli">
                        <strong>Stimuli:</strong>
                        <ul>
                          {question.stimuli.map((stimulus, idx) => (
                            <li key={idx}>
                              {stimulus.name || 'Unnamed'} 
                              {question.type === 'comparison' && stimulus.label && ` (${stimulus.label})`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <div className="question-options">
                      <strong>Options:</strong>
                      <ul>
                        {question.options.map((option, index) => (
                          <li key={index} className={option.isCorrect ? "correct-option" : ""}>
                            {option.text} {option.isCorrect ? "(Correct)" : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              <div className="question-actions">
                <Link to={`/educators/dashboard/questions/edit/${quizId}/${question._id}`}>
                  <button className="secondary-button">Edit</button>
                </Link>
                <button 
                  className="danger-button" 
                  onClick={() => handleDeleteQuestion(question._id)}
                  disabled={deleteStatus.loading}
                >
                  {deleteStatus.loading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="add-question">
        <Link to={`/educators/dashboard/questions/create/${quizId}`}>
          <button className="primary-button">Add New Question</button>
        </Link>
      </div>
    </div>
  );
}

export default QuestionList;
