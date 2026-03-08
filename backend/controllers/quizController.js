//refactored a bit, taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham, made by Carl

import * as quizService from "../services/quizService.js";
import Session from "../schemas/sessionSchema.js";

//GET all quizzes
export const getAllQuizzes = async (req, res, next) => {
  try {
    //filter to get only published quizzes via quizzes?published=true
    const filter = req.query.published === "true" ? { published: true } : {};
    const quizzes = await quizService.getAllQuizzes(filter);
    res.status(200).json(quizzes);
  } catch (error) {
    console.error("Error getting quizzes:", error);
    next(error); //pass the error to the next middleware since we have a global error handler in server.js
  }
};

//GET a quiz by ID
export const getQuizById = async (req, res, next) => {
  try {
    const quizId = req.params.quizid;
    const quiz = await quizService.getQuizById(quizId);
    res.status(200).json(quiz);
  } catch (error) {
    console.error("Error getting quiz by ID:", error);
    next(error);
  }
};

//GET all questions for a quiz
export const getQuestionsForQuiz = async (req, res, next) => {
  try {
    const quizId = req.params.quizid;
    const questions = await quizService.getQuestionsForQuiz(quizId);
    res.status(200).json(questions);
  } catch (error) {
    console.error("Error getting questions for quiz:", error);
    next(error);
  }
};

//GET a question by ID in a quiz
export const getQuestionByIdInQuiz = async (req, res, next) => {
  try {
    const quizId = req.params.quizid;
    const questionId = req.params.questionid;
    const question = await quizService.getQuestionByIdInQuiz(
      quizId,
      questionId
    );
    if (!question) {
      return res.status(404).json({ error: "Question not found" });
    }
    res.status(200).json(question);
  } catch (error) {
    console.error("Error getting question by ID in quiz:", error);
    next(error);
  }
};

//POST a quiz
export const createQuiz = async (req, res, next) => {

  try {
    const quizData = req.body;
    //author from authenticated user if available
    if (req.user && req.user.userId) {
      quizData.author = req.user.userId;
    }
    const quiz = await quizService.createQuiz(quizData);
    res.status(201).json({ id: quiz._id, message: "Quiz created" });
  } catch (error) {
    console.error("Error adding quiz:", error);
    next(error);
  }
};

//PATCH a quiz
export const updateQuiz = async (req, res, next) => {
  const quizId = req.params.quizid;
  const quizData = req.body;

  try {
    const updatedQuiz = await quizService.updateQuiz(quizId, quizData);
    res.status(200).json(updatedQuiz);
  } catch (error) {
    console.error("Error updating quiz:", error);
    next(error);
  }
};

//DELETE a quiz
export const deleteQuiz = async (req, res, next) => {
  const quizId = req.params.quizid;

  try {
    await quizService.deleteQuiz(quizId);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting quiz:", error);
    next(error);
  }
};

// Get analytics for a specific quiz
export const getQuizAnalytics = async (req, res, next) => {
  try {
    const { quizid } = req.params;
    console.log('Fetching analytics for quiz:', quizid);
    
    // Find all completed sessions for this quiz
    const sessions = await Session.find({ 
      quizId: quizid, 
      status: 'completed' 
    }).populate('quizId');
    
    console.log(`Found ${sessions.length} completed sessions for quiz ${quizid}`);
    
    if (sessions.length === 0) {
      return res.status(200).json({
        averageScore: 0,
        completionRate: 0,
        demographics: {
          ageGroups: {},
          genders: {},
          aiFamiliarity: {}
        },
        questionAnalysis: []
      });
    }
    
    // Calculate average score
    const totalScore = sessions.reduce((sum, session) => sum + (session.score || 0), 0);
    const averageScore = Math.round(totalScore / sessions.length);
    
    // Calculate completion rate (assuming all fetched sessions are completed)
    const completionRate = 100; // Since we only fetch completed sessions
    
    // Analyze demographics
    const demographics = {
      ageGroups: {},
      genders: {},
      aiFamiliarity: {}
    };
    
    sessions.forEach(session => {
      if (session.demographic) {
        const { ageGroup, gender, aiFamiliarity } = session.demographic;
        
        if (ageGroup) {
          demographics.ageGroups[ageGroup] = (demographics.ageGroups[ageGroup] || 0) + 1;
        }
        if (gender) {
          demographics.genders[gender] = (demographics.genders[gender] || 0) + 1;
        }
        if (aiFamiliarity) {
          demographics.aiFamiliarity[aiFamiliarity] = (demographics.aiFamiliarity[aiFamiliarity] || 0) + 1;
        }
      }
    });
    
    // Analyze question performance
    const questionAnalysis = [];
    if (sessions.length > 0 && sessions[0].quizId && sessions[0].quizId.questions) {
      sessions[0].quizId.questions.forEach((question, questionIndex) => {
        const questionAttempts = sessions.map(session => 
          session.answers.find(answer => answer.questionId === question._id.toString())
        ).filter(Boolean);
        
        const correctAnswers = questionAttempts.filter(attempt => attempt.correct).length;
        const totalAttempts = questionAttempts.length;
        const correctRate = totalAttempts > 0 ? Math.round((correctAnswers / totalAttempts) * 100) : 0;
        
        const totalTime = questionAttempts.reduce((sum, attempt) => sum + (attempt.timeTaken || 0), 0);
        const averageTime = totalAttempts > 0 ? Math.round(totalTime / totalAttempts) : 0;
        
        questionAnalysis.push({
          questionIndex,
          correctRate,
          totalAttempts,
          averageTime
        });
      });
    }
    
    const analyticsData = {
      averageScore,
      completionRate,
      demographics,
      questionAnalysis
    };
    
    console.log('Returning analytics data:', analyticsData);
    res.status(200).json(analyticsData);
  } catch (error) {
    console.error('Error fetching quiz analytics:', error);
    next(error);
  }
};
