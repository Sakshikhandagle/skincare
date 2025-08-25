const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

// REGISTER PATIENT
exports.registerPatient = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingPatient = await Patient.findOne({ email });
    if (existingPatient) return res.status(400).json({ message: "Patient already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const patient = new Patient({ name, email, password: hashedPassword });
    await patient.save();

    res.status(201).json({ success: true, patient: { id: patient._id, name: patient.name, email: patient.email } });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN PATIENT
exports.loginPatient = async (req, res) => {
  try {
    const { email, password } = req.body;
    const patient = await Patient.findOne({ email });
    if (!patient) return res.status(400).json({ message: "Patient not found" });

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: patient._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.status(200).json({ success: true, token, patient: { id: patient._id, name: patient.name, email: patient.email } });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// REGISTER DOCTOR
exports.registerDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization } = req.body;
    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) return res.status(400).json({ message: "Doctor already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const doctor = new Doctor({ name, email, password: hashedPassword, specialization });
    await doctor.save();

    res.status(201).json({ success: true, doctor: { id: doctor._id, name: doctor.name, email: doctor.email } });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN DOCTOR
exports.loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await Doctor.findOne({ email });
    if (!doctor) return res.status(400).json({ message: "Doctor not found" });

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.status(200).json({ success: true, token, doctor: { id: doctor._id, name: doctor.name, email: doctor.email } });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
