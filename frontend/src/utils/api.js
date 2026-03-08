/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/tree/main/frontend/src/utils
MADE BY JAKUB OLSZEWSKI
MODIFIED BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/

export const API_BASE_URL = 'http://localhost:8082/api';

export async function registerUser(userData) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      // Extract the error message properly
      const errorMessage = data.error || data.message || (data.errors && data.errors.length > 0 ? data.errors[0].msg : 'Registration failed');
      throw new Error(errorMessage);
    }
    
    return data;
  } catch (error) {
    console.error("Error registering user:", error);
    throw error;
  }
}

export async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include'
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      // Check for banned user message
      if (data.error && data.error.includes("banned")) {
        throw new Error("Your account has been banned. Please contact the administrator for more information.");
      }
      
      // Check for verification error message
      if (data.error && data.error.includes("verify your email")) {
        throw new Error("Please verify your email address before logging in. Check your inbox for the verification link.");
      }
      
      throw new Error(data.error || "Login failed. Please check your credentials.");
    }
    
    return data;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
}

export async function getuserProfile() {
  try {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
}

export async function fetchUserProfile() {
  try {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
}

// Logout user
export async function logoutUser() {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Logout failed");
    }
    
    return { success: true };
  } catch (error) {
    console.error("Error during logout:", error);
    return { success: false, error: error.message };
  }
}

// Check authentication status
export async function checkAuthStatus() {
  try {
    console.log("Checking auth status...");
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      credentials: 'include'
    });
    
    console.log("Auth status response:", response.status);
    
    if (!response.ok) {
      if (response.status === 401) {
        console.log("Trying to refresh token...");
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
          credentials: 'include'
        });
        
        console.log("Refresh response:", refreshResponse.status);
        
        if (!refreshResponse.ok) {
          throw new Error('Session expired');
        }
        
        const refreshData = await refreshResponse.json();
        console.log("Refresh data:", refreshData);
        return refreshData;
      }
      throw new Error('Authentication failed');
    }
    
    const data = await response.json();
    console.log("Auth data:", data);
    
    // Make sure we're returning in the expected format
    return {
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role
      }
    };
  } catch (error) {
    //silently handle authentication failures for anonymous users
    //only log if it's not a network or auth error
    if (!error.message.includes('Authentication failed') && !error.message.includes('Session expired')) {
      console.error("Auth check failed:", error);
    }
    throw error;
  }
}

//fetch all published quizzes from backend (for public listing)
export async function fetchQuizzes() {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes?published=true`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    //if successful, parse the JSON response body and return it
    return await response.json();
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    throw error;
  }
}
//fetch details of a specific quiz using its ID
export async function fetchQuizDetails(quizId) {
  try {
    //request to the backend to get quiz details
    //using the quiz ID in the url
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching quiz details for ID ${quizId}:`, error);
    throw error;
  }
}

//function to start a quiz session using the quiz ID and demographic data
export async function startQuizSession(quizId) {  try {
    if (!quizId) {
      throw new Error("Quiz ID is required to start a session");
    }

    console.log("Starting session for quiz:", quizId);
    //temporary demographic data for testing
    const dummyData = {
      ageGroup: "18-24",
      gender: "prefer not to say",
      familiarityWithAI: 3,
      timeSpent: 0 
    };

    const response = await fetch(`${API_BASE_URL}/sessions/start/${quizId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dummyData)
    });
    
    if (!response.ok) {
      // Try to parse as JSON first, but handle HTML error pages
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error starting quiz session for quiz ID ${quizId}:`, error);
    throw error;
  }
}

//function to fetch the next question in a quiz session using the session ID
export async function fetchQuestion(sessionId, questionId) {
  try {
    console.log(`Fetching question: sessionId=${sessionId}, questionId=${questionId}`);
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/questions/${questionId}`);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Question data received:', data);
    return data;
  } catch (error) {
    console.error(`Error fetching question ${questionId} for session ${sessionId}:`, error);
    throw error;
  }
}

//function to submit the answer for a question in a quiz session
export async function submitAnswer(sessionId, questionId, selectedAnswerIndex, selectedOptionText, timeTaken = 0) {
  try {
    console.log(`Submitting answer for session ${sessionId}, question ${questionId}:`, {
      selectedAnswerIndex, 
      selectedOptionText,
      timeTaken
    });
    
    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/questions/${questionId}/answer`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedAnswer: selectedAnswerIndex,
          selectedOptionText: selectedOptionText,
          timeTaken,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`Failed to submit answer: ${response.status}`);
    }

    const data = await response.json();
    console.log('Answer submission response:', data);
    return data;
  } catch (error) {
    console.error('Error submitting answer:', error);
    throw error;
  }
}

