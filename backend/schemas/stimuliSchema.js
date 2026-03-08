//https://github.com/idg2100-2025/idg2100-2025-o2-carlham Carl with modifications

import { Schema, model } from "mongoose";

//filePath refers to locally stored image, sound or video file
//content refers to text content stored in db under 'content'
//stores both references to locally stored files and text content so they need to be flexible
const StimuliSchema = new Schema({
    type: { type: String, required: true, enum: ["image", "audio", "video", "text"] }, //image, audio, video or text
    filePath: { type: String, required: function() { return this.type !== "text" } }, //required if not text
    content: { type: String, required: function() { return this.type === "text" } }, //required if text
    contentType: { type: String, required: true }, //text, image, audio, video etc
    isAiGenerated: { type: Boolean, required: true }, //true/false 
    name: { type: String, default: "Stimuli" }, //name of stimuli with default option
    description: { type: String, default: "This is a stimuli" }, //descriotion of stimuli with default option
}, {
        collection: "stimulus" //specified collection name
});

export default model("Stimuli", StimuliSchema);


