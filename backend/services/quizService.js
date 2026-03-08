//everything from https://github.com/idg2100-2025/oblig3-carlham by Carl, with some changes

import Quiz from '../schemas/quizSchema.js';

//get all quizzes
export async function getAllQuizzes(filter = {}) {
    const quizzes = await Quiz.find(filter).populate('coverImage').populate('author', 'name email');
    return quizzes;
};

//get quiz by id
export async function getQuizById(quizId) {
        //check if quizId is a valid ObjectId
        if (!quizId || quizId.length !== 24) {
            console.log(`Invalid quiz ID format: ${quizId}`);
            throw new Error('Invalid quiz ID format');
        }

        const quiz = await Quiz.findById(quizId).populate('coverImage').populate('author', 'name email');

        if (!quiz) {
            throw new Error('Quiz not found');
        }
        
        return quiz;
};

//get all questions for a quiz
export async function getQuestionsForQuiz(quizId) {
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
        throw new Error('Quiz not found');
    }

    return quiz.questions;
};

//get question by id in quiz
export async function getQuestionByIdInQuiz(quizId, questionId) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }
    
    //MongoDB's _id for lookup
    const question = quiz.questions.find(question => question._id.toString() === questionId);

    if (!question) {
        throw new Error('Question not found');
    }
    return question;
};

//create quiz
export async function createQuiz(quizData) {
    const quiz = new Quiz({
        title: quizData.title,
        description: quizData.description,
        coverImage: quizData.coverImage,
        published: quizData.published,
        author: quizData.author,
        questions: quizData.questions,
        feedbackType: quizData.feedbackType || "immediate",
        questions: quizData.questions || []
    });

    await quiz.save();

    return quiz;
};

//update quiz
export async function updateQuiz(quizId, quizData) {
    const quiz = await Quiz.findByIdAndUpdate(quizId);

    if (!quiz) {
        throw new Error('Quiz not found');
    };

    if (quizData.title) quiz.title = quizData.title;
    if (quizData.description) quiz.description = quizData.description;
    if (quizData.coverImage) quiz.coverImage = quizData.coverImage;
    if (quizData.published !== undefined) quiz.published = quizData.published;
    if (quizData.feedbackType) quiz.feedbackType = quizData.feedbackType;

    await quiz.save();
    return quiz;
};

//delete quiz
export async function deleteQuiz(quizId) {
    const quiz = await Quiz.findByIdAndDelete(quizId);

    if (!quiz) {
        throw new Error('Quiz not found');
    }

    return { message: 'Quiz deleted' };
};