//everything from https://github.com/idg2100-2025/oblig3-carlham by Carl, with some changes

import Session from '../schemas/sessionSchema.js';
import Quiz from '../schemas/quizSchema.js';
import * as emailService from './emailService.js';

//get all sessions
export async function getAllSessions() {
    return await Session.find();
};

//create session
export async function createSession(quizId, sessionData) {
    
    //check if quizid is valid
    if (!quizId) {
      throw new Error("Quiz ID is required");
    }

    const session = new Session({
        quizId: quizId,
        demographic: sessionData.demographic || {},
        deviceType: sessionData.deviceType || "unknown",
        status: "incomplete",
        answers: [],
    });  

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    };

    await session.save();
    
    //populate the quizId field to get access to questions
    const populatedSession = await Session.findById(session._id).populate("quizId");
    return populatedSession;
    
};

//get session by id
export async function getSessionById(sessionId) {
    const session = await Session.findById(sessionId).populate("quizId");
    
    if (!session) {
        throw new Error('Session not found');
    }

    return session;
};

//get all sessions for a quiz
export async function getSessionsForQuiz(quizId) {
    const sessions = await Session.find({ quizId: quizId });

    if (!sessions) {
        throw new Error('Sessions not found');
    }

    return sessions;
};

//get question for a session
export async function getSessionQuestion(sessionId, questionId) {
    //get the session to find the associated quiz
    const session = await Session.findById(sessionId);
    if (!session) {
        throw new Error('Session not found');
    }
    
    //get the quiz and find the specific question
    const quiz = await Quiz.findById(session.quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }
    
    //find the question in the quiz
    const questionIndex = quiz.questions.findIndex(q => q._id.toString() === questionId);
    if (questionIndex === -1) {
        throw new Error('Question not found');
    }
    
    const question = quiz.questions[questionIndex];
    
    return {
        question,
        questionIndex,
        totalQuestions: quiz.questions.length,
        quiz
    };
};

//submit answer to a question in a session
export async function submitQuestionAnswer(sessionId, questionId, answerData) {
    const session = await Session.findById(sessionId);
    if (!session) {
        throw new Error('Session not found');
    }
    
    const quiz = await Quiz.findById(session.quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }
    
    //find the specific question in the quiz
    const question = quiz.questions.find(q => q._id.toString() === questionId);
    if (!question) {
        throw new Error('Question not found');
    }
    
    //check if the answer is correct
    const answerIndex = parseInt(answerData.selectedAnswer, 10);
    const correctAnswer = question.options.findIndex(opt => opt.isCorrect === true);
    const isCorrect = answerIndex === correctAnswer;
    
    //add the answer to the session
    if (!session.answers) {
        session.answers = [];
    }
    
    session.answers.push({
        questionId,
        choice: answerData.selectedOptionText,
        timeTaken: answerData.timeTaken || 0,
        correct: isCorrect
    });
    
    await session.save();
    
    return {
        correct: isCorrect,
        correctOptionIndex: correctAnswer,
        feedback: question.explanation?.text || "No explanation provided",
        technicalExplanation: question.explanation?.additional || "",
        isLastQuestion: quiz.questions.indexOf(question) === quiz.questions.length - 1
    };
};

//submit demographics for a session
export async function submitDemographics(sessionId, demographicData) {
    //find the session
    const session = await Session.findById(sessionId);
    if (!session) {
        throw new Error('Session not found');
    }
    
    //update demographic data
    session.demographic = {
        ageGroup: demographicData.ageGroup,
        gender: demographicData.gender, 
        aiFamiliarity: demographicData.aiFamiliarity
    };
    
    //update session status
    session.status = "completed";
    
    //calculate score before completing the session
    if (session.answers && session.answers.length > 0) {
        const correctAnswers = session.answers.filter(answer => answer.correct === true).length;
        const totalQuestions = session.answers.length;
        session.score = correctAnswers;
        session.percentile = Math.round((correctAnswers / totalQuestions) * 100);
    }
    
    //save the updated session
    await session.save();
    
    return session;
};

