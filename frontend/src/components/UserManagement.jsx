import { useState } from 'react';
import { searchUsers, updateUserBanStatus } from '../utils/api';

function UserManagement () {
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchPerformed, setSearchPerformed] = useState(false);
    const [error, setError] = useState(null);
    /*this state tracks which speficic request is being processed
    prevents multiple simultaneous requests from being processed
    */
    const [processingId, setProcessingId] = useState(null);

    //handle searching for users
    async function handleSearch(event) {
        event.preventDefault();
        //dont perform search if the query is empty
        if (!searchQuery.trim()) return;

        try {
            setLoading(true);
            setSearchPerformed(true); //mark that a search has been performed
            const data = await searchUsers(searchQuery);
            setUsers(data);
           setError(null);
        } catch (error) {
            setError(error.message || "Failed to search for users");
            setUsers([]);
        } finally {
            setLoading(false)
        }
    }
    //function to handle banning or unbanning
    async function handleBanStatusChange(userId, currentBanStatus) {
        try {
            //prevent multiple requests for the same user
            setProcessingId(userId);
            await updateUserBanStatus(userId, !currentBanStatus);

            //update the users state to reflect the new ban status
            setUsers(users.map(user => 
                user._id === userId ? { ...user, isBanned: !currentBanStatus } : user //only update the specific user
            ));
        } catch (error) {
            setError(error.message || "Failed to update ban status");
        } finally {
            setProcessingId(null);
        }
    }

    return (
        <div className="user-management">
          <h2>User Management</h2>
          
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-input-container">
              <input
                type="text"
                placeholder="Search users by name or email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="search-button" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
          
          {error && <div className="error">{error}</div>}
          
          {searchPerformed && !loading && users.length === 0 && (
            <p>No users found matching "{searchQuery}"</p>
          )}
          
          {users.length > 0 && (
            <div className="users-list">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} className={user.isBanned ? 'user-banned' : ''}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>{user.isBanned ? 'Banned' : 'Active'}</td>
                      <td>
                        <button
                          className={user.isBanned ? 'unban-button' : 'ban-button'}
                          onClick={() => handleBanStatusChange(user._id, user.isBanned)}
                          disabled={processingId === user._id}
                        >
                          {processingId === user._id 
                            ? 'Processing...' 
                            : user.isBanned ? 'Unban User' : 'Ban User'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      );
    }
    
    export default UserManagement;