//function to submit the demographic data for a quiz session using the session ID
export async function submitDemographics(sessionId, demographicsData) {
  try {
    console.log(`Submitting demographics for session ${sessionId}:`, demographicsData);
    
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/demographics`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(demographicsData),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error submitting demographics for session ${sessionId}:`, error);
    throw error;
  }
}

//function to fetch the results of a quiz session using the session ID
export async function fetchQuizResults(sessionId) {
  try {
    //GET request to the '/sessions/:sessionId/results' endpoint
    //to get the results of a specific quiz session
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/results`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json(); // Expecting { score: number, totalQuestions: number, percentage: number, answers: array }
  } catch (error) {
    console.error(`Error fetching results for session ${sessionId}:`, error);
    throw error;
  }
}

//function to fetch the list of educators from the backend
export async function fetchEducators() {
  try {
    //GET request to the '/users/educators' endpoint
    //to get the list of all educators
    const response = await fetch(`${API_BASE_URL}/users`);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    //filter educators from response to list only educators
    const educators = data.filter(user => user.role === 'researcher');

    return await educators;
  } catch (error) {
    console.error("Error fetching educators:", error);
    throw error;
  }
}

//function to fetch the details of a specific educator using their ID
export async function fetchEducatorDetails(educatorId) {
  try {
    //GET request to the '/users/educators/:educatorId' endpoint
    //to get the details of a specific educator
    const response = await fetch(`${API_BASE_URL}/users/${educatorId}`);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching educator details for ID ${educatorId}:`, error);
    throw error;
  }
}

//get all pending researcher/educator requests
export async function fetchPendingResearcherRequests() {
  try {
    const response = await fetch(`${API_BASE_URL}/users/researcher-requests`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error fetching pending researcher requests:", error);
    throw error;
  }
}

export async function reviewResearcherRequest(userId, approved) {
  try {
    const response = await fetch(`${API_BASE_URL}/users/researcher-requests/${userId}/review`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ approved }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error reviewing researcher request:", error);
    throw error;
  }
}

export async function fetchPlatformAnalytics() {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/analytics`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error fetching platform analytics:", error);
    throw error;
  }
}

// Search for users
export async function searchUsers(query) {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/search?q=${encodeURIComponent(query)}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error searching users:", error);
    throw error;
  }
}

// Ban or unban a user
export async function updateUserBanStatus(userId, isBanned) {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/ban`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isBanned }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error updating user ban status:", error);
    throw error;
  }
}

export async function requestResearcher(data) {
  try {
    const response = await fetch(`${API_BASE_URL}/users/request-researcher`, {
      method: 'POST',
      credentials: 'include', // This enables cookies to be sent
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error requesting researcher role:", error);
    throw error;
  }
}
    
//function to fetch the quizzes created by a specific educator using their ID
export async function fetchEducatorQuizzes(educatorId) {
  try {
    console.log(`Fetching quizzes for educator ID: ${educatorId}`);
    //GET request to the '/users/educators/:educatorId/quizzes' endpoint
    //to get the quizzes created by a specific educator
    const response = await fetch(`${API_BASE_URL}/users/${educatorId}/quizzes`, {
      credentials: 'include',
    });

    console.log(`Response status: ${response.status}`);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Quizzes data received:', data);
    return data;
  } catch (error) {
    console.error(`Error fetching quizzes for educator ID ${educatorId}:`, error);
    throw error;
  }
}

//RESEARCHER DASHBOARD API FUNCTIONS
//CRUD on quizzes, stimuli, and questions

//create a new quiz
export async function createQuiz(quizData) {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quizData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating quiz:', error);
    throw error;
  }
}

//update an existing quiz
export async function updateQuiz(quizId, quizData) {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quizData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating quiz:', error);
    throw error;
  }
}

//delete a quiz
export async function deleteQuiz(quizId) {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return true; //successfully deleted
  } catch (error) {
    console.error('Error deleting quiz:', error);
    throw error;
  }
}

