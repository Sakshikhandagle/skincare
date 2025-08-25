const Consultation = require("../models/Consultation");

// 🟢 Patient → Doctor message पाठवतो
exports.sendMessage = async (req, res) => {
  try {
    const { patientId, doctorId, message } = req.body;

    const consultation = new Consultation({
      patient: patientId,
      doctor: doctorId,
      message,
    });

    await consultation.save();

    res.status(201).json({ message: "Message sent successfully!", consultation });
  } catch (err) {
    res.status(500).json({ message: "Error sending message", error: err.message });
  }
};

// 🟢 Doctor → Reply देतो
exports.replyMessage = async (req, res) => {
  try {
    const { consultationId, reply } = req.body;

    const consultation = await Consultation.findById(consultationId);
    if (!consultation) {
      return res.status(404).json({ message: "Consultation not found" });
    }

    consultation.reply = reply;
    await consultation.save();

    res.json({ message: "Reply sent successfully!", consultation });
  } catch (err) {
    res.status(500).json({ message: "Error replying", error: err.message });
  }
};

// 🟢 Particular Patient → आपले Messages बघतो
exports.getPatientMessages = async (req, res) => {
  try {
    const { patientId } = req.params;

    const consultations = await Consultation.find({ patient: patientId }).populate("doctor", "name specialization");

    res.json(consultations);
  } catch (err) {
    res.status(500).json({ message: "Error fetching patient messages", error: err.message });
  }
};

// 🟢 Particular Doctor → Patients कडून आलेले Messages बघतो
exports.getDoctorMessages = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const consultations = await Consultation.find({ doctor: doctorId }).populate("patient", "name email");

    res.json(consultations);
  } catch (err) {
    res.status(500).json({ message: "Error fetching doctor messages", error: err.message });
  }
};
