/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/QuizListingPage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchQuizzes, fetchQuizParticipationCounts } from '../utils/api';
import { IoPeople } from "react-icons/io5";

function QuizListingPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('sortParticipation'); // defaults to participation sorting
  
  // Fetch quizzes and participation counts on component mount
  useEffect(() => {
    async function loadQuizzes() {
      try {
        // Fetching quiz data
        const quizData = await fetchQuizzes();
        
        // Fetch participation counts
        let participationCounts = {};
        try {
          participationCounts = await fetchQuizParticipationCounts();
        } catch (countError) {
          console.error("Failed to fetch participation counts", countError);
        }
        
        // Add participation count to each quiz
        const quizzesWithParticipation = quizData.map(quiz => {
          return {
            ...quiz,
            participationCount: participationCounts[quiz._id] || 0 // Default to 0 if no participation count found
          };
        });
        
        setQuizzes(quizzesWithParticipation);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Failed to load quizzes.');
        setLoading(false);
      }
    }

    loadQuizzes();
  }, []);
  
  // Handle sort change
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };
  
  // Get sorted quizzes
  const getSortedQuizzes = () => {
    if (!quizzes.length) return [];
    
    const sorted = [...quizzes];
    
    switch (sortBy) {
      case 'sortParticipation':
        return sorted.sort((a, b) => b.participationCount - a.participationCount);
      case 'sortDate':
        return sorted.sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt) - new Date(a.createdAt);
          }
          // puts newer quizzes (with higher ObjectIds) first
          return b._id && a._id ? b._id.localeCompare(a._id) : 0;
        });
      case 'sortName':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return sorted;
    }
  };

  if (loading) {
    return <div>Loading quizzes...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  // Sorted quizzes for rendering
  const sortedQuizzes = getSortedQuizzes();

  return (
    <main className="quiz-listing-page">
      <h1>Available Quizzes</h1>
      <label htmlFor="sortby">Sort by:</label>
      <select 
        name="sortby" 
        id="sortby" 
        value={sortBy}
        onChange={handleSortChange}
      >
        <option value="sortParticipation">Participants (high to low)</option>
        <option value="sortDate">Date (new to old)</option>
        <option value="sortName">Name (A to Z)</option>
      </select>
      
      {sortedQuizzes.length > 0 ? (
        <ul className="quiz-list">
          {sortedQuizzes.map(quiz => (
            <li key={quiz._id} className="quiz-item">
              <div className="quiz-card">
                {quiz.image && <img src={quiz.image} alt={quiz.title} className="quiz-image" />}
                <h2 className="quiz-title">{quiz.title}</h2>
                <p className="quiz-author">By: {quiz.author ? quiz.author.name : 'Unknown'}</p>
                <p className="quiz-description">
                  {quiz.description ? quiz.description.substring(0, 100) + '...' : 'No description available.'}
                </p>
                <p className="quiz-participation"><IoPeople /> {quiz.participationCount}</p>
                <Link to={`/quizzes/${quiz._id}`}>
                  <button className="start-quiz-button">Take Quiz</button>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>No quizzes available at the moment.</p>
      )}
    </main>
  );
}

export default QuizListingPage;