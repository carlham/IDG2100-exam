//bundling up all endpoints into one apiQuizRouter
//importing the necessary routers
//taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham with modifications
import express from "express";
import sessionRouter from "./sessionRouter.js";
import questionRouter from "./questionRouter.js";
import stimuliRouter from "./stimuliRouter.js";
import quizRouter from "./quizRouter.js";
import authRouter from "./authRouter.js";
import userRouter from "./userRouter.js";

const apiQuizRouter = express.Router();

apiQuizRouter.use("/auth", authRouter);

apiQuizRouter.use("/sessions", sessionRouter);

apiQuizRouter.use("/questions", questionRouter);

apiQuizRouter.use("/stimuli", stimuliRouter);

apiQuizRouter.use("/quizzes", quizRouter);

apiQuizRouter.use("/users", userRouter);

export default apiQuizRouter;