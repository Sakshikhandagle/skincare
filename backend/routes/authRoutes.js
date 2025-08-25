const express = require("express");
const { 
  registerPatient, 
  registerDoctor, 
  loginPatient, 
  loginDoctor 
} = require("../controllers/authController");

const router = express.Router();

// Patient
router.post("/register/patient", registerPatient);
router.post("/login/patient", loginPatient);

// Doctor
router.post("/register/doctor", registerDoctor);
router.post("/login/doctor", loginDoctor);

module.exports = router;
