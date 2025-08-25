const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  lastLogin: { type: Date }, // ✅ doctor role login timestamp
});

module.exports = mongoose.model("Doctor", doctorSchema);
