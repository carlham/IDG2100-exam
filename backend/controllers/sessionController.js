//refactored a bit, taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham, made by Carl

import * as sessionService from "../services/sessionService.js";

//helper functions for generating performance messages
function generateOverallPerformanceMessage(percentile, totalCount) {
  if (percentile === null || totalCount === 0) {
    return "There is currently not enough data to compare your performance.";
  }
  
  if (percentile >= 90) {
    return `You performed better than ${percentile}% of all participants! Excellent job!`;
  } else if (percentile >= 75) {
    return `You performed better than ${percentile}% of all participants. Great work!`;
  } else if (percentile >= 50) {
    return `You performed better than ${percentile}% of all participants. Good job!`;
  } else if (percentile >= 25) {
    return `You performed better than ${percentile}% of all participants. Keep practicing!`;
  } else {
    return `You performed better than ${percentile}% of all participants. There's room for improvement!`;
  }
}

function generateCategoryPerformanceMessage(percentile, totalCount, demographic) {
  if (percentile === null || totalCount === 0) {
    return `There is not enough data in your demographics group (${demographic.ageGroup}, ${demographic.gender}) to compare performance.`;
  }
  
  return `Among people in your age group (${demographic.ageGroup}) and gender (${demographic.gender}), you performed better than ${percentile}% of participants.`;
}

//GET all sessions
export const getAllSessions = async (req, res, next) => {
  try {
    const sessions = await sessionService.getAllSessions();
    res.status(200).json(sessions);
  } catch (error) {
    console.error("Error getting sessions:", error);
    next(error);
  }
};

//POST a session
export const createSession = async (req, res, next) => {
  try {
    console.log("Creating session with params:", req.params);
    console.log("Request body:", req.body);
    
    const quizId = req.params.quizid;

    //check if quizid is valid
    if (!quizId) {
      console.log("Missing quizId in request params");
      return res.status(400).json({ error: "Quiz ID is required" });
    }
    
    const sessionData = {
      quizId: quizId,
      demographic: req.body || {},
      deviceType: req.headers["user-agent"] || "unknown",
      status: "incomplete",
    };
    
    console.log("Creating session with data:", sessionData);

    //create new session
    const session = await sessionService.createSession(quizId, sessionData);//check if the quiz has questions
    if (!session.quizId || !session.quizId.questions || session.quizId.questions.length === 0) {
      return res.status(400).json({ error: "This quiz has no questions" });
    }
    
    //get first question from quiz
    const firstQuestionId = session.quizId.questions[0]._id;

    res.status(201).json({
      sessionId: session._id,
      firstQuestionId: firstQuestionId
    })
  } catch (error) {
    console.error("Error creating quiz session:", error);
    next(error);
  }
};

//GET a session by ID
export const getSessionById = async (req, res, next) => {
  try {
    const sessionId = req.params.id;
    const session = await sessionService.getSessionById(sessionId);
    res.status(200).json(session);
  } catch (error) {
    console.error("Error getting session by ID:", error);
    next(error);
  }
};


