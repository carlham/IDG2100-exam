//everything from https://github.com/idg2100-2025/oblig3-carlham by Carl, with some changes

import Quiz from '../schemas/quizSchema.js';
import Stimuli from '../schemas/stimuliSchema.js';

//add question to quiz with quizid
export async function addQuestionToQuiz(quizId, questionData) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }

    //extract stimuli information from the request
    const stimuliInfo = questionData.stimuli || [];
    let processedStimuli = [];

    //process each stimulus
    if (stimuliInfo.length > 0) {
        //get IDs to fetch from database
        const stimuliIds = stimuliInfo.map(s => s.id || s.originalId);
        
        //fetch all stimuli at once
        const stimuli = await Stimuli.find({
            _id: { $in: stimuliIds }
        });

        if (stimuli.length !== stimuliIds.length) {
            throw new Error('Some stimuli not found');
        }

        //create processed stimuli array with required fields
        processedStimuli = stimuliInfo.map((stimInfo) => {
            //find corresponding stimulus from database
            const stimulus = stimuli.find(s => 
                s._id.toString() === (stimInfo.id || stimInfo.originalId).toString()
            );
            
            if (!stimulus) {
                throw new Error(`Stimulus with ID ${stimInfo.id || stimInfo.originalId} not found`);
            }
            
            return {
                originalId: stimulus._id,
                type: stimulus.type,
                content: stimulus.content,
                filePath: stimulus.filePath,
                contentType: stimulus.contentType,
                isAiGenerated: stimulus.isAiGenerated,
                name: stimulus.name,
                description: stimulus.description,
                //add label if provided (mainly for comparison questions)
                label: stimInfo.label || stimInfo.option?.answer || null
            };
        });
        
        //for comparison questions, validate labels on each stimulus
        if (questionData.type === 'comparison') {
            //check if all stimuli have labels
            const missingLabels = processedStimuli.some(s => !s.label);
            if (missingLabels) {
                throw new Error('All stimuli for comparison questions must have a label (e.g., "A" or "B")');
            }
            
            //ensure we have unique labels (A, B, etc.)
            const labelTexts = new Set(processedStimuli.map(s => s.label));
            if (labelTexts.size < processedStimuli.length) {
                throw new Error('Each stimulus must have a unique label (A, B, etc.)');
            }
        }
    }

    //process options array and ensure correct answer is properly set
    let options = questionData.options || [];
    
    //if options array is not provided but a correctAnswer is, create the options
    if ((!options || options.length === 0) && questionData.correctAnswer) {
        if (questionData.type === 'identification') {
            //for identification questions, create Yes/No options
            options = [
                { text: 'Yes', isCorrect: questionData.correctAnswer === 'Yes' },
                { text: 'No', isCorrect: questionData.correctAnswer === 'No' }
            ];
        } else if (questionData.type === 'comparison') {
            //for comparison questions, create options from stimulus labels
            options = processedStimuli.map(stimulus => ({
                text: stimulus.label,
                isCorrect: stimulus.label === questionData.correctAnswer
            }));
        }
    }
    
    //ensure exactly one option is marked as correct
    const correctOptionsCount = options.filter(opt => opt.isCorrect).length;
    if (options.length > 0 && correctOptionsCount !== 1) {
        //if correctAnswer is specified but no option is marked as correct, mark the matching option
        if (correctOptionsCount === 0 && questionData.correctAnswer) {
            const optionToMark = options.find(opt => opt.text === questionData.correctAnswer);
            if (optionToMark) {
                optionToMark.isCorrect = true;
            } else {
                throw new Error('The correctAnswer does not match any option text');
            }
        } else if (correctOptionsCount > 1) {
            throw new Error('Only one option can be marked as correct');
        }
    }

    const question = {
        text: questionData.questionText || questionData.text,
        type: questionData.questionType || questionData.type,
        stimuli: processedStimuli,
        options: options,
        correctAnswer: questionData.correctAnswer,
        explanation: questionData.explanation || {},
        difficulty: questionData.difficulty || 'medium',
        isAiGenerated: questionData.isAiGenerated || false
    };

    //add the question to the quiz
    quiz.questions.push(question);
    await quiz.save();
    
    //get the newly added question with its MongoDB _id
    const newQuestion = quiz.questions[quiz.questions.length - 1];
    
    return {
        question: newQuestion,
        questionId: newQuestion._id
    };
}

