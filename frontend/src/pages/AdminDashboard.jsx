import { useState } from 'react';
import ResearcherRequests from '../components/ResearcherRequests';
import PlatformAnalytics from '../components/PlatformAnalytics';
import UserManagement from '../components/UserManagement';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('requests');

  return (
    <main className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      <div className="dashboard-tabs">
        <button 
          className={`tab-button ${activeTab === 'requests' ? 'active' : ''}`} 
          onClick={() => setActiveTab('requests')}
        >
          Educator Requests
        </button>
        <button 
          className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`} 
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
        <button 
          className={`tab-button ${activeTab === 'users' ? 'active' : ''}`} 
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
      </div>
      
      <div className="dashboard-content">
        {activeTab === 'requests' && <ResearcherRequests />}
        {activeTab === 'analytics' && <PlatformAnalytics />}
        {activeTab === 'users' && <UserManagement />}
      </div>
    </main>
  );
}

export default AdminDashboard;