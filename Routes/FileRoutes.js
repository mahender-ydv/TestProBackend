const express = require("express");
const router = express.Router();
const { fileuploader } = require("../Controllers/FileUploader");



const multer =require("multer");
const path = require("path")

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    console.log("requefile  is : ",file);
    cb(null, file.originalname + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post("/fileUpload",upload.single('file'),fileuploader);

module.exports = router;