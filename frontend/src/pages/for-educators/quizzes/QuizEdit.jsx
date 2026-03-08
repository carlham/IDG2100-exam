
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { fetchQuizDetails, updateQuiz, getQuestionsForQuiz, deleteQuestionFromQuiz } from "../../../utils/api";

function QuizEdit({ onSuccess }) {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    published: false,
    feedbackType: "immediate"
  });
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState({
    loading: false,
    error: null,
    success: false
  });
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionDeleteStatus, setQuestionDeleteStatus] = useState({ 
    loading: false, 
    error: null,
    deletingId: null
  });

  //fetch quiz details on component mount
  useEffect(() => {
    async function loadQuizDetails() {
      try {
        setStatus({ loading: true, error: null, success: false });
        const quizData = await fetchQuizDetails(quizId);
        setQuiz(quizData);
        setFormData({
          title: quizData.title || "",
          description: quizData.description || "",
          published: quizData.published || false,
          feedbackType: quizData.feedbackType || "immediate"
        });
        setStatus({ loading: false, error: null, success: false });
      } catch (err) {
        setStatus({
          loading: false,
          error: err.message || "Failed to load quiz details",
          success: false
        });
      }
    }

    if (quizId) {
      loadQuizDetails();
    }
  }, [quizId]);

  //fetch questions for the quiz
  useEffect(() => {
    async function loadQuestions() {
      try {
        setQuestionsLoading(true);
        const questionsData = await getQuestionsForQuiz(quizId);
        setQuestions(questionsData);
      } catch (err) {
        console.error("Failed to load questions:", err);
      } finally {
        setQuestionsLoading(false);
      }
    }

    if (quizId) {
      loadQuestions();
    }
  }, [quizId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setStatus({ loading: true, error: null, success: false });
      
      await updateQuiz(quizId, formData);
      
      setStatus({
        loading: false,
        error: null,
        success: true
      });
      
      //navigate back to quiz list
      if (onSuccess) {
        //small delay to show success message
        const updatedQuiz = await fetchQuizDetails(quizId);
        setTimeout(() => {
          onSuccess(updateQuiz);
        }, 1500);
      }
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || "Failed to update quiz",
        success: false
      });
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (window.confirm("Are you sure you want to delete this question? This action cannot be undone.")) {
      try {
        setQuestionDeleteStatus({ 
          loading: true, 
          error: null,
          deletingId: questionId 
        });
        
        await deleteQuestionFromQuiz(quizId, questionId);
        
        //remove the question from the state
        setQuestions(questions.filter(q => q._id !== questionId));
        
        setQuestionDeleteStatus({ 
          loading: false, 
          error: null,
          deletingId: null 
        });
      } catch (err) {
        setQuestionDeleteStatus({
          loading: false,
          error: err.message || "Failed to delete question",
          deletingId: null
        });
      }
    }
  };

  if (status.loading && !quiz) {
    return <div className="loading">Loading quiz details...</div>;
  }

  if (status.error && !quiz) {
    return <div className="error-message">Error: {status.error}</div>;
  }

  return (
    <div className="quiz-edit">
      <h3>Edit Quiz</h3>
      
      {status.error && (
        <div className="error-message">Error: {status.error}</div>
      )}
      
      {status.success && (
        <div className="success-message">Quiz updated successfully!</div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Quiz Title:</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="form-control"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="form-control"
            rows="4"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="feedbackType">Feedback Type:</label>
          <select
            id="feedbackType"
            name="feedbackType"
            value={formData.feedbackType}
            onChange={handleChange}
            className="form-control"
          >
            <option value="immediate">Immediate Feedback</option>
            <option value="end-of-quiz">End of Quiz Feedback</option>
          </select>
          <small className="form-text">
            Immediate feedback shows results after each question. End of quiz feedback shows results only after the entire quiz is completed.
          </small>
        </div>
        
        <div className="form-group checkbox">
          <label>
            <input
              type="checkbox"
              name="published"
              checked={formData.published}
              onChange={handleChange}
            />
            Publish Quiz (make it available to participants)
          </label>
        </div>
        
        <div className="form-actions">
          <button 
            type="submit" 
            className="primary-button"
            disabled={status.loading}
          >
            {status.loading ? "Updating..." : "Update Quiz"}
          </button>
        </div>
      </form>
      
      <div className="questions-section">
        <h4>Questions</h4>
        
        {questionDeleteStatus.error && (
          <div className="error-message">Error deleting question: {questionDeleteStatus.error}</div>
        )}
        
        {questionsLoading ? (
          <div className="loading">Loading questions...</div>
        ) : questions.length > 0 ? (
          <div className="questions-list">
            {questions.map((question, index) => (
              <div key={question._id} className="question-item">
                <div className="question-header">
                  <h5>Question {index + 1}</h5>
                  <div className="question-actions">
                    <button 
                      className="delete-button"
                      onClick={() => handleDeleteQuestion(question._id)}
                      disabled={questionDeleteStatus.loading && questionDeleteStatus.deletingId === question._id}
                    >
                      {questionDeleteStatus.loading && questionDeleteStatus.deletingId === question._id ? 
                        "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
                <div className="question-content">
                  <p><strong>Question Text:</strong> {question.text}</p>
                  <p><strong>Type:</strong> {question.type}</p>
                  <p><strong>Stimuli:</strong> {question.stimuli ? question.stimuli.length : 0}</p>
                  <p><strong>Options:</strong> {question.options ? question.options.length : 0}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No questions found for this quiz. Add questions to make your quiz complete.</p>
        )}
      </div>
    </div>
  );
}

export default QuizEdit;