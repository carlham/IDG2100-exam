import { useState, useEffect } from 'react';
import { fetchPendingResearcherRequests, reviewResearcherRequest } from '../utils/api';

function ResearcherRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  /*this state tracks which speficic request is being processed
  prevents multiple simultaneous requests from being processed
  */
  const [processingId, setProcessingId] = useState(null);

  //loads requests when component mounts
  useEffect(() => {
    loadRequests();
  }, []); //loads only once

  //fetching all pending researcher requests from the backend
  async function loadRequests() {
    try {
      setLoading(true);
      const data = await fetchPendingResearcherRequests();
      setRequests(data);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load educator requests");
    } finally {
      setLoading(false);
    }
  }
  //handle approval or rejection of a request
  async function handleReviewRequest(userId, approved) {
    try {
      //setting the processingId to the current userId to tell which request is being processed
      setProcessingId(userId);
      await reviewResearcherRequest(userId, approved);
      //removing the processed request from the list
      setRequests(requests.filter(request => request._id !== userId));
    } catch (err) {
      setError(err.message || "Failed to process request");
    } finally {
      setProcessingId(null);
    }
  }

  if (loading) {
    return <div className="loading-indicator">Loading requests...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <div className="researcher-requests">
      <h2>Pending Educator Requests</h2>
      
      {requests.length === 0 ? (
        <p>No pending requests at the moment.</p>
      ) : (
        <ul className="requests-list">
          {requests.map(request => (
            <li key={request._id} className="request-item">
              <div className="request-details">
                <h3>{request.name}</h3>
                <p><strong>Email:</strong> {request.email}</p>
                <p><strong>Institution:</strong> {request.institution || 'Not specified'}</p>
                <p><strong>Requested on:</strong> {new Date(request.researcherRequest.requestDate).toLocaleDateString()}</p>
                <div className="request-reason">
                  <h4>Request Reason:</h4>
                  <p>{request.researcherRequest.reason || 'No reason provided'}</p>
                </div>
                <div className="request-credentials">
                  <h4>Credentials:</h4>
                  <p>{request.researcherRequest.credentials || 'No credentials provided'}</p>
                </div>
              </div>
              
              <div className="request-actions">
                <button 
                  className="approve-button"
                  onClick={() => handleReviewRequest(request._id, true)}
                  disabled={processingId === request._id}
                >
                  {/*show different text based on processing state*/}
                  {processingId === request._id ? 'Processing...' : 'Approve'}
                </button>
                <button 
                  className="reject-button"
                  onClick={() => handleReviewRequest(request._id, false)}
                  disabled={processingId === request._id}
                >
                  {processingId === request._id ? 'Processing...' : 'Reject'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ResearcherRequests;