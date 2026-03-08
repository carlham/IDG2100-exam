/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/QuizQuestionPage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchQuestion, submitAnswer } from "../utils/api";

function QuizQuestionPage() {
  const { quizId, sessionId, questionId } = useParams();
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answeredQuestions, setAnsweredQuestions] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [textContent, setTextContent] = useState({});
  const [feedbackType, setFeedbackType] = useState("immediate");

  // inactivity detection
  useEffect(() => {
    const INACTIVITY_TIMEOUT = (1000 * 60) * 2;
    let inactivityTimer = null;

    const resetInactivityTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      
      inactivityTimer = setTimeout(() => {
        navigate("/quizzes");
      }, INACTIVITY_TIMEOUT);
    };

    resetInactivityTimer();

    const handleMouseMove = () => {
      resetInactivityTimer();
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (inactivityTimer) clearTimeout(inactivityTimer);
    };
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;
  
    async function loadQuestion() {
      setLoading(true);
      setError(null);
      setExplanation(null);
      setIsAnswerSubmitted(false);
      try {
        const data = await fetchQuestion(sessionId, questionId);
        if (isMounted) {
          setQuestion(data);
          setTotalQuestions(data.totalQuestions || 1);
          setCurrentQuestionIndex(data.questionIndex || 0);
          if (data.feedbackType) {
            setFeedbackType(data.feedbackType);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
  
    loadQuestion();
  
    return () => {
      isMounted = false;
    };
  }, [sessionId, questionId]);

  // Handle previously answered questions
  useEffect(() => {
    if (questionId && answeredQuestions[questionId]) {
      const previousAnswer = answeredQuestions[questionId];
      
      setSelectedAnswer(previousAnswer.selectedAnswer);
      
      if (previousAnswer.explanation && feedbackType === "immediate") {
        setExplanation(previousAnswer.explanation);
      }
      
      setIsAnswerSubmitted(previousAnswer.isSubmitted || false);
    }
  }, [questionId, answeredQuestions, feedbackType]);

  // Set the start time when the component mounts or when a new question loads
  useEffect(() => {
    if (question && !isAnswerSubmitted) {
      setStartTime(Date.now());
    }
  }, [question, questionId]);

  const handleAnswerSelect = (answer) => {
    if (!isAnswerSubmitted) {
      setSelectedAnswer(answer);
    }
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null && selectedAnswer !== 0) {
      alert("Please select an answer before submitting.");
      return;
    }

    try {
      const timeTaken = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      const selectedOptionText = question.options[selectedAnswer].text;
      
      const answerResult = await submitAnswer(
        sessionId,
        questionId,
        selectedAnswer,
        selectedOptionText,
        timeTaken
      );
      
      const explanationData = {
        text: answerResult.feedback,
        technical: answerResult.technicalExplanation,
        correct: answerResult.correct,
        correctOptionIndex: answerResult.correctOptionIndex
      };
      
      const updatedAnswers = {
        ...answeredQuestions,
        [questionId]: {
          selectedAnswer,
          selectedOptionText,
          timeTaken,
          explanation: explanationData,
          isSubmitted: true
        }
      };
      
      setAnsweredQuestions(updatedAnswers);
      
      // Store answers for end-of-quiz feedback
      if (feedbackType === "end-of-quiz") {
        const storageKey = `quiz_session_${sessionId}_answers`;
        sessionStorage.setItem(storageKey, JSON.stringify(updatedAnswers));
      }
      
      // Only show explanation immediately if feedback type is immediate
      if (feedbackType === "immediate") {
        setExplanation(explanationData);
      }
      
      setIsAnswerSubmitted(true);
    } catch (err) {
      setError("Failed to submit answer. Please try again.");
    }
  };

  const handleNextQuestion = () => {
    // If this was the last question, go to demographics
    if (currentQuestionIndex >= totalQuestions - 1 || !question.nextQuestionId) {
      // Final check to make sure answers are stored before navigating away
      if (feedbackType === "end-of-quiz") {
        const storageKey = `quiz_session_${sessionId}_answers`;
        if (Object.keys(answeredQuestions).length > 0) {
          sessionStorage.setItem(storageKey, JSON.stringify(answeredQuestions));
        }
      }
      
      navigate(`/sessions/${sessionId}/demographics`);
      return;
    }

    // Otherwise, navigate to next question
    if (question.nextQuestionId && question.nextQuestionId !== questionId) {
      setSelectedAnswer(null); // Reset selected answer
      navigate(
        `/quizzes/${quizId}/sessions/${sessionId}/questions/${question.nextQuestionId}`
      );
    }
  };

  // Handle previous question navigation
  const handlePreviousQuestion = () => {
    if (question && question.previousQuestionId && currentQuestionIndex > 0) {
      navigate(
        `/quizzes/${quizId}/sessions/${sessionId}/questions/${question.previousQuestionId}`
      );
    }
  };

  // fetch text content
  const fetchTextContent = async (url, key) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch text: ${response.status}`);
      }
      const content = await response.text();
      setTextContent(prev => ({
        ...prev,
        [key]: content
      }));
    } catch (error) {
      setTextContent(prev => ({
        ...prev,
        [key]: `Error loading text content`
      }));
    }
  };

  // handle text content fetching when question changes
  useEffect(() => {
    if (question) {
      if (question.stimuliTypes && question.stimuliTypes[0] === 'text' && question.stimulus1) {
        const key = `${question.stimulus1}-text`;
        if (!textContent[key]) {
          fetchTextContent(question.stimulus1, key);
        }
      }
      
      if (question.stimuliTypes && question.stimuliTypes[1] === 'text' && question.stimulus2) {
        const key = `${question.stimulus2}-text`;
        if (!textContent[key]) {
          fetchTextContent(question.stimulus2, key);
        }
      }
    }
  }, [question]);
  
  const renderStimulus = (src, stimulusType, alt) => {
    if (!src) return <div>No stimulus available</div>;
    
    const fileExtension = src.split('.').pop().toLowerCase();
    let mediaType = stimulusType || 'image';
    
    if (!stimulusType) {
      if (['mp4', 'webm', 'mov'].includes(fileExtension)) {
        mediaType = 'video';
      } else if (['mp3', 'wav', 'ogg'].includes(fileExtension)) {
        mediaType = 'audio';
      }
    }
    
    const textKey = `${src}-text`;
    
    switch (mediaType) {
      case 'video':
        return (
          <video 
            src={src} 
            controls 
            style={{ maxWidth: '100%', maxHeight: '300px' }}
          >
            Your browser does not support the video tag.
          </video>
        );
      case 'audio':
        return (
          <audio 
            src={src} 
            controls
          >
            Your browser does not support the audio tag.
          </audio>
        );
      case 'text':
        return (
          <div className="text-stimulus">
            {textContent[textKey] ? 
              textContent[textKey] : 
              <div>Loading text content...</div>
            }
          </div>
        );
      case 'image':
      default:
        return (
          <img
            src={src}
            alt={alt}
            style={{ maxWidth: '100%', maxHeight: '300px' }}
          />
        );
    }
  };

  return (
    <main className="quiz-question-page">
      {loading ? (
        <div className="loading">Loading question...</div>
      ) : error ? (
        <div className="error">Error: {error}</div>
      ) : !question ? (
        <div className="error">No question data available.</div>
      ) : (
        <>
          <div className="question-info">
            <p>
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </p>
          </div>

          <div className="question-display">
            <div className="stimuli-container">
              {question.type === "identification" ? (
                // For identification questions, show only one stimulus
                <div className="stimulus identification-stimulus">
                  {renderStimulus(question.stimulus1, question.stimuliTypes && question.stimuliTypes[0], "Stimulus")}
                  {question.stimuliLabels && question.stimuliLabels[0] && (
                    <div className="stimulus-label">Label: {question.stimuliLabels[0]}</div>
                  )}
                </div>
              ) : (
                // For comparison questions, show multiple stimuli
                <>
                  <div className="stimulus">
                    {renderStimulus(question.stimulus1, question.stimuliTypes && question.stimuliTypes[0], "First stimulus")}
                    {question.stimuliLabels && question.stimuliLabels[0] && (
                      <div className="stimulus-label">Label: {question.stimuliLabels[0]}</div>
                    )}
                  </div>
                  <div className="stimulus">
                    {renderStimulus(question.stimulus2, question.stimuliTypes && question.stimuliTypes[1], "Second stimulus")}
                    {question.stimuliLabels && question.stimuliLabels[1] && (
                      <div className="stimulus-label">Label: {question.stimuliLabels[1]}</div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="answer-section">
              <h2>{question.text || "Which image was generated by AI?"}</h2>
              
              {question.options && question.options.map((option, index) => (
                <button
                  key={index}
                  className={`answer-button 
                    ${selectedAnswer === index ? "selected" : ""} 
                    ${isAnswerSubmitted && feedbackType === "immediate" && index === explanation?.correctOptionIndex ? "correct-answer" : ""}
                    ${isAnswerSubmitted && feedbackType === "immediate" && selectedAnswer === index && selectedAnswer !== explanation?.correctOptionIndex ? "incorrect" : ""}`}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={isAnswerSubmitted}
                >
                  {option.text || `Option ${index + 1}`}
                </button>
              ))}
            </div>

            {isAnswerSubmitted && feedbackType === "immediate" && (
              <div className="answer-explanation">
                {explanation ? (
                  <>
                    <p className={`result ${explanation.correct ? 'correct' : 'incorrect'}`}>
                      {explanation.correct ? 'Correct!' : 'Incorrect!'}
                    </p>
                    <p><strong>Explanation:</strong> {explanation.text}</p>
                    {explanation.technical && (
                      <p><strong>Technical Explanation:</strong> {explanation.technical}</p>
                    )}
                  </>
                ) : (
                  <p>Explanation data is missing. Please check the server response.</p>
                )}
              </div>
            )}
          </div>

          <div className="navigation-buttons">
            <button
              onClick={handlePreviousQuestion}
              disabled={!question.previousQuestionId || currentQuestionIndex === 0}
            >
              Previous
            </button>
            
            {!isAnswerSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null && selectedAnswer !== 0}
              >
                Submit
              </button>
            ) : (
              <button onClick={handleNextQuestion}>
                {question.isLastQuestion ? "Finish Quiz" : "Next Question"}
              </button>
            )}
          </div>
        </>
      )}
    </main>
  );
}

export default QuizQuestionPage;