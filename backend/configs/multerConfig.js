//https://github.com/idg2100-2025/idg2100-2025-o2-carlham from Carl with some modifications
import multer from "multer";
import path from "path";
import fs from "fs";

//upload directory
const uploadDir = path.join(process.cwd(), "uploads", "stimuli");

//ensure directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

//configure multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); //set destination
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9); //to avoid overwriting files with same name
    const ext = path.extname(file.originalname); //get file extension
    cb(null, file.fieldname + "-" + uniqueSuffix + ext); //set filename
  },
});

//add file filter to verify file types
const fileFilter = (req, file, cb) => {
  //accept images, audio, and video files
  if (file.mimetype.startsWith('image/') || 
      file.mimetype.startsWith('audio/') || 
      file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type'), false);
  }
};

//configure multer with storage, limits and file filtering
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 15 * 1024 * 1024, //increased to 15MB file size limit
  },
  fileFilter: fileFilter
});

//error handling for multer
const handleMulterUpload = (req, res, next) => {
  return upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      //multer error occurred when uploading
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          error: 'File too large',
          message: `File size exceeds limit of 15MB`
        });
      }
      return res.status(400).json({
        error: err.code,
        message: err.message
      });
    } else if (err) {
      return res.status(500).json({
        error: 'Unknown Error',
        message: err.message
      });
    }
    next();
  });
};

export { upload as default, handleMulterUpload };
