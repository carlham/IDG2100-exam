/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/DemographicsPage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { submitDemographics } from '../utils/api';

function DemographicsPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [ageGroup, setAgeGroup] = useState('');
  const [gender, setGender] = useState('');
  const [aiFamiliarity, setAiFamiliarity] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAgeGroupChange = (event) => {
    //event handler for when the user selects their age group
    setAgeGroup(event.target.value);
  };

  const handleGenderChange = (event) => {
    //event handler for when the user selects their age group
    setGender(event.target.value);
  };

  const handleAiFamiliarityChange = (event) => {
    //event handler for when the user selects their AI familiarity level
    setAiFamiliarity(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const demographicsData = {
      ageGroup,
      gender,
      aiFamiliarity,
    };

    try {
      const response = await submitDemographics(sessionId, demographicsData);
      if (response && response.message === "Demographics submitted successfully.") {
        console.log('Demographics submitted, navigating to results');
        // Navigate to results page after successful submission
        navigate(`/sessions/${sessionId}/results`);
      } else {
        setError(response?.message || 'Failed to submit demographics.');
      }
    } catch (err) {
      console.error('Error submitting demographics:', err);
      setError(err.message || 'Failed to submit demographics.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="demographics-page">
      <h1>Demographic Questionnaire</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="ageGroup">Age Group:</label>
          <select id="ageGroup" value={ageGroup} onChange={handleAgeGroupChange} required>
            <option value="">Select your age group</option>
            <option value="18-24">18-24</option>
            <option value="25-34">25-34</option>
            <option value="35-44">35-44</option>
            <option value="45-54">45-54</option>
            <option value="55+">55+</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="gender">Gender:</label>
          <select id="gender" value={gender} onChange={handleGenderChange} required>
            <option value="">Select your gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="preferNotToSay">Prefer not to say</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="aiFamiliarity">Familiarity with AI:</label>
          <select id="aiFamiliarity" value={aiFamiliarity} onChange={handleAiFamiliarityChange} required>
            <option value="">Select your familiarity level</option>
            <option value="none">Not at all familiar</option>
            <option value="basic">Basic understanding</option>
            <option value="intermediate">Intermediate understanding</option>
            <option value="advanced">Advanced understanding</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        {error && <p className="error-message">{error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Questionnaire'}
        </button>
      </form>
    </main>
  );
}

export default DemographicsPage;