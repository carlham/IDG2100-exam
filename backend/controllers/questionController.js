//refactored a bit, taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham, made by Carl


import * as questionService from "../services/questionService.js";

//business logic sits in services, this is for error handling and validation
//same goes for all controllers

//GET a question by ID in a quiz
export const getQuestionByIdInQuiz = async (req, res, next) => {
  try {
    const quizId = req.params.quizid;
    const questionId = req.params.questionid;
    const question = await questionService.getQuestionByIdInQuiz(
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

//POST a question to a quiz
export const addQuestionToQuiz = async (req, res, next) => {

  try {
    const quizId = req.params.quizid;
    const questionData = req.body;
    const newQuestion = await questionService.addQuestionToQuiz(
      quizId,
      questionData
    );
    res.status(201).json(newQuestion);
  } catch (error) {
    console.error("Error adding question to quiz:", error);
    next(error);
  }
};

//PATCH a question in a quiz
export const updateQuestionInQuiz = async (req, res, next) => {

  try {
    const quizId = req.params.quizid;
    const questionId = req.params.questionid;
    const questionData = req.body;
    const updatedQuestion = await questionService.updateQuestionInQuiz(
      quizId,
      questionId,
      questionData
    );
    if (!updatedQuestion) {
      return res.status(404).json({ error: "Question not found" });
    }
    res.status(200).json(updatedQuestion);
  } catch (error) {
    console.error("Error updating question in quiz:", error);
    next(error);
  }
};

//DELETE a question in a quiz
export const deleteQuestionInQuiz = async (req, res, next) => {
  try {
    const quizId = req.params.quizid;
    const questionId = req.params.questionid;
    const deletedQuestion = await questionService.deleteQuestionInQuiz(
      quizId,
      questionId
    );
    if (!deletedQuestion) {
      return res.status(404).json({ error: "Question not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting question in quiz:", error);
    next(error);
  }
};
