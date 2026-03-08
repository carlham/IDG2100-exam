import { useState, useEffect } from 'react';
import { fetchPlatformAnalytics } from '../utils/api';

function PlatformAnalytics(){
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    //hook runs when component mounts to load analytics data
    useEffect(() => {
        loadAnalytics();
    }, []); //run only once

    async function loadAnalytics() {
        try{
            setLoading(true);
            const data = await fetchPlatformAnalytics();
            setAnalytics(data);
            setError(null);
        } catch (err) {
            setError(err.message || "Failed to load analytics");
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return <div className="loading">Loading analytics...</div>;
    }
    
    if (error) {
        return <div className="error">Error: {error}</div>;
    }

    if (!analytics) {
        return <div className="no-data">No analytics data available</div>;
    }

    // Calculate total sessions
    const totalSessions = analytics.visitors && analytics.visitors.daily ? 
        analytics.visitors.daily.reduce((sum, day) => sum + day.count, 0) : 0;

    // Calculate total requests
    const totalRequests = analytics.platformLoad && analytics.platformLoad.hourly ?
        analytics.platformLoad.hourly.reduce((sum, hour) => sum + hour.requests, 0) : 0;

    return (
        <div className="platform-analytics">
            <h2>Platform Analytics</h2>

            <div className="analytics-section">
                <h3>Quiz Sessions Summary</h3>
                <div className="stat-card">
                    <h4>Total Sessions (Last 7 Days)</h4>
                    <p className="stat-value">{totalSessions}</p>
                </div>
                
                {analytics.visitors && analytics.visitors.daily && analytics.visitors.daily.length > 0 ? (
                    <div className="sessions-counts">
                        <h4>Daily Session Count</h4>
                        <div className="counts-container">
                            {analytics.visitors.daily.map((day, index) => (
                                <div key={index} className="count-item">
                                    <p className="count-value">{day.count}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="no-data">No session data available for the last 7 days</p>
                )}
            </div>
          
            <div className="analytics-section">
                <h3>Quiz Statistics</h3>
                <div className="quiz-stats">
                    {analytics.quizzes ? (
                        <>
                            <div className="stat-card">
                                <h4>Total Quizzes</h4>
                                <p className="stat-value">{analytics.quizzes.total || 0}</p>
                            </div>
                            
                            <div className="stat-card">
                                <h4>Created (Last Week)</h4>
                                <p className="stat-value">{analytics.quizzes.created?.lastWeek || 0}</p>
                            </div>
                        </>
                    ) : (
                        <p className="no-data">No quiz statistics available</p>
                    )}
                </div>
            </div>
            
            <div className="analytics-section">
                <h3>Platform Load Summary</h3>
                <div className="stat-card">
                    <h4>Total Requests (Last 24 Hours)</h4>
                    <p className="stat-value">{totalRequests}</p>
                </div>
                
                {analytics.platformLoad && analytics.platformLoad.hourly && analytics.platformLoad.hourly.length > 0 ? (
                    <div className="requests-counts">
                        <h4>Hourly Request Counts</h4>
                        <div className="counts-container">
                            {analytics.platformLoad.hourly.map((hour, index) => (
                                <div key={index} className="count-item">
                                    <p className="count-value">{hour.requests}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="no-data">No platform load data available</p>
                )}
            </div>
        </div>
    );
}
    
export default PlatformAnalytics;