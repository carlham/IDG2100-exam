
import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteQuiz } from "../../../utils/api";

function QuizList({ quizzes, loading, error }) {
  const [deleteStatus, setDeleteStatus] = useState({ loading: false, error: null });
  
  const handleDeleteQuiz = async (quizId) => {
    if (window.confirm("Are you sure you want to delete this quiz? This action cannot be undone.")) {
      try {
        setDeleteStatus({ loading: true, error: null });
        await deleteQuiz(quizId);
        //reload the page to refresh the quiz list
        window.location.reload();
      } catch (err) {
        setDeleteStatus({ loading: false, error: err.message || "Failed to delete quiz" });
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading quizzes...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <div className="quiz-list-container">
      <h3>Your Quizzes</h3>
      
      {deleteStatus.error && (
        <div className="error-message">Error deleting quiz: {deleteStatus.error}</div>
      )}
      
      {quizzes.length > 0 ? (
        <table className="quiz-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Questions</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => (
              <tr key={quiz._id}>
                <td>{quiz.title}</td>
                <td>{quiz.description ? quiz.description.substring(0, 50) + "..." : "No description"}</td>
                <td>{quiz.published ? "Published" : "Draft"}</td>
                <td>{quiz.questions ? quiz.questions.length : 0}</td>
                <td className="action-buttons">
                  <Link to={`/educators/dashboard/quizzes/${quiz._id}/edit`}>
                    <button className="edit-button">Edit</button>
                  </Link>
                  <button 
                    className="delete-button"
                    onClick={() => handleDeleteQuiz(quiz._id)}
                    disabled={deleteStatus.loading}
                  >
                    {deleteStatus.loading ? "Deleting..." : "Delete"}
                  </button>
                  <Link to={`/quizzes/${quiz._id}`}>
                    <button className="view-button">View</button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No quizzes found. Create your first quiz!</p>
      )}
    </div>
  );
}

export default QuizList;