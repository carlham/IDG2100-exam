import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { addQuestionToQuiz, getAllStimuli } from "../../../utils/api";

function QuestionCreate({ onSuccess }) {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    text: "",
    type: "identification",
    options: [
      { text: "", isCorrect: true },
      { text: "", isCorrect: false }
    ],
    correctAnswer: "",
    stimuli: []
  });

  const [stimuli, setStimuli] = useState([]);
  const [selectedStimulus, setSelectedStimulus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    //load available stimuli for selection
    async function loadStimuli() {
      try {
        const data = await getAllStimuli();
        setStimuli(data);
      } catch (err) {
        setError("Failed to load stimuli. " + err.message);
      }
    }
    
    loadStimuli();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    //reset stimuli when question type changes
    if (name === "type") {
        setFormData({
            ...formData,
            [name]: value,
            stimuli: []
        });
        //reset selected stimulus dropdown
        setSelectedStimulus(null);
        //clear any potential stimuli-related error messages
        setError(null);
        console.log("Uploaded stimuli", formData.stimuli)
    } else {
        setFormData({
            ...formData,
            [name]: value,
        });
    }
  };
  
  const handleStimulusSelect = (e) => {
    const stimulusId = e.target.value;
    setSelectedStimulus(stimulusId);
  };
  
  const addStimulusToQuestion = () => {
    if (!selectedStimulus) return;
    //only allow two stimulus for comparison questions
    if (formData.type === "comparison" && formData.stimuli.length >= 2) {
        setError("Only two stimuli are allowed for comparison questions.");
        return;
    }

    console.log("Selected stimulus ID:", selectedStimulus);
    
    //find the selected stimulus
    const stimulus = stimuli.find(s => s._id === selectedStimulus);
    if (!stimulus) {
      console.error("Could not find stimulus with ID:", selectedStimulus);
      console.log("Available stimuli:", stimuli);
      return;
    }
    
    console.log("Found stimulus:", stimulus);
    
    //create the stimulus entry for the question
    const stimulusEntry = {
      id: stimulus._id,
      type: stimulus.type,
      content: stimulus.content,
      filePath: stimulus.filePath,
      contentType: stimulus.contentType,
      isAiGenerated: stimulus.isAiGenerated || false,
      name: stimulus.name || "Unnamed stimulus",
      description: stimulus.description || "",
      label: formData.type === 'comparison' ? (formData.stimuli.length === 0 ? 'A' : 'B') : null
    };
    
    console.log("Created stimulus entry:", stimulusEntry);
    
    //add it to the stimuli array
    const updatedStimuli = [...formData.stimuli, stimulusEntry];
    console.log("Updated stimuli array:", updatedStimuli);
    
    setFormData({
      ...formData,
      stimuli: updatedStimuli
    });
    
    //reset the selection
    setSelectedStimulus(null);
    setError(null);
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = {
      ...newOptions[index],
      text: value
    };
    
    //update the correctAnswer to match the correct option
    const correctOption = newOptions.find(opt => opt.isCorrect);
    
    setFormData({
      ...formData,
      options: newOptions,
      correctAnswer: correctOption ? correctOption.text : ""
    });
  };

  const setCorrectAnswer = (index) => {
    const newOptions = formData.options.map((option, i) => ({
      ...option,
      isCorrect: i === index
    }));
    
    setFormData({
      ...formData,
      options: newOptions,
      correctAnswer: newOptions[index].text
    });
  };

  const addOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { text: "", isCorrect: false }],
    });
  };

  const removeOption = (index) => {
    //don't allow fewer than 2 options
    if (formData.options.length <= 2) return;
    
    const newOptions = formData.options.filter((_, i) => i !== index);
    
    //if we're removing the correct answer, make the first option correct
    let updatedOptions = [...newOptions];
    if (formData.options[index].isCorrect) {
      updatedOptions[0] = {
        ...updatedOptions[0],
        isCorrect: true
      };
    }
    
    setFormData({
      ...formData,
      options: updatedOptions,
      correctAnswer: updatedOptions.find(opt => opt.isCorrect)?.text || ""
    });
  };

  const removeStimulusFromQuestion = (index) => {
    const newStimuli = formData.stimuli.filter((_, i) => i !== index);
    
    //update labels if it's a comparison question
    if (formData.type === 'comparison') {
      const updatedStimuli = newStimuli.map((stimulus, i) => ({
        ...stimulus,
        label: i === 0 ? 'A' : 'B'
      }));
      
      setFormData({
        ...formData,
        stimuli: updatedStimuli
      });
    } else {
      setFormData({
        ...formData,
        stimuli: newStimuli
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      //validate form data
      if (!formData.text.trim()) {
        throw new Error("Question text is required");
      }

      if (formData.options.some(option => !option.text.trim())) {
        throw new Error("All options must have content");
      }

      //ensure at least one stimulus is selected
      if (formData.stimuli.length === 0) {
        throw new Error("At least one stimulus is required");
      }

      //ensure comparison questions have two stimuli
      if (formData.type === "comparison" && formData.stimuli.length !== 2) {
        throw new Error("Comparison questions must have exactly two stimuli");
      }

      //create a properly formatted question data object
      const questionData = {
        text: formData.text,
        type: formData.type,
        options: formData.options,
        correctAnswer: formData.options.find(opt => opt.isCorrect)?.text || "",
        stimuli: formData.stimuli,
        explanation: {
            text: formData.explanation ||"",
            additional: ""
        }
      };

      console.log("Submitting question data:", JSON.stringify(questionData, null, 2));

      //submit to API
      await addQuestionToQuiz(quizId, questionData);
      
      setSuccess(true);
      
      //reset form or navigate away
      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          navigate(`/educators/dashboard/questions/${quizId}`);
        }
      }, 1500);
      
    } catch (err) {
      setError(err.message || "Failed to create question");
      console.error("Question creation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="question-create">
      <h3>Add New Question</h3>
      
      {success && (
        <div className="success-message">
          Question created successfully!
        </div>
      )}
      
      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="text">Question Text:</label>
          <textarea
            id="text"
            name="text"
            value={formData.text}
            onChange={handleChange}
            required
            rows={3}
            placeholder="Enter the question text here..."
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="type">Question Type:</label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
          >
            <option value="identification">Identification</option>
            <option value="comparison">Comparison</option>
          </select>
          <div className="form-text">
            {formData.type === "identification" ? 
              "Identification: Single stimulus questions where users identify characteristics." :
              "Comparison: Questions with multiple stimuli where users compare characteristics."
            }
          </div>
        </div>
        
        <div className="form-group">
          <label>Stimuli:</label>
          {formData.stimuli.length > 0 ? (
            <div className="selected-stimuli">
              {formData.stimuli.map((stimulus, index) => (
                <div key={index} className="selected-stimulus">
                  <div className="stimulus-info">
                    <strong>{stimulus.name}</strong> ({stimulus.type})
                    {formData.type === "comparison" && <span className="stimulus-label">Label: {stimulus.label}</span>}
                  </div>
                  <button 
                    type="button" 
                    className="remove-stimulus" 
                    onClick={() => removeStimulusFromQuestion(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="stimulus-warning">No stimuli selected. At least one stimulus is required.</p>
          )}

          {formData.type === "comparison" && formData.stimuli.length > 0 && formData.stimuli.length < 2 && (
            <p className="stimulus-warning">Comparison questions require exactly two stimuli.</p>
          )}
          {/*only show stimulus selection if:
            comparison question & two stimuli are selected
            identification question and one stimuli is selected*/}
            {((formData.type === "comparison" && formData.stimuli.length < 2) ||
            (formData.type === "identification" && formData.stimuli.length < 1)) && (
                <div className="add-stimulus-container">
                    <select
                    value={selectedStimulus || ""}
                    onChange={handleStimulusSelect}
                    className="stimulus-select"
                    >
                    <option value="">-- Select a Stimulus --</option>
                    {stimuli.map(stimulus => (
                        <option key={stimulus._id} value={stimulus._id}>
                        {stimulus.name} ({stimulus.type})
                        </option>
                    ))}
                    </select>
                    <button 
                    type="button" 
                    className="secondary-button" 
                    onClick={addStimulusToQuestion}
                    disabled={!selectedStimulus}
                    >
                    Add Stimulus
                    </button>
                </div>
            )}

            {/*message for when maximum stimuli are selected*/}
            {((formData.type === "comparison" && formData.stimuli.length >= 2) ||
            (formData.type === "identification" && formData.stimuli.length >= 1)) && (
                <p className="info-message">
                    {formData.type === "comparison" ?
                    "Maximum of two stimuli selected for comparison." :
                    "Maximum of one stimulus selected for identification."}
                </p>
            )}

        </div>

        <div className="form-group">
            <label>Explanation</label>
            <textarea
              name="explanation"
              value={formData.explanation}
              onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
              placeholder="Enter explanation here..."
              rows={3}
              />

        </div>
        
        <div className="form-group">
          <label>Answer Options:</label>
          {formData.options.map((option, index) => (
            <div key={index} className="option-row">
              <input
                type="text"
                value={option.text}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
                required
              />
              <label>
                <input
                  type="radio"
                  name="correctAnswer"
                  checked={option.isCorrect}
                  onChange={() => setCorrectAnswer(index)}
                />
                Correct Answer
              </label>
              {formData.options.length > 2 && (
                <button 
                  type="button" 
                  className="remove-option" 
                  onClick={() => removeOption(index)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          
          {formData.options.length < 6 && (
            <button 
              type="button" 
              className="add-option secondary-button" 
              onClick={addOption}
            >
              Add Option
            </button>
          )}
        </div>
        
        <div className="form-actions">
          <button 
            type="button" 
            className="secondary-button" 
            onClick={() => navigate(`/educators/dashboard/questions/${quizId}`)}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="primary-button" 
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Question"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default QuestionCreate;
