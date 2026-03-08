/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/ForEducatorsPage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchEducators } from '../utils/api';
import { LiaUniversitySolid } from "react-icons/lia";

function EducatorsListPage() {
  const [educators, setEducators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    //responsible for fetching thhe list of educators, runs after the component is rendered
    async function loadEducators() {
      try {
        const data = await fetchEducators();
        console.log('Fetched educators:', data); // Log the fetched data
        //if successful update the 'educators' with received data
        setEducators(data);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Failed to load educators.');
        setLoading(false);
      }
    }

    loadEducators();
  }, []); //ensures that effect runs only once after the render

 //if loading is true, show loading message
 if (loading) {
    return <div>Loading profiles...</div>;
  }

  //if there is an error display error message
  if (error) {
    return <div>Error: {error}</div>;
  }


  return (
    <main className="educators-list-page">
      <h1>Our Educators</h1>
      {/*checks if there are educators in the array*/}
      {educators.length > 0 ? (
        <ul className="educator-list">
          {educators.map(educator => (
            <li key={educator._id} className="educator-item">
              
                <div className="educator-card">
                  {/*if the educator has a picutre, rnder it*/}
                  {educator.picture && <img src={educator.picture} alt={educator.name} className="educator-picture" />}
                  <h2 className="educator-name">{educator.name}</h2>
                  <p className="educator-institution"><LiaUniversitySolid /> {educator.institution}</p>
                  {/*description of the educator, shorten it if its too long*/}
                  <p className="educator-description">
                    {educator.about ? educator.about.substring(0, 160) + '...' : 'No description available.'}
                  </p>
                  <Link to={`/educators/${educator._id}`}><button className="view-profile-button">View Profile</button></Link>
                </div>
            </li>
          ))}
        </ul>
      ) : (
        //display if no educators
        <p>No educators found.</p>
      )}
    </main>
  );
}

export default EducatorsListPage;