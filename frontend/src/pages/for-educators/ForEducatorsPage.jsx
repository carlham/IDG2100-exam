/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/ForEducatorsPage.jsx
ORINGNALLY CREATED BY: JAKUB OLZSEWSKII
MODIFIED FOR RESEARCHER DASHBOARD
*/
import { Link, Route, Routes } from "react-router-dom";
import QuizzesDashboard from "./dashboards/QuizzesDashboard";
import QuestionsDashboard from "./dashboards/QuestionsDashboard";
import StimuliDashboard from "./dashboards/StimuliDashboard";
import NotFound from "../NotFound";
import "./dashboardStyles.css";

function ForEducatorsPage() {
  return (
    <main className="for-educators-page">
      <h1>Researcher Dashboard</h1>
      
      <nav className="dashboard-nav">
        <ul>
          <li>
            <Link to="/educators/dashboard/quizzes">
              <button className="nav-button">Quiz Management</button>
            </Link>
          </li>
          <li>
            <Link to="/educators/dashboard/stimuli">
              <button className="nav-button">Stimuli Management</button>
            </Link>
          </li>
          <li>
            <Link to="/educators/dashboard/questions">
              <button className="nav-button">Question Management</button>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="dashboard-content">
        <Routes>
          <Route path="/quizzes/*" element={<QuizzesDashboard />} />
          <Route path="/questions/*" element={<QuestionsDashboard />} />
          <Route path="/stimuli/*" element={<StimuliDashboard />} />
          <Route index element={
            <div className="dashboard-welcome">
              <h2>Researcher Dashboard</h2>
              <p>This dashboard allows you to:</p>
              <ul>
                <li>Create, edit, and delete quizzes</li>
                <li>Upload and manage stimuli (images, videos, text)</li>
                <li>Create and manage questions within quizzes</li>
                <li>View and analyze participant responses</li>
              </ul>
              <p>Select a management area from the navigation above to get started.</p>
            </div>
          } />
              <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </main>
  );
}

export default ForEducatorsPage;

/*
      <h1>For Educators</h1>
      <p>This section is intended for researchers and educators.</p>
      <ul>
        <li>CRUD operations on quizzes</li>
        <li>CRUD operations on questions</li>
        <li>Upload functionality</li>

      </ul>
      <p>
        This is a placeholder page. The functionality for educators is not yet implemented.
        Please check back later for updates.
      </p> */
