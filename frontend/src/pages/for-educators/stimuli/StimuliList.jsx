
import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteStimulus } from "../../../utils/api";
import { API_BASE_URL } from "../../../utils/api";

function StimuliList({ stimuli, loading, error }) {
  const [deleteStatus, setDeleteStatus] = useState({ loading: false, error: null });
  
  const handleDeleteStimulus = async (stimulusId) => {
    if (window.confirm("Are you sure you want to delete this stimulus? This action cannot be undone.")) {
      try {
        setDeleteStatus({ loading: true, error: null });
        await deleteStimulus(stimulusId);
        //reload the page to refresh the stimuli list
        window.location.reload();
      } catch (err) {
        setDeleteStatus({ loading: false, error: err.message || "Failed to delete stimulus" });
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading stimuli...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <div className="stimuli-list-container">
      <h3>Your Stimuli</h3>
      
      {deleteStatus.error && (
        <div className="error-message">Error deleting stimulus: {deleteStatus.error}</div>
      )}
      
      {stimuli && stimuli.length > 0 ? (
        <div className="stimuli-grid">
          {stimuli.map((stimulus) => (
            <div key={stimulus._id} className="stimulus-card">
              {stimulus.type === "image" ? (
                <div className="stimulus-preview">
                  <img 
                    src={`${API_BASE_URL}/stimuli/${stimulus._id}/content`} 
                    alt={stimulus.name || "Stimulus preview"} 
                  />
                </div>
              ) : stimulus.type === "video" ? (
                <div className="stimulus-preview">
                  <video controls>
                    <source src={`${API_BASE_URL}/stimuli/${stimulus._id}/content`} type={stimulus.contentType} />
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : stimulus.type === "text" ? (
                <div className="stimulus-preview text-stimulus">
                  <p>{stimulus.content ? stimulus.content.substring(0, 100) + "..." : "No content"}</p>
                </div>
              ) : (
                <div className="stimulus-preview file-stimulus">
                  <p>File: {stimulus.name || "Unnamed file"}</p>
                </div>
              )}
              
              <div className="stimulus-info">
                <h4>{stimulus.name || "Unnamed Stimulus"}</h4>
                <p>{stimulus.description || "No description"}</p>
                <p>Type: {stimulus.type} {stimulus.contentType ? `(${stimulus.contentType})` : ""}</p>
                <p>AI Generated: {stimulus.isAiGenerated ? "Yes" : "No"}</p>
              </div>
              
              <div className="stimulus-actions">
                <Link to={`/educators/dashboard/stimuli/${stimulus._id}/edit`}>
                  <button className="edit-button">Edit</button>
                </Link>
                <button 
                  className="delete-button"
                  onClick={() => handleDeleteStimulus(stimulus._id)}
                  disabled={deleteStatus.loading}
                >
                  {deleteStatus.loading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No stimuli found. Upload your first stimulus!</p>
      )}
    </div>
  );
}

export default StimuliList;