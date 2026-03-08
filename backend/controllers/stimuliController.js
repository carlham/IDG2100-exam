//refactored a bit, taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham, made by Carl

import * as stimuliService from "../services/stimuliService.js";
import upload from "../configs/multerConfig.js";

//GET all stimuli
export const getAllStimuli = async (req, res, next) => {
  try {
    const stimuli = await stimuliService.getAllStimuli();
    res.status(200).json(stimuli);
  } catch (error) {
    console.error("Error getting stimuli:", error);
    next(error);
  }
};

//taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham, made by Carl with modifications
//POST a stimulus
export async function createStimulus(req, res, next) {
  console.log('Received file upload request');
  
  //multer to handle file upload
  upload.single("file")(req, res, async function (err) {
    //exit early if error with multer
    if (err) {
      console.error('Multer error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ 
          error: 'File too large',
          message: `File size exceeds limit of 15MB` 
        });
      }
      return res.status(400).json({ error: err.message });
    }
    
    console.log('File received:', req.file ? req.file.originalname : 'No file');

    try {
      //check if it's a text stimulus (no file uploaded)
      if (!req.file && req.body.type === "text") {
        const stimulus = await stimuliService.createTextStimulus(req.body);
        return res.status(201).json({
          id: stimulus._id,
          message: "Text stimulus created",
        });
      }

      //handle file stimulus
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      //validating type
      if (
        !req.body.type ||
        !["image", "audio", "video"].includes(req.body.type)
      ) {
        return res.status(400).json({
          errors: [
            {
              type: "field",
              msg: "Type must be one of: text, image, audio, video",
              path: "type",
              location: "body",
            },
          ],
        });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const stimulus = await stimuliService.createFileStimulus(
        req.body,
        req.file
      );
      res.status(201).json({
        id: stimulus._id,
        message: "Stimulus created",
      });
    } catch (error) {
      console.error('Error in createStimulus:', error);
      next(error);
    }
  });
}

//GET a stimulus by ID
export const getStimulusById = async (req, res, next) => {
  try {
    const stimulusId = req.params.id;
    const stimulus = await stimuliService.getStimulusById(stimulusId);
    res.status(200).json(stimulus);
  } catch (error) {
    console.error("Error getting stimulus by ID:", error);
    next(error);
  }
};

//PUT a stimulus
export const updateStimulus = async (req, res, next) => {
  const stimulusId = req.params.id;
  const stimulusData = req.body;

  try {
    const updatedStimulus = await stimuliService.updateStimulus(
      stimulusId,
      stimulusData
    );
    res.status(200).json(updatedStimulus);
  } catch (error) {
    console.error("Error updating stimulus:", error);
    next(error);
  }
}

//PUT a stimulus file
export default async function updateStimulusFile(req, res, next) {
  console.log('Received file upload request for update');
  
  //multer to handle file upload
  upload.single("file")(req, res, async function (err) {
    //exit early if error with multer
    if (err) {
      console.error('Multer error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ 
          error: 'File too large',
          message: `File size exceeds limit of 15MB` 
        });
      }
      return res.status(400).json({ error: err.message });
    }
    
    console.log('File received:', req.file ? req.file.originalname : 'No file');

    try {
      const stimulusId = req.params.id;
      const stimulusData = req.body;

      const updatedStimulus = await stimuliService.updateStimulusFile(
        stimulusId,
        stimulusData,
        req.file
      );
      res.status(200).json(updatedStimulus);
    } catch (error) {
      console.error('Error in updateStimulusFile:', error);
      next(error);
    }
  });
}


//DELETE a stimulus
export const deleteStimulus = async (req, res, next) => {
  const stimulusId = req.params.id;

  try {
    await stimuliService.deleteStimulus(stimulusId);
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting stimulus:", error);
    next(error);
  }
};

//taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham, made by Carl
//GET stimuli file
//only used to serve files in upload/stimuli directory
export async function getStimuliFile(req, res, next) {
  try {
    const result = await stimuliService.getStimulusFilePath(req.params.id);

    if (result.isText) {
      res.set("Content-Type", result.contentType);
      return res.send(result.content);
    }

    res.set("Content-Type", result.contentType);
    // Use absolute path and add error handling to avoid sending non-existent files
    console.log(`Sending file: ${result.filePath}`);
    res.sendFile(result.filePath, (err) => {
      if (err) {
        console.error("Error sending file:", err);
        return res.status(404).json({ message: "Error serving file" });
      }
    });
  } catch (error) {
    console.error("Error in getStimuliFile:", error.message);
    next(error);
  }
};
