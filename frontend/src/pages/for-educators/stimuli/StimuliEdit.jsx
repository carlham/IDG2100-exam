import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getAllStimuli, getStimulusById, updateStimulus } from "../../../utils/api";

function StimuliEdit({ onSuccess }) {
  const { stimuliId } = useParams();
  const [stimulus, setStimulus] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isAiGenerated: false,
  });
  const [status, setStatus] = useState({
    loading: false,
    error: null,
    success: false,
  });

  //fetch stimulus details on component mount
  useEffect(() => {
    async function loadStimulusDetails() {
      try {
        setStatus({ loading: true, error: null, success: false });
        const stimulusData = await getStimulusById(stimuliId);
        setStimulus(stimulusData);
        setFormData({
          name: stimulusData.name || "",
          description: stimulusData.description || "",
          isAiGenerated: stimulusData.isAiGenerated || false,
        });
        setStatus({ loading: false, error: null, success: false });
      } catch (err) {
        setStatus({
          loading: false,
          error: err.message || "Failed to load stimulus details",
          success: false,
        });
      }
    }

    if (stimuliId) {
      loadStimulusDetails();
    }
  }, [stimuliId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setStatus({ loading: true, error: null, success: false });

      await updateStimulus(stimuliId, formData);

      setStatus({
        loading: false,
        error: null,
        success: true,
      });

      //navigate back to stimuli list
      if (onSuccess) {
        //fetch updated list of stimuli before redirecting
        const updatedStimuli = await getAllStimuli();
        //small delay to show success message
        setTimeout(() => {
          onSuccess(updatedStimuli);
        }, 1500);
      }
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || "Failed to update stimulus",
        success: false,
      });
    }
  };

  if (status.loading && !stimulus) {
    return <div className="loading">Loading stimulus details...</div>;
  }

  if (status.error && !stimulus) {
    return <div className="error-message">Error: {status.error}</div>;
  }

  return (
    <div className="stimulus-edit">
      <h3>Edit Stimulus Metadata</h3>

      {status.error && (
        <div className="error-message">Error: {status.error}</div>
      )}

      {status.success && (
        <div className="success-message">Stimulus updated successfully!</div>
      )}

      {stimulus && (
        <>
          <div className="stimulus-preview">
            {stimulus.type === "file" &&
            stimulus.contentType &&
            stimulus.contentType.startsWith("image/") ? (
              <img
                src={`/api/stimuli/${stimulus._id}/content`}
                alt={stimulus.name || "Stimulus preview"}
              />
            ) : stimulus.type === "file" &&
              stimulus.contentType &&
              stimulus.contentType.startsWith("video/") ? (
              <video controls>
                <source
                  src={`/api/stimuli/${stimulus._id}/content`}
                  type={stimulus.contentType}
                />
                Your browser does not support the video tag.
              </video>
            ) : stimulus.type === "text" ? (
              <div className="text-content">
                <h4>Text Content:</h4>
                <pre>{stimulus.content}</pre>
              </div>
            ) : (
              <div className="file-info">
                <p>File: {stimulus.name}</p>
                <p>Type: {stimulus.contentType}</p>
              </div>
            )}
          </div>
          <div className="content-notice">
            <p className="info-message">
              <strong>Note:</strong> The stimulus content itself cannot be
              modified. To change the content, please delete this stimulus and
              upload a new one.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description:</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                rows="3"
              />
            </div>

            <div className="form-group checkbox">
              <label>
                <input
                  type="checkbox"
                  name="isAiGenerated"
                  checked={formData.isAiGenerated}
                  onChange={handleChange}
                />
                This content was generated by AI
              </label>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={status.loading}
              >
                {status.loading ? "Updating..." : "Update Stimulus"}
              </button>
            </div>
          </form>

          <div className="stimulus-info">
            <h4>Technical Information</h4>
            <p>
              <strong>ID:</strong> {stimulus._id}
            </p>
            <p>
              <strong>Type:</strong> {stimulus.type}
            </p>
            {stimulus.contentType && (
              <p>
                <strong>Content Type:</strong> {stimulus.contentType}
              </p>
            )}
            {stimulus.updatedAt && (
              <p>
                <strong>Last Updated:</strong>{" "}
                {new Date(stimulus.updatedAt).toLocaleString()}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default StimuliEdit;
