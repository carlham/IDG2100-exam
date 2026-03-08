import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchEducatorQuizzes, fetchQuizParticipationCounts } from "../utils/api";
import { IoPeople } from "react-icons/io5";

function EducatorQuizzes({ educatorId, educatorName }) {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    //hook that runs whenever the components mounts or the educatorId changes
    useEffect(() => {
        async function loadQuizzes() {
          try {
              //fetching basic quiz data for a specific educator
              const quizData = await fetchEducatorQuizzes(educatorId);
              
              //storing participation counts separately cause data might fail to load
              let participationCounts = {};
              try {
                participationCounts = await fetchQuizParticipationCounts();
              } catch (countError) {
                console.error("Failed to fetch participation counts", countError);
              }
              
              //merge quiz data with participation counts, each quiz gets a participationCount property
              const quizzesWithParticipation = quizData.map(quiz => {
                return {
                  ...quiz, //this speards all existing quiz properties
                  participationCount: participationCounts[quiz._id] || 0 //default to 0 if no count found
                };
              });
              
              //update the state with quizzes that have participation counts
              setQuizzes(quizzesWithParticipation);
              setLoading(false);
          } catch (err) {
              setError(err.message || "Failed to load quizzes.");
              setLoading(false);
          }
        }
    
        loadQuizzes();
    }, [educatorId]); //dependency array, reruns when educatorId changes
    
    if (loading) {
        return <div>Loading quizzes...</div>;
    }
    
    if (error) {
        return <div>Error: {error}</div>;
    }
    
    return (
        <>
        <h1 className="profile-quiz-title">Quizzes created by {educatorName}</h1>
        {quizzes.length > 0 ? (
            <ul className="quiz-list">
            {/*mapping over each quiz to create individual quiz cards*/}
            {quizzes.map((quiz) => ( 
                <li key={quiz._id} className="quiz-item">
                    <div className="quiz-card">
                    {quiz.image && <img src={quiz.image} alt={quiz.title} className="quiz-image" />}
                    <h2 className="quiz-title">{quiz.title}</h2>
                    <p className="quiz-description">
                        {quiz.description ? quiz.description.substring(0, 100) + '...' : 'No description available.'}
                    </p>
                    <p className="quiz-participation"><IoPeople /> {quiz.participationCount}</p>
                    <Link to={`/quizzes/${quiz._id}`}>
                        <button className="start-quiz-button">Take Quiz</button>
                    </Link>
                    </div>
                </li>
            ))}
            </ul>
        ) : (
            <p>No quizzes found for this educator.</p>
        )}
        </>
    );
};

export default EducatorQuizzes;