import { useState, useEffect } from "react";
import {
  Link,
  Routes,
  Route,
  useNavigate
} from "react-router-dom";
import StimuliList from "../stimuli/StimuliList";
import StimuliCreate from "../stimuli/StimuliCreate";
import StimuliEdit from "../stimuli/StimuliEdit";
import { getAllStimuli } from "../../../utils/api";

function StimuliDashboard() {
  const [stimuli, setStimuli] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const loadStimuli = async () => {
    try {
      setLoading(true);
      const data = await getAllStimuli();
      setStimuli(data);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to load stimuli");
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    loadStimuli();
    navigate("/educators/dashboard/stimuli");
  };

  useEffect(() => {
    loadStimuli();
  }, []); 

  return (
    <div className="stimuli-dashboard">
      <h2>Stimuli Management</h2>
      <div className="dashboard-actions">
        <Link to="/educators/dashboard/stimuli/create">
          <button className="primary-button">Upload New Stimulus</button>
        </Link>
      </div>

      <Routes>
        <Route
          index
          element={
            <StimuliList stimuli={stimuli} loading={loading} error={error} />
          }
        />
        <Route
          path="create"
          element={
            <StimuliCreate
              onSuccess={handleSuccess}
            />
          }
        />
        <Route
          path=":stimuliId/edit"
          element={
            <StimuliEdit
              onSuccess={handleSuccess}
            />
          }
        />
      </Routes>
    </div>
  );
}

export default StimuliDashboard;
