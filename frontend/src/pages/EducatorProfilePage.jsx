/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/EducatorProfilePage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchEducatorDetails } from '../utils/api';
import EducatorQuizzes from '../components/EducatorQuizzes.jsx';
import { LiaUniversitySolid } from "react-icons/lia";
import { FaLongArrowAltLeft } from "react-icons/fa";

function EducatorProfilePage() {
  const { educatorId } = useParams(); 
  const [educator, setEducator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadEducatorDetails() {
      try {
        //function to retrieve the educatorss data
        const data = await fetchEducatorDetails(educatorId);
        //if successful, update the 'educator' the received data
        setEducator(data);
        setLoading(false);
      } catch (err) {
        setError(err.message || `Failed to load educator details for ID: ${educatorId}`);
        setLoading(false);
      }
    }
    //function for fetching of educator details
    loadEducatorDetails();
  }, [educatorId]); //only runs if the id in the url changes


 //if loading is true, show loading message
 if (loading) {
    return <div>Loading profile...</div>;
  }

  //if there is an error display error message
  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!educator) {
    return <div>Educator not found.</div>;
  }

  return (
    <main className="educator-profile-page">
      <Link to="/educators" className="back-link"><FaLongArrowAltLeft /> Back to researcher list</Link>
      <section className="educator-info">
        {/*if picutre for an educator exists, display it*/}
        {educator.picture && (
          <img src={educator.picture} alt={educator.name} className="educator-profile-picture" />
        )}
        <img src="/profile-img.png" alt="Placeholder" className="educator-profile-picture" />
        <div>
          <h1 className="educator-profile-name">{educator.name}</h1>
          <p className="educator-profile-institution"><LiaUniversitySolid /> {educator.institution}</p>
          <p className="educator-profile-description">{educator.about}</p>
        </div>
      </section>
      <section className="educator-quizzes">
        <EducatorQuizzes educatorId={educatorId} educatorName={educator.name} />
      </section>
    </main>
  );
}

export default EducatorProfilePage;