//get results for a session
export async function getSessionResults(sessionId) {
    //find the session
    const session = await Session.findById(sessionId);
    if (!session) {
        throw new Error('Session not found');
    }
    
    //get the associated quiz
    const quiz = await Quiz.findById(session.quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }
    
    //calculate results for this session
    const totalQuestions = quiz.questions.length;
    const correctAnswers = session.answers.filter(answer => answer.correct).length;
    const percentageScore = totalQuestions > 0 
        ? Math.round((correctAnswers / totalQuestions) * 100) 
        : 0;
    
    //get all completed sessions for this quiz
    const allSessions = await Session.find({ 
        quizId: quiz._id, 
        status: "completed",
        _id: { $ne: sessionId } // Exclude current session
    });
    
    //calculate relative performance against all users
    const allScores = allSessions.map(s => {
        const correct = s.answers.filter(a => a.correct).length;
        const total = quiz.questions.length;
        return total > 0 ? Math.round((correct / total) * 100) : 0;
    });
    
    //add current user's score to calculate percentile
    const currentSessionRank = calculatePercentileRank(percentageScore, allScores);
    
    //filter sessions by demographic category (age group + gender)
    const categorySessions = allSessions.filter(s => 
        s.demographic && 
        s.demographic.ageGroup === session.demographic.ageGroup && 
        s.demographic.gender === session.demographic.gender
    );
    
    //calculate category scores
    const categoryScores = categorySessions.map(s => {
        const correct = s.answers.filter(a => a.correct).length;
        const total = quiz.questions.length;
        return total > 0 ? Math.round((correct / total) * 100) : 0;
    });
    
    //calculate category percentile
    const categoryRank = calculatePercentileRank(percentageScore, categoryScores);
    
    return {
        totalQuestions,
        correctAnswers,
        percentageScore,
        overallPercentile: currentSessionRank,
        categoryPercentile: categoryRank,
        totalParticipants: allScores.length + 1, //+1 for current user
        categoryParticipants: categoryScores.length + 1,
        demographic: session.demographic
    };
};

//get session details
export async function getSessionDetails(sessionId) {
    const session = await Session.findById(sessionId).lean();
    if (!session) {
        throw new Error('Session not found');
    }
    return session;
};

//send session results via email
export async function sendSessionResultsEmail(sessionId, email) {
    //find the session
    const session = await Session.findById(sessionId);
    if (!session) {
        throw new Error('Session not found');
    }
    
    //get the associated quiz
    const quiz = await Quiz.findById(session.quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }
    
    //get complete results data
    const resultsData = await getSessionResults(sessionId);
    
    //generate performance messages
    const performanceRelativeAll = generatePerformanceMessage(
        resultsData.overallPercentile, 
        resultsData.totalParticipants
    );
    
    const performanceRelativeCategory = generateCategoryPerformanceMessage(
        resultsData.categoryPercentile,
        resultsData.categoryParticipants,
        resultsData.demographic
    );
      //add messages to results
    const completeResults = {
        ...resultsData,
        performanceRelativeAll,
        performanceRelativeCategory,
        quizTitle: quiz.title
    };
    
    //send the email using the imported emailService
    await emailService.sendQuizResultsEmail(email, completeResults);
    
    return { success: true, message: "Results sent to your email successfully." };
}

//helper function to generate performance message (copied from sessionController)
function generatePerformanceMessage(percentile, totalCount) {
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

//helper function to generate category performance message (copied from sessionController)
function generateCategoryPerformanceMessage(percentile, totalCount, demographic) {
    if (percentile === null || totalCount === 0) {
        return `There is not enough data in your demographics group (${demographic.ageGroup}, ${demographic.gender}) to compare performance.`;
    }
    
    return `Among people in your age group (${demographic.ageGroup}) and gender (${demographic.gender}), you performed better than ${percentile}% of participants.`;
}

// helper function to calculate percentile rank
function calculatePercentileRank(score, scoresList) {
    if (!scoresList || scoresList.length === 0) return null;
    
    // Count scores below current score
    const below = scoresList.filter(s => s < score).length;
    // Count scores equal to current score
    const equal = scoresList.filter(s => s === score).length;
    
    // Calculate percentile: (Below + 0.5 * Equal) / Total * 100
    return Math.round((below + 0.5 * equal) / scoresList.length * 100);
}