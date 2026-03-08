//https://github.com/idg2100-2025/idg2100-2025-o2-carlham Carl with modifications

import { Schema, model } from "mongoose";


const QuestionSchema = new Schema({
    text: { type: String, required: true },
    type: { type: String, required: true, enum: ["identification", "comparison"]},
    
    stimuli: [{
        //reference to original stimulus
        originalId: { type: Schema.Types.ObjectId, ref: "Stimuli" },
        
        //embedded data for quick access
        type: { type: String, required: true },
        content: { type: String },
        filePath: { type: String },
        contentType: { type: String },
        isAiGenerated: { type: Boolean },
        name: { type: String },
        description: { type: String },
        
        //label for comparison questions (A, B, etc.)
        label: { type: String },
    }],
    
    //options that apply to the whole question
    options: [{
        text: { type: String, required: true }, // "Yes", "No", "A", "B", etc.
        isCorrect: { type: Boolean, default: false }
    }],
    //for questions that might have a single correct answer string
    correctAnswer: { type: String }, //true or false
    
    //explanation structure
    explanation: { 
        text: { type: String }, 
        additional: { type: String } 
    }
});

const QuizSchema = new Schema({
    title: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: "User" }, //author of the quiz
    description: { type: String },
    coverImage: { type: Schema.Types.ObjectId, ref: "Stimuli" }, //cover stimulus
    published: { type: Boolean, default: false }, //published or not
    questions: [QuestionSchema], //questions in the quiz
    feedbackType: { type: String, enum: ["immediate", "end-of-quiz"], default: "immediate" }, //feedback type, two types: immediate and end-of-quiz users can pick from 
}, { timestamps: true }); // Add this timestamps option

export default model("Quiz", QuizSchema);