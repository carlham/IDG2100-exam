
import { useState } from "react";
import { createStimulus } from "../../../utils/api";

function StimuliCreate({ onSuccess }) {
  const [stimulusType, setStimulusType] = useState("file");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isAiGenerated: false,
    content: "", // for text stimuli
    file: null, // for file stimuli
  });
  const [status, setStatus] = useState({
    loading: false,
    error: null,
    success: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === "file" && files.length > 0) {
      setFormData({
        ...formData,
        file: files[0]
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value
      });
    }
  };

  const handleStimulusTypeChange = (e) => {
    setStimulusType(e.target.value);
    //reset file or content depending on the type change
    if (e.target.value === "file") {
      setFormData({ ...formData, content: "" });
    } else {
      setFormData({ ...formData, file: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setStatus({ loading: true, error: null, success: false });
      
      let result;
      
      //different API calls for different stimulus types
      if (stimulusType === "file") {
        if (!formData.file) {
          throw new Error("Please select a file to upload");
        }
        
        const fileData = new FormData();
        fileData.append("file", formData.file);
        fileData.append("name", formData.name);
        fileData.append("description", formData.description);
        fileData.append("isAiGenerated", formData.isAiGenerated);
        
        //set the type based on the file's mimetype category
        let fileType = formData.file.type.split('/')[0]; //get "image", "video", or "audio"
        
        //make sure the type is one of the valid types expected by the backend
        if (!["image", "audio", "video"].includes(fileType)) {
          //default to "image" if it's an unknown type
          fileType = "image";
        }
        
        fileData.append("type", fileType);
        
        console.log("Uploading file with type:", fileType);
        
        result = await createStimulus(fileData, "file");
      } else {
        //text stimulus
        if (!formData.content) {
          throw new Error("Please enter some text content");
        }
        
        result = await createStimulus({
          name: formData.name,
          description: formData.description,
          isAiGenerated: formData.isAiGenerated,
          content: formData.content
        }, "text");
      }
      
      setStatus({
        loading: false,
        error: null,
        success: true
      });
      
      //reset form
      setFormData({
        name: "",
        description: "",
        isAiGenerated: false,
        content: "",
        file: null
      });
      
      //navigate back to stimuli list
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || "Failed to create stimulus",
        success: false
      });
    }
  };

  return (
    <div className="stimulus-create">
      <h3>Add New Stimulus</h3>
      
      {status.error && (
        <div className="error-message">Error: {status.error}</div>
      )}
      
      {status.success && (
        <div className="success-message">Stimulus created successfully!</div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Stimulus Type:</label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="stimulusType"
                value="file"
                checked={stimulusType === "file"}
                onChange={handleStimulusTypeChange}
              />
              File Upload (image, video, audio)
            </label>
            <label>
              <input
                type="radio"
                name="stimulusType"
                value="text"
                checked={stimulusType === "text"}
                onChange={handleStimulusTypeChange}
              />
              Text Content
            </label>
          </div>
        </div>
        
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
        
        {stimulusType === "file" ? (
          <div className="form-group">
            <label htmlFor="file">Upload File:</label>
            <input
              type="file"
              id="file"
              name="file"
              onChange={handleChange}
              required
              className="form-control"
              accept="image/*,video/*,audio/*"
            />
            <small className="form-text">
              Supported file types: images (JPEG, PNG, GIF), videos (MP4, WebM), audio (MP3, WAV)
            </small>
          </div>
        ) : (
          <div className="form-group">
            <label htmlFor="content">Text Content:</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              className="form-control"
              rows="6"
            />
          </div>
        )}
        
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
            {status.loading ? "Uploading..." : "Upload Stimulus"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default StimuliCreate;