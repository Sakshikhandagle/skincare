const { exec } = require("child_process");
const path = require("path");
const diseaseInfo = require("../utils/diseaseInfo"); // ✅ Import disease details

exports.predictImage = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, error: "No file uploaded" });

    const uploadedFilePath = path.join(__dirname, "..", "uploads", req.file.filename);

    // ✅ Correct Python script path
    const scriptPath = path.join(
      "C:",
      "Users",
      "tanaj",
      "Desktop",
      "SkinDiseaseDetection",
      "backend",
      "python_scripts",
      "predict_image.py"
    );

    console.log("Running Python script:", scriptPath);
    console.log("Uploaded file path:", uploadedFilePath);

    exec(
      `python "${scriptPath}" "${uploadedFilePath}"`,
      { maxBuffer: 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          console.error("❌ Python Error:", error);
          return res.status(500).json({ success: false, error: error.message });
        }

        if (stderr) console.error("Python stderr:", stderr);

        try {
          // Split stdout by newlines and take last non-empty line (JSON)
          const lines = stdout.trim().split(/\r?\n/);
          const jsonStr = lines.reverse().find((line) => line.trim().startsWith("{"));
          if (!jsonStr) throw new Error("No JSON output from Python script");

          const data = JSON.parse(jsonStr);

          // ✅ Add extra disease info
          const extraInfo = diseaseInfo[data.disease?.toLowerCase()] || {
            risk_level: "Unknown",
            reason: "Information not available",
            symptoms: "Not specified",
            prevention: "Consult a dermatologist"
          };

          res.json({ success: true, ...data, ...extraInfo });
        } catch (parseErr) {
          console.error("❌ JSON Parse Error:", parseErr, "Raw Output:", stdout);
          res
            .status(500)
            .json({ success: false, error: "Invalid JSON from Python script" });
        }
      }
    );
  } catch (err) {
    console.error("❌ Prediction Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};