//get all stimuli
export async function getAllStimuli() {
  try {
    const response = await fetch(`${API_BASE_URL}/stimuli`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching stimuli:', error);
    throw error;
  }
}

//get a specific stimulus by ID
export async function getStimulusById(stimulusId) {
  try {
    const response = await fetch(`${API_BASE_URL}/stimuli/${stimulusId}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching stimulus details:', error);
    throw error;
  }
}

//create a new stimulus
export async function createStimulus(stimulusData, type = 'text') {
  try {
    let response;
    
    if (type === 'file') {
      //for file uploads, we use FormData
      response = await fetch(`${API_BASE_URL}/stimuli`, {
        method: 'POST',
        credentials: 'include',
        body: stimulusData
      });
    } else {
      //for text stimuli - add type explicitly
      const dataWithType = { ...stimulusData, type: 'text' };
      response = await fetch(`${API_BASE_URL}/stimuli`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataWithType)
      });
    }

    if (!response.ok) {
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
      } else {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating stimulus:', error);
    throw error;
  }
}

//delete a stimulus
export async function deleteStimulus(stimulusId) {
  try {
    const response = await fetch(`${API_BASE_URL}/stimuli/${stimulusId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return true; //successfully deleted
  } catch (error) {
    console.error('Error deleting stimulus:', error);
    throw error;
  }
}

//update an existing stimulus
export async function updateStimulus(stimulusId, stimulusData) {
  try {
    const response = await fetch(`${API_BASE_URL}/stimuli/${stimulusId}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(stimulusData)
    });
    const data = await response.json();
    console.log("Update stimulus response body:", data);

    if (!response.ok) {
      const errorData = data;
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return data
  } catch (error) {
    console.error('Error updating stimulus:', error);
    throw error;
  }
}

//get all questions for a quiz
export async function getQuestionsForQuiz(quizId) {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/questions`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching questions for quiz:', error);
    throw error;
  }
}

//add a question to a quiz
export async function addQuestionToQuiz(quizId, questionData) {
  try {
    const response = await fetch(`${API_BASE_URL}/questions/${quizId}/questions`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(questionData)
    });
    console.log("Question data:", response.status);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error adding question to quiz:', error);
    throw error;
  }
}

//update a question in a quiz
export async function updateQuestionInQuiz(quizId, questionId, questionData) {
  try {
    //check if valid ids and data
    if (!quizId || !questionId) {
      throw new Error("Quiz ID and Question ID are required");
    }

    //add more detailed logging for debugging
    console.log("Updating question with details:", { 
      quizId, 
      questionId, 
      data: JSON.stringify(questionData, null, 2)
    });

    const endpointUrl = `${API_BASE_URL}/questions/${quizId}/question/${questionId}`;
    
    console.log("Using endpoint:", endpointUrl);

    const response = await fetch(endpointUrl, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(questionData)
    });

    //check for different types of responses
    const contentType = response.headers.get("content-type");
    console.log("Response status:", response.status, "Content-Type:", contentType);
    
    if (!response.ok) {
      if (contentType && contentType.includes("application/json")) {
        const errorData = await response.json();
        console.error("Server returned error:", errorData);
        throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
      } else {
        const errorText = await response.text();
        console.error("Server returned non-JSON error:", errorText);
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }
    }

    //successful responses
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    } else {
      return { success: true, message: "Question updated successfully" };
    }
  } catch (error) {
    console.error('Error updating question in quiz:', error);
    throw error;
  }
}

//delete a question from a quiz
export async function deleteQuestionFromQuiz(quizId, questionId) {
  try {
    const response = await fetch(`${API_BASE_URL}/questions/${quizId}/question/${questionId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return true; //successfully deleted
  } catch (error) {
    console.error('Error deleting question from quiz:', error);
    throw error;
  }
}

//function to send quiz results to quiz participants via email if they want to
export async function sendQuizResultsEmail(sessionId, email) {
  try {
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/results/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error sending results email for session ${sessionId}:`, error);
    throw error;
  }
}

// Function to get participation counts for all quizzes
export async function fetchQuizParticipationCounts() {
  try {
    // Updated path to include /sessions/ prefix
    const response = await fetch(`${API_BASE_URL}/sessions/analytics/quiz-participation`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`HTTP error ${response.status}: ${errorText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching quiz participation counts:', error);
  }
}

export async function forgotPassword(email) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw error;
  }
}

//reset password
export async function resetPassword(token, password){
  try {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password/${token}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password}),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error("Error resetting password:", error);
    throw error;
  }
}

// Fetch analytics for a specific quiz
export async function fetchQuizAnalytics(quizId) {
  try {
    const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/analytics`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error fetching analytics for quiz ${quizId}:`, error);
 }
}

//delete user account
export async function deleteUserAccount() {
  try {
    const response = await fetch(`${API_BASE_URL}/users/delete`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return { success: true, message: "Account deleted successfully" };
  } catch (error) {
    console.error('Error deleting user account:', error);
    throw error;
  }
}