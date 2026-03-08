/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/ResultsPage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchQuizResults, sendQuizResultsEmail, fetchQuizDetails } from '../utils/api';

function ResultsPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(30);
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState(null);
  const [feedbackType, setFeedbackType] = useState('immediate');

  useEffect(() => {
    async function loadResults() {
      try {
        const data = await fetchQuizResults(sessionId);
        setResults(data);
        
        // Check for stored answers
        const storageKey = `quiz_session_${sessionId}_answers`;
        const storedData = sessionStorage.getItem(storageKey);
        
        if (storedData) {
          try {
            const parsedAnswers = JSON.parse(storedData);
            setQuizAnswers(parsedAnswers);
            setFeedbackType('end-of-quiz');
          } catch (e) {
            console.error('Failed to parse stored answers:', e);
          }
        }
        
        // Get quiz details to determine feedback type
        if (data && data.quizId) {
          try {
            const quizData = await fetchQuizDetails(data.quizId);
            if (quizData.feedbackType) {
              setFeedbackType(quizData.feedbackType);
            }
          } catch (err) {
            console.error('Failed to fetch quiz details:', err);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch quiz results.');
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, [sessionId]);

  // user activity detection
  useEffect(() => {
    const resetCountdown = () => {
      setCountdown(30);
    };

    const handleUserActivity = () => {
      resetCountdown();
    };

    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    
    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
    };
  }, []);

  useEffect(() => {
    if (results) {
      const timer = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);

      if (countdown === 0) {
        clearInterval(timer);
        navigate(`/quizzes`); 
      }

      return () => clearInterval(timer);
    }
  }, [results, navigate, countdown]);

  const handleFinishQuiz = () => {
    navigate(`/quizzes`);
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setEmailError(null);
    setIsSubmitting(true);

    if (!email || !email.includes('@')) {
      setEmailError('Please enter a valid email address');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await sendQuizResultsEmail(sessionId, email);
      if (response.success) {
        setEmailSent(true);
      } else {
        setEmailError('Failed to send email. Please try again.');
      }
    } catch (err) {
      setEmailError(err.message || 'Failed to send email. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // render end-of-quiz feedback
  const renderEndOfQuizFeedback = () => {
    if (!quizAnswers || Object.keys(quizAnswers).length === 0) {
      return <p>No detailed feedback available. Your answers were not saved correctly.</p>;
    }

    const answerKeys = Object.keys(quizAnswers);
    
    if (answerKeys.length === 0) {
      return <p>No questions to show feedback for.</p>;
    }
    
    return (
      <div className="question-feedback-list">
        {answerKeys.map((questionId, index) => {
          const storedAnswer = quizAnswers[questionId];
          
          if (!storedAnswer) {
            return (
              <div className="question-feedback-item" key={index}>
                <h3>Question {index + 1}</h3>
                <p>No feedback available for this question.</p>
              </div>
            );
          }
          
          const explanation = storedAnswer.explanation;
          
          if (!explanation) {
            return (
              <div className="question-feedback-item" key={index}>
                <h3>Question {index + 1}</h3>
                <p>You answered: {storedAnswer.selectedOptionText}</p>
                <p>No explanation available.</p>
              </div>
            );
          }
          
          return (
            <div className="question-feedback-item" key={index}>
              <h3>Question {index + 1}</h3>
              <p className="question-feedback-result">
                <span className={explanation.correct ? 'correct' : 'incorrect'}>
                  {explanation.correct ? 'Correct!' : 'Incorrect!'}
                </span>
              </p>
              <p>
                <strong>Your answer:</strong> {storedAnswer.selectedOptionText}
              </p>
              <p>
                <strong>Explanation:</strong> {explanation.text || "No explanation provided."}
              </p>
              {explanation.technical && (
                <p><strong>Technical details:</strong> {explanation.technical}</p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return <div>Loading results...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!results) {
    return <div>No results available.</div>;
  }

  return (
    <main className="results-page">
      <h1>Quiz Results</h1>

      <section className="performance-overview">
        <div className="comparative-results">
          <div className="results-summary">
            <h2>Summary</h2>
            <p>
              You answered <strong>{results.correctAnswers}</strong> out of <strong>{results.totalQuestions}</strong> questions correctly.
            </p>
            <p>
              Your score: <strong>{results.percentageScore}%</strong>
            </p>
          </div>

          <h2>How You Compare to Others</h2>
          
          {results.performanceRelativeAll && (
            <p className="relative-performance">
              <strong>Overall:</strong> {results.performanceRelativeAll}
            </p>
          )}
          
          {results.performanceRelativeCategory && (
            <p className="demographic-performance">
              <strong>In Your Demographic Group:</strong> {results.performanceRelativeCategory}
            </p>
          )}
        </div>
      </section>

      <div className="email-results-form">
          <h3>Get Your Results by Email</h3>
          {emailSent ? (
            <div className="success-message">
              <p>Results have been sent to your email successfully!</p>
            </div>
          ) : (
            <form onSubmit={handleSendEmail}>
              <div className="form-group">
                <label htmlFor="email">Enter your email address:</label>
                <input 
                  type="email" 
                  id="email" 
                  value={email} 
                  onChange={handleEmailChange} 
                  placeholder="youremail@example.com"
                  required
                />
              </div>
              {emailError && <p className="error-message">{emailError}</p>}
              <button 
                type="submit" 
                className="send-email-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Results to Email'}
              </button>
            </form>
          )}
        </div>

      {/* Show end-of-quiz feedback if applicable */}
      {feedbackType === 'end-of-quiz' && (
        <section className="end-of-quiz-feedback">
          <h2>Question Feedback</h2>
          {quizAnswers ? renderEndOfQuizFeedback() : (
            <p>No detailed feedback available.</p>
          )}
        </section>
      )}
      
      <section className="navigation-options">

        {results && (
          <p>
            You will be redirected to the quizzes page in <strong>{countdown}</strong> seconds...
          </p>
        )}
        <button onClick={handleFinishQuiz} className="finish-quiz-button">
          Finish Quiz
        </button>
      </section>
    </main>
  );
}

export default ResultsPage;