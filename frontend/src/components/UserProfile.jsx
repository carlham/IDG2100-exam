import { useState } from 'react';
import ResearcherRequestForm from './ResearcherRequestForm';
import { deleteUserAccount } from '../utils/api';

function UserProfile({ user, onUserDataUpdate }) {
    const [activeTab, setActiveTab ] = useState('profile');

    return (
        <div className="user-profile">
          <div className="tab-content">
            {activeTab === 'profile' && (
              <div className="profile-info">
                <h1>Your Profile</h1>
                <h2>{user.name}</h2>
                {user.institution && (
                  <p><strong>Institution:</strong> {user.institution}</p>
                )}
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role === 'researcher' ? 'Educator' : user.role}</p>
                {/* Other profile information */}

                <button className='delete-account-button' onClick={async () => {
                  if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                    try {
                      await deleteUserAccount();
                      //redirect to home page after successful deletion
                      window.location.href = '/';
                    } catch (error) {
                      alert('Failed to delete account: ' + error.message);
                    }
                  }
                }
                }>
                  Delete Account
                </button>
              </div>
            )}
            
            {activeTab === 'researcher' && 
              <>
                <ResearcherRequestForm onRequestSubmitted={() => {
                  if (onUserDataUpdate) {
                    onUserDataUpdate();
                  }
                }} />
                <button className="back-profile-button" onClick={() => setActiveTab('profile')}>
                  Back to Profile
                </button>
              </>
            }
            
            {activeTab === 'request-status' && (
              <>
                <div className="request-status">
                  <h2>Educator Request Status</h2>
                  <p><strong>Status:</strong> {user.researcherRequest.status}</p>
                  <p><strong>Requested on:</strong> {new Date(user.researcherRequest.requestDate).toLocaleDateString()}</p>
                  <p>Your request is being reviewed by administrators. You will be notified when a decision is made.</p>
                </div>
                <button className="back-profile-button" onClick={() => setActiveTab('profile')}>
                  Back to Profile
                </button>
              </>
            )}
          </div>

          <div className="profile-tabs">
            {user.role === 'user' && activeTab === 'profile' && user.role !== 'researcher' && user.role !== 'admin' &&
            (!user.researcherRequest || user.researcherRequest.status !== 'pending') && (
              <>
              <h3>Profile actions:</h3>
              <button 
                className={`tab-button ${activeTab === 'researcher' ? 'active' : ''}`}
                onClick={() => setActiveTab('researcher')}
              >
                Become an Educator
              </button>
              </>
            )}
            
            {user.researcherRequest && user.researcherRequest.status === 'pending' && activeTab === 'profile' && (
              <>
              <h3>Profile actions:</h3>
              <button 
                className={`tab-button ${activeTab === 'request-status' ? 'active' : ''}`}
                onClick={() => setActiveTab('request-status')}
              >
                Educator Request Status
              </button>
              </>
            )}
          </div>
        </div>
      );
    }
    
export default UserProfile;