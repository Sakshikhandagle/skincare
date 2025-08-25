// routes/savePredictionRoutes.js
const express = require("express");
const router = express.Router();

// ✅ controller नीट import करा
const predictController = require("../controllers/predictController");

// ✅ function चा reference द्या, कॉल करू नका
router.post("/save", predictController.savePrediction);

module.exports = router;