//GET question for a session
export const getSessionQuestion = async (req, res, next) => {
  try {
    const { sessionId, questionId } = req.params;
    
    //get question data from service
    const { question, questionIndex, totalQuestions, quiz } = await sessionService.getSessionQuestion(sessionId, questionId);
    
    //get URLs for stimuli
    const stimulus1Url = question.stimuli[0] ? 
      `${req.protocol}://${req.get('host')}/api/stimuli/${question.stimuli[0].originalId}/content` : 
      null;
      
    const stimulus2Url = question.stimuli[1] ? 
      `${req.protocol}://${req.get('host')}/api/stimuli/${question.stimuli[1].originalId}/content` : 
      null;
    
    //get the labels and types for stimuli
    const stimuliLabels = question.stimuli.map(s => s.label);
    const stimuliTypes = question.stimuli.map(s => s.type);
    
    //format the response for the frontend
    res.status(200).json({
      text: question.text,
      type: question.type,
      stimulus1: stimulus1Url,
      stimulus2: stimulus2Url,
      stimuliLabels: stimuliLabels,
      stimuliTypes: stimuliTypes,
      options: question.options.map(opt => ({
        text: opt.text,
        isCorrect: opt.isCorrect
      })),
      questionIndex: questionIndex,
      totalQuestions: totalQuestions,
      nextQuestionId: questionIndex < totalQuestions - 1 ? 
        quiz.questions[questionIndex + 1]._id : null,
      previousQuestionId: questionIndex > 0 ? 
        quiz.questions[questionIndex - 1]._id : null,
      isLastQuestion: questionIndex === totalQuestions - 1,
      feedbackType: quiz.feedbackType || "immediate" // Include the quiz's feedback type in the response
    });
  } catch (error) {
    console.error("Error fetching question:", error);
    if (error.message === 'Session not found' || error.message === 'Quiz not found' || error.message === 'Question not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
};

//submit answer to a question
export const submitQuestionAnswer = async (req, res, next) => {
  try {
    const { sessionId, questionId } = req.params;
    const { selectedAnswer, selectedOptionText, timeTaken } = req.body;
    
    console.log(`Processing answer: session=${sessionId}, question=${questionId}`, { 
      index: selectedAnswer,
      text: selectedOptionText,
      time: timeTaken 
    });
    
    const answerData = { selectedAnswer, selectedOptionText, timeTaken };
    const result = await sessionService.submitQuestionAnswer(sessionId, questionId, answerData);
    
    res.status(200).json(result);
  } catch (error) {
    console.error("Error processing answer:", error);
    if (error.message === 'Session not found' || error.message === 'Quiz not found' || error.message === 'Question not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
};

//submit demographics data
export const submitDemographics = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const demographicData = req.body;
    
    console.log(`Receiving demographic data for session ${sessionId}:`, demographicData);
    
    await sessionService.submitDemographics(sessionId, demographicData);
    
    res.status(200).json({ message: "Demographics submitted successfully." });
  } catch (error) {
    console.error("Error submitting demographics:", error);
    if (error.message === 'Session not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
};

//get session results
export const getSessionResults = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    
    //get results data from service
    const resultsData = await sessionService.getSessionResults(sessionId);
    
    //generate performance messages
    const performanceRelativeAll = generateOverallPerformanceMessage(
      resultsData.overallPercentile, 
      resultsData.totalParticipants
    );
    
    const performanceRelativeCategory = generateCategoryPerformanceMessage(
      resultsData.categoryPercentile,
      resultsData.categoryParticipants,
      resultsData.demographic
    );
    
    //add messages to results
    const response = {
      ...resultsData,
      performanceRelativeAll,
      performanceRelativeCategory
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching quiz results:", error);
    if (error.message === 'Session not found' || error.message === 'Quiz not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
};

//get session details
export const getSessionDetails = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    
    //get session data
    const session = await sessionService.getSessionDetails(sessionId);
    
    res.status(200).json(session);
  } catch (error) {
    console.error("Error fetching session details:", error);
    if (error.message === 'Session not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
};

//send session results via email
export const sendSessionResultsEmail = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { email } = req.body;
    
    //validate email
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: "Valid email address is required" });
    }
    
    console.log(`Sending results for session ${sessionId} to email: ${email}`);
    
    //send results to email
    const result = await sessionService.sendSessionResultsEmail(sessionId, email);
    
    res.status(200).json(result);
  } catch (error) {
    console.error("Error sending results email:", error);
    if (error.message === 'Session not found' || error.message === 'Quiz not found') {
      res.status(404).json({ error: error.message });
    } else {
      next(error);
    }
  }
};

export const getQuizParticipationCounts = async (req, res, next) => {
  try {
    // Fetch all sessions
    const sessions = await sessionService.getAllSessions();
    
    // Count sessions per quiz
    const counts = {};
    sessions.forEach(session => {
      const quizId = session.quizId._id ? session.quizId._id.toString() : session.quizId.toString();
      counts[quizId] = (counts[quizId] || 0) + 1;
    });
    
    res.status(200).json(counts);
  } catch (error) {
    console.error("Error getting quiz participation counts:", error);
    next(error);
  }
};