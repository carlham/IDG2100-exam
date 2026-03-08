//everything from https://github.com/idg2100-2025/oblig3-carlham by Carl, with some changes

import Stimuli from '../schemas/stimuliSchema.js';
import fs from "fs";
import path from "path";

//get all stimuli
export async function getAllStimuli() {
    return await Stimuli.find();
};

//post file stimuli
export async function createFileStimulus(fileData, file) {
    if (!file) {
        throw new Error('File is required');
    }
    
    //verify the file exists and has valid content
    try {
        const stats = fs.statSync(file.path);
        if (stats.size <= 0) {
            throw new Error('File is empty or corrupted');
        }
        
        //additional check to ensure file is accessible
        fs.accessSync(file.path, fs.constants.R_OK);
    } catch (error) {
        console.error('File validation error:', error);
        throw new Error('File validation failed: ' + error.message);
    }

    //content of file stimulus
    const stimulus = new Stimuli({
        type: fileData.type || file.mimetype.split("/")[0],
        filePath: file.path,
        contentType: file.mimetype,
        isAiGenerated: fileData.isAiGenerated === 'true' || false,
        name: fileData.name || file.originalname,
        description: fileData.description || ""
    });

    await stimulus.save();
    return stimulus;
};

//post text stimuli
export async function createTextStimulus(textData) {
    if (!textData.content) {
        throw new Error('Content is required');
    }

    //content of text stimulus
    const stimulus = new Stimuli({
        type: "text",
        content: textData.content,
        contentType: "text/plain",
        isAiGenerated: textData.isAiGenerated || false,
        name: textData.name || "Text Stimulus",
        description: textData.description || ""
    });

    await stimulus.save();
    return stimulus;
};

//get stimuli by id
export async function getStimulusById(stimuliId) {
    const stimulus = await Stimuli.findById(stimuliId);

    if (!stimulus) {
        throw new Error('Stimulus not found');
    }

    return stimulus;
};

//delete stimuli
export async function deleteStimulus(stimuliId) {
    const stimulus = await Stimuli.findById(stimuliId);

    if (!stimulus) {
        throw new Error('Stimulus not found');
    }

    //delete stimulus file if it exists
    if (stimulus.filePath) {
        try {
            let filePath = stimulus.filePath;
            if (!path.isAbsolute(filePath)) {
                filePath = path.join(process.cwd(), filePath);
            }

            console.log("Deleting file at path:", filePath);

            //attempting to delete file if it exists
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath); //deletes file
                console.log("File deleted successfully");
            } else {
                console.log("File not found");
            }
        } catch (error) {
            console.error("Error deleting file", error);
            throw new Error('Error deleting file');
        }
    }

    await Stimuli.findByIdAndDelete(stimuliId);
    return { message: 'Stimulus deleted' };
};

//update stimulus
export async function updateStimulus(stimulusId, stimulusData) {
    const stimulus = await Stimuli.findById(stimulusId);

    if (!stimulus) {
        throw new Error('Stimulus not found');
    }

    //update only allowed fields (not the file or content)
    const allowedUpdates = {
        name: stimulusData.name,
        description: stimulusData.description,
        isAiGenerated: stimulusData.isAiGenerated
    };

    //use findByIdAndUpdate to update and return the updated document
    const updatedStimulus = await Stimuli.findByIdAndUpdate(
        stimulusId, 
        { $set: allowedUpdates }, 
        { new: true, runValidators: true }
    );

    return updatedStimulus;
};

//get stimuli file to serve file in quiz
export async function getStimulusFilePath(id) {
    const stimulus = await Stimuli.findById(id);

    if (!stimulus) {
        throw new Error("Stimulus not found");
    }

    //text
    if (stimulus.type === "text") {
        return {
            contentType: "text/plain",
            content: stimulus.content,
            isText: true
        }
    };

    //if file path is not found
    if (!stimulus.filePath) {
        throw new Error("No file associated with this stimulus")
    };

    //find absolute path
    let filePath = stimulus.filePath;
    
    //handle both absolute and relative paths
    if (!path.isAbsolute(filePath)) {
        filePath = path.resolve(process.cwd(), filePath);
    }

    console.log(`Attempting to serve file from: ${filePath}`);
    
    //more detailed error message if file doesn't exist
    if (!fs.existsSync(filePath)) {
        console.error(`File not found at path: ${filePath}`);
        console.error(`Original filePath in DB: ${stimulus.filePath}`);
        console.error(`Process current working directory: ${process.cwd()}`);
        throw new Error("File not found");
    };

    //verify file is readable
    try {
        fs.accessSync(filePath, fs.constants.R_OK);
    } catch (error) {
        console.error(`File exists but is not readable: ${filePath}`, error);
        throw new Error("File not readable");
    }

    return {
        filePath,
        contentType: stimulus.contentType,
        isText: false
    };
}