const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  predictions: [
    {
      imageUrl: String,
      disease: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  lastLogin: { type: Date }, // ✅ patient role login timestamp
});

module.exports = mongoose.model("Patient", patientSchema);
