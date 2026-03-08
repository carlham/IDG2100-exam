import { useState } from 'react';
import { requestResearcher } from '../utils/api';

function ResearcherRequestForm({ onRequestSubmitted }) {
  //state for managing input data
    const [formData, setFormData] = useState({
        reason: '',
        credentials: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    //handle input field changes and update form state
    const handleChange = (event) => {
        const { name, value } = event.target;
        //spreading the existing form data and updating the specific field that changed
        setFormData({ ...formData, [name]: value});
    };

    //handle form submission, send request to backend
    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await requestResearcher(formData);
            setSuccess(true);
            setFormData({ reason: '', credentials: '' });
            
            //call the callback to update parent component
            if (onRequestSubmitted) {
                onRequestSubmitted();
            }
        } catch (error) {
            setError(error.message || "Failed to send request");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="success-message">
                <h3>Request Submitted Successfully!</h3>
                <p>Your request has been successfully submitted. We will notify you once it is processed.</p>
                <p>Click "Back to Profile" to return to your profile.</p>
            </div>
        )
    }

  
    return (
        <div className="researcher-request-form">
          <h2>Request Educator/Researcher Status</h2>
          <p>As an educator/researcher, you'll be able to create and publish quizzes for students.</p>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reason">Why do you want to become an educator?</label>
              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                placeholder="Explain why you want educator status and how you plan to use it..."
                rows={4}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="credentials">Academic or Professional Credentials</label>
              <textarea
                id="credentials"
                name="credentials"
                value={formData.credentials}
                onChange={handleChange}
                required
                placeholder="List your relevant qualifications, institution, position, etc."
                rows={4}
              />
            </div>
            
            <button 
              type="submit" 
              className="submit-button" 
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>
      );
    }
    
export default ResearcherRequestForm;