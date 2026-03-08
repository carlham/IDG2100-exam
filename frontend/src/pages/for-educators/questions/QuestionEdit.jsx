import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuestionsForQuiz, updateQuestionInQuiz, getAllStimuli } from "../../../utils/api";

function QuestionEdit({ onSuccess }) {
  const { quizId, questionId } = useParams();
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

  const [originalQuestion, setOriginalQuestion] = useState(null);
  const [stimuli, setStimuli] = useState([]);
  const [selectedStimulus, setSelectedStimulus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    //load both question details and available stimuli
    const loadData = async () => {
      try {
        setLoading(true);
        //get all questions for the quiz
        const questions = await getQuestionsForQuiz(quizId);
        //find the specific question by ID
        const question = questions.find(q => q._id === questionId);
        
        if (!question) {
          throw new Error("Question not found");
        }
        
        setOriginalQuestion(question);
        
        //populate form with question data
        setFormData({
          text: question.text || "",
          type: question.type || "identification",
          options: question.options || [{ text: "", isCorrect: true }, { text: "", isCorrect: false }],
          correctAnswer: question.correctAnswer || "",
          stimuli: question.stimuli || []
        });
        
        //load stimuli for dropdown
        const stimuliData = await getAllStimuli();
        setStimuli(stimuliData);
        
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to load question");
      } finally {
        setLoading(false);
      }
    };
    
    if (quizId && questionId) {
      loadData();
    }
  }, [quizId, questionId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  
  const handleStimulusSelect = (e) => {
    const stimulusId = e.target.value;
    setSelectedStimulus(stimulusId);
  };
  
  const addStimulusToQuestion = () => {
    if (!selectedStimulus) return;
    
    //find the selected stimulus
    const stimulus = stimuli.find(s => s._id === selectedStimulus);
    if (!stimulus) return;
    
    //create the stimulus entry for the question
    const stimulusEntry = {
      originalId: stimulus._id,
      type: stimulus.type,
      content: stimulus.content,
      filePath: stimulus.filePath,
      contentType: stimulus.contentType,
      isAiGenerated: stimulus.isAiGenerated,
      name: stimulus.name,
      description: stimulus.description,
      label: formData.type === 'comparison' ? (formData.stimuli.length === 0 ? 'A' : 'B') : null
    };
    
    //add it to the stimuli array
    setFormData({
      ...formData,
      stimuli: [...formData.stimuli, stimulusEntry]
    });
    
    //reset the selection
    setSelectedStimulus(null);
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

      //create a properly formatted question data object
      const questionData = {
        text: formData.text,
        type: formData.type,
        options: formData.options,
        correctAnswer: formData.options.find(opt => opt.isCorrect)?.text || "",
        stimuli: formData.stimuli
      };

      //submit to API
      await updateQuestionInQuiz(quizId, questionId, questionData);
      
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
      setError(err.message || "Failed to update question");
      console.error("Question update error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !originalQuestion) {
    return <div className="loading">Loading question data...</div>;
  }

  if (error && !originalQuestion) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="question-edit">
      <h3>Edit Question</h3>
      
      {success && (
        <div className="success-message">
          Question updated successfully!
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
            {loading ? "Updating..." : "Update Question"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default QuestionEdit;
