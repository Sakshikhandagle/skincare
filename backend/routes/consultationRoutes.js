const express = require("express");
const {
  sendMessage,
  replyMessage,
  getPatientMessages,
  getDoctorMessages
} = require("../controllers/consultationController");

const router = express.Router();

// Patient → Doctor ला message
router.post("/send", sendMessage);

// Doctor → reply
router.post("/reply", replyMessage);

// Patient → आपले सर्व messages
router.get("/patient/:patientId", getPatientMessages);

// Doctor → patients चे सर्व messages
router.get("/doctor/:doctorId", getDoctorMessages);

module.exports = router;
