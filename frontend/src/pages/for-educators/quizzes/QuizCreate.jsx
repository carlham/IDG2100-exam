
import { useState } from "react";
import { createQuiz } from "../../../utils/api";

function QuizCreate({ onSuccess }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    published: false,
    feedbackType: "immediate"
  });
  const [status, setStatus] = useState({
    loading: false,
    error: null,
    success: false
  });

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
      
      const result = await createQuiz(formData);
      
      setStatus({
        loading: false,
        error: null,
        success: true
      });
      
      //reset form
      setFormData({
        title: "",
        description: "",
        published: false,
        feedbackType: "immediate"
      });
      
      //navigate back to quiz list
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || "Failed to create quiz",
        success: false
      });
    }
  };

  return (
    <div className="quiz-create">
      <h3>Create a New Quiz</h3>
      
      {status.error && (
        <div className="error-message">Error: {status.error}</div>
      )}
      
      {status.success && (
        <div className="success-message">Quiz created successfully!</div>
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
            {status.loading ? "Creating..." : "Create Quiz"}
          </button>
        </div>
      </form>
      
      <div className="form-info">
        <p>After creating your quiz, you'll be able to add questions to it.</p>
      </div>
    </div>
  );
}

export default QuizCreate;