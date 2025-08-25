const express = require("express");
const router = express.Router();  // ✅ हे महत्वाचे आहे
const { predictImage } = require("../controllers/predictController");
const multer = require("multer");

const upload = multer({ dest: "uploads/" });

// POST route for prediction
router.post("/", upload.single("file"), predictImage);

module.exports = router;