//update question in quiz with quizid
export async function updateQuestionInQuiz(quizId, questionId, questionData) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }

    //find the question to update
    const questionIndex = quiz.questions.findIndex(q => q._id.toString() === questionId);
    if (questionIndex === -1) {
        throw new Error('Question not found');
    }

    //extract existing question
    const existingQuestion = quiz.questions[questionIndex];
    
    //process stimuli if provided
    let processedStimuli = existingQuestion.stimuli;
    if (questionData.stimuli && questionData.stimuli.length > 0) {
        const stimuliInfo = questionData.stimuli;
        
        //get IDs to fetch from database
        const stimuliIds = stimuliInfo.map(s => s.id || s.originalId);
        
        //fetch all stimuli at once
        const stimuli = await Stimuli.find({
            _id: { $in: stimuliIds }
        });

        if (stimuli.length !== stimuliIds.length) {
            throw new Error('Some stimuli not found');
        }

        //create processed stimuli array with required fields
        processedStimuli = stimuliInfo.map((stimInfo) => {
            //find corresponding stimulus from database
            const stimulus = stimuli.find(s => 
                s._id.toString() === (stimInfo.id || stimInfo.originalId).toString()
            );
            
            if (!stimulus) {
                throw new Error(`Stimulus with ID ${stimInfo.id || stimInfo.originalId} not found`);
            }
            
            return {
                originalId: stimulus._id,
                type: stimulus.type,
                content: stimulus.content,
                filePath: stimulus.filePath,
                contentType: stimulus.contentType,
                isAiGenerated: stimulus.isAiGenerated,
                name: stimulus.name,
                description: stimulus.description,
                //add label if provided (mainly for comparison questions)
                label: stimInfo.label || stimInfo.option?.answer || null
            };
        });
        
        //for comparison questions, validate labels on each stimulus
        if ((questionData.type || existingQuestion.type) === 'comparison') {
            //check if all stimuli have labels
            const missingLabels = processedStimuli.some(s => !s.label);
            if (missingLabels) {
                throw new Error('All stimuli for comparison questions must have a label (e.g., "A" or "B")');
            }
            
            //ensure we have unique labels (A, B, etc.)
            const labelTexts = new Set(processedStimuli.map(s => s.label));
            if (labelTexts.size < processedStimuli.length) {
                throw new Error('Each stimulus must have a unique label (A, B, etc.)');
            }
        }
    }

    //process options array
    let options = questionData.options || existingQuestion.options || [];
    const correctAnswer = questionData.correctAnswer || existingQuestion.correctAnswer;
    const questionType = questionData.type || existingQuestion.type;
    
    //if options array is not provided but a correctAnswer is changing, update the options
    if (questionData.correctAnswer && (!questionData.options || questionData.options.length === 0)) {
        if (questionType === 'identification') {
            //for identification questions, ensure Yes/No options with correct answer
            options = [
                { text: 'Yes', isCorrect: correctAnswer === 'Yes' },
                { text: 'No', isCorrect: correctAnswer === 'No' }
            ];
        } else if (questionType === 'comparison') {
            //for comparison questions, create options from stimulus labels
            options = processedStimuli.map(stimulus => ({
                text: stimulus.label,
                isCorrect: stimulus.label === correctAnswer
            }));
        }
    }
    
    //if options are provided, ensure exactly one is marked as correct
    if (questionData.options && questionData.options.length > 0) {
        const correctOptionsCount = questionData.options.filter(opt => opt.isCorrect).length;
        if (correctOptionsCount !== 1) {
            //if correctAnswer is specified but no option is marked as correct, mark the matching option
            if (correctOptionsCount === 0 && correctAnswer) {
                const optionToMark = questionData.options.find(opt => opt.text === correctAnswer);
                if (optionToMark) {
                    optionToMark.isCorrect = true;
                } else {
                    throw new Error('The correctAnswer does not match any option text');
                }
            } else if (correctOptionsCount > 1) {
                throw new Error('Only one option can be marked as correct');
            }
        }
        options = questionData.options;
    }

    //update the question
    const updatedQuestion = {
        ...existingQuestion.toObject(),
        text: questionData.questionText || questionData.text || existingQuestion.text,
        type: questionType,
        stimuli: processedStimuli,
        options: options,
        correctAnswer: correctAnswer,
        explanation: questionData.explanation || existingQuestion.explanation || {},
        difficulty: questionData.difficulty || existingQuestion.difficulty || 'medium',
        isAiGenerated: questionData.isAiGenerated !== undefined ? questionData.isAiGenerated : existingQuestion.isAiGenerated
    };

    //replace the question in the quiz
    quiz.questions[questionIndex] = updatedQuestion;
    await quiz.save();
    
    return quiz.questions[questionIndex];
};

//delete question in quiz with quizid
export async function deleteQuestionInQuiz(quizId, questionId) {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
        throw new Error('Quiz not found');
    }

    //find the question to delete
    const questionIndex = quiz.questions.findIndex(q => q._id.toString() === questionId);
    if (questionIndex === -1) {
        throw new Error('Question not found');
    }

    //get a copy of the question being deleted
    const deletedQuestion = quiz.questions[questionIndex];
    
    //remove the question
    quiz.questions.splice(questionIndex, 1);
    await quiz.save();
    
    return deletedQuestion;
};