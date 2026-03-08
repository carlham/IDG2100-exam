/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/QuizFrontPage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchQuizDetails, startQuizSession } from '../utils/api';

function QuizFrontPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
  async function loadQuizDetails() {
    if (!quizId) {
      setError("Quiz ID is missing");
      setLoading(false);
      return;
    }
    
    try {
      console.log("Loading quiz with ID:", quizId);
      const data = await fetchQuizDetails(quizId);
      setQuiz(data);
      setLoading(false);
    } catch (err) {
      setError(err.message || `Failed to load quiz details for ID: ${quizId}`);
      setLoading(false);
    }
  }
  
  loadQuizDetails();
}, [quizId]);

  const handleBeginQuiz = async () => {
    //handling the click event of the 'Begin Quiz' button
    if (quiz && quiz._id) {
      try {
        const sessionData = await startQuizSession(quiz._id);
        //if session start is successfull, get sessionid and questionid
        if (sessionData && sessionData.sessionId && sessionData.firstQuestionId) {
          //navigating the user to the first question of the quiz.
          navigate(`/quizzes/${quiz._id}/sessions/${sessionData.sessionId}/questions/${sessionData.firstQuestionId}`);
        } else {
          console.error('Failed to start quiz session or missing session/question ID.');
          setError('Failed to start the quiz session.');
        }
      } catch (err) {
        console.error('Error starting quiz session:', err);
        setError(err.message || 'Failed to start the quiz session.');
      }
    }
  };

  //if loading is true, show loading message
  if (loading) {
    return <div>Loading quizzes...</div>;
  }

  //if there is an error display error message
  if (error) {
    return <div>Error: {error}</div>;
  }

  //if quiz details are there, render the quiz front page
  if (quiz) {
    return (
      <main className="quiz-front-page">
        <section className="quiz-overview">
          <h1 className="quiz-title">{quiz.title}</h1>
          
          {/*if image exists, display it*/}
          {quiz.image && <img src={quiz.image} alt={quiz.title} className="quiz-image" style={{ maxWidth: '100%' }} />}
          
          {/*if author exists, display it*/}
          {quiz.author && <p className="quiz-author">By: {quiz.author.name}</p>}

          {/*if cover image exists, display it*/}
          <p className="quiz-description">{quiz.description}</p>
        </section>

        <section className="quiz-terms">
          <p>
            By clicking 'begin' you agree to your data being recorded, used in academic research,
            and potentially presented in an aggregated form to an audience. Personal data -
            anything that allows us to uniquely identify you as a person - will not be recorded.
          </p>
          <button onClick={handleBeginQuiz} className="begin-quiz-button">Begin Quiz</button>
        </section>
      </main>
    );
  }

  //if for some reason the quiz object is null after loading - shouldnt happen
  return <div>Quiz not found.</div>;
}

export default QuizFrontPage;