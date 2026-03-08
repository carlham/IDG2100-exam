import { useState, useEffect } from 'react';
import { fetchQuizAnalytics, fetchQuizParticipationCounts } from '../../../utils/api';

function QuizAnalytics({ quizzes }) {
  const [analytics, setAnalytics] = useState({});
  const [participationCounts, setParticipationCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  //loads analytics data whenever quizzes change or component mounts
  useEffect(() => {
    loadAnalytics();
  }, [quizzes]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      //fetch participation counts for all quizzes
      const participationData = await fetchQuizParticipationCounts();
      setParticipationCounts(participationData);
      
      // Fetch detailed analytics for each quiz
      const analyticsPromises = quizzes.map(async (quiz) => {
        try {
          const data = await fetchQuizAnalytics(quiz._id);
          return { quizId: quiz._id, data };
        } catch (err) {
          console.error(`Error fetching analytics for quiz ${quiz._id}:`, err);
          return { quizId: quiz._id, data: null };
        }
      });
      //waiting for all analytics promises to resolve
      const analyticsResults = await Promise.all(analyticsPromises);
      // Transform the array of results into an object keyed by quiz ID for easy lookup
      const analyticsMap = {};
      analyticsResults.forEach(result => {
        analyticsMap[result.quizId] = result.data;
      });
      
      setAnalytics(analyticsMap);
      setError(null);
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = (quiz) => {
    //get analytics data for the selected quiz
    const quizAnalytics = analytics[quiz._id];
    const participationCount = participationCounts[quiz._id] || 0;
    
    if (!quizAnalytics) {
      alert('No analytics data available for this quiz');
      return;
    }

    //report object with all the relevant data
    const reportData = {
      quizTitle: quiz.title,
      participationCount,
      averageScore: quizAnalytics.averageScore,
      completionRate: quizAnalytics.completionRate,
      demographics: quizAnalytics.demographics,
      questionAnalysis: quizAnalytics.questionAnalysis,
      generatedAt: new Date().toISOString()
    };

    //create downloadable report (JSON)
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    
    //create a temporary download link and trigger the download
    link.href = url;
    link.download = `${quiz.title.replace(/\s+/g, '_')}_analytics_report.json`;
    document.body.appendChild(link);
    link.click();
    
    //cleanup, rmeove the link and revoke the object url
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="quiz-analytics">
      <h3>Quiz Analytics Dashboard</h3>
      
      <div className="analytics-overview">
        <div className="overview-stats">
          <div className="stat-card">
            <p className="stat-value">
              <strong>Total Quizzes:</strong> {quizzes.length}
            </p>
          </div>
          <div className="stat-card">
            <p className="stat-value">
              <strong>Total Participants:</strong> {Object.values(participationCounts).reduce((sum, count) => sum + count, 0)}
            </p>
          </div>
          <div className="stat-card">
            <p className="stat-value">
              <strong>Published Quizzes:</strong> {quizzes.filter(quiz => quiz.published || quiz.isPublished).length}
            </p>
          </div>
        </div>
      </div>

      <div className="quiz-list">
        <h4>Individual Quiz Analytics</h4>
        {quizzes.length === 0 ? (
          <p>No quizzes found. Create your first quiz to see analytics.</p>
        ) : (
          <div className="quiz-analytics-list">
            {quizzes.map(quiz => {
              const quizAnalytics = analytics[quiz._id];
              const participationCount = participationCounts[quiz._id] || 0;
              const isPublished = quiz.published || quiz.isPublished;
              
              return (
                <div key={quiz._id} className="quiz-analytics-card">
                  <div className="quiz-header">
                    <h5>{quiz.title}</h5>
                    <div className="quiz-actions">
                      <button 
                        className="secondary-button"
                        onClick={() => setSelectedQuiz(selectedQuiz === quiz._id ? null : quiz._id)}
                      >
                        {selectedQuiz === quiz._id ? 'Hide Details' : 'View Details'}
                      </button>
                      <button 
                        className="primary-button"
                        onClick={() => generateReport(quiz)}
                        disabled={!quizAnalytics}
                        title={!quizAnalytics ? 'No analytics data available' : 'Generate report'}
                      >
                        Generate Report
                      </button>
                    </div>
                  </div>
                  
                  <div className="quiz-summary">
                    <div className="summary-item">
                      <span>Status:</span>
                      <span className={isPublished ? 'published' : 'draft'}>
                        {isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span>Participants:</span>
                      <span>{participationCount}</span>
                    </div>
                    {quizAnalytics && (
                      <>
                        <div className="summary-item">
                          <span>Average Score:</span>
                          <span>{quizAnalytics.averageScore}%</span>
                        </div>
                        <div className="summary-item">
                          <span>Completion Rate:</span>
                          <span>{quizAnalytics.completionRate}%</span>
                        </div>
                      </>
                    )}
                  </div>

                  {selectedQuiz === quiz._id && (
                    <div className="detailed-analytics">
                      {quizAnalytics ? (
                        <>
                          <div className="analytics-section">
                            <h3>Quiz details</h3>
                            <h4>Demographics Breakdown</h4>
                            <div className="demographics-grid">
                              <div className="demographic-category">
                                <h4>Age Groups</h4>
                                {Object.entries(quizAnalytics.demographics.ageGroups || {}).map(([age, count]) => (
                                  <div key={age} className="demographic-item">
                                    <span className="detail-property">{age}: </span>
                                    <span>{count} participants</span>
                                  </div>
                                ))}
                                {Object.keys(quizAnalytics.demographics.ageGroups || {}).length === 0 && (
                                  <p>No age group data available</p>
                                )}
                              </div>
                              <div className="demographic-category">
                                <h4>Gender Distribution</h4>
                                {Object.entries(quizAnalytics.demographics.genders || {}).map(([gender, count]) => (
                                  <div key={gender} className="demographic-item">
                                    <span className="detail-property">{gender}: </span>
                                    <span>{count} participants</span>
                                  </div>
                                ))}
                                {Object.keys(quizAnalytics.demographics.genders || {}).length === 0 && (
                                  <p>No gender data available</p>
                                )}
                              </div>
                              <div className="demographic-category">
                                <h4>AI Familiarity</h4>
                                {Object.entries(quizAnalytics.demographics.aiFamiliarity || {}).map(([level, count]) => (
                                  <div key={level} className="demographic-item">
                                    <span className="detail-property">{level}: </span>
                                    <span>{count} participants</span>
                                  </div>
                                ))}
                                {Object.keys(quizAnalytics.demographics.aiFamiliarity || {}).length === 0 && (
                                  <p>No AI familiarity data available</p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="analytics-section">
                            <h4>Question Performance</h4>
                            <div className="question-analysis">
                              {quizAnalytics.questionAnalysis?.length > 0 ? (
                                quizAnalytics.questionAnalysis.map((question, index) => (
                                  <div key={index} className="question-stats">
                                    <div className="question-header">
                                      <span className="detail-property">Question {index + 1}: </span>
                                      <span className="correct-rate"> {question.correctRate}% correct</span>
                                    </div>
                                    <div className="question-details">
                                      <div className="stat-item">
                                        <span className="detail-property">Attempts: </span>
                                        <span>{question.totalAttempts}</span>
                                      </div>
                                      <div className="stat-item">
                                        <span className="detail-property">Avg. Time: </span>
                                        <span>{question.averageTime}s</span>
                                      </div>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <p>No question performance data available</p>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="no-analytics">
                          <p>No analytics data available for this quiz yet.</p>
                          <p>Analytics will appear once participants complete the quiz.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default QuizAnalytics;