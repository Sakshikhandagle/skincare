// frontend/assets/js/risk.js

document.addEventListener("DOMContentLoaded", () => {
  const riskDiv = document.getElementById("riskResult");
  const backBtn = document.getElementById("backBtn");

  try {
    // Fetch prediction from localStorage
    const predictionData = JSON.parse(localStorage.getItem("PREDICTION"));

    if (!predictionData) {
      riskDiv.innerHTML = `<p style="color:red;">Prediction data उपलब्ध नाही ⚠️ कृपया पुन्हा image upload करा.</p>`;
      return;
    }

    // Extract values
    const { disease, confidence, risk_level, risky } = predictionData;

    // Display prediction summary
    riskDiv.innerHTML = `
      <h2>Prediction Summary</h2>
      <p><strong>Disease:</strong> ${disease}</p>
      <p><strong>Confidence:</strong> ${(confidence * 100).toFixed(2)}%</p>
      <p><strong>Risk Level:</strong> ${risk_level}</p>
      <p><strong>High Risk:</strong> ${risky ? "Yes ⚠️" : "No ✅"}</p>
    `;
  } catch (err) {
    console.error("Error loading prediction:", err);
    riskDiv.innerHTML = `<p style="color:red;">डेटा लोड करण्यात त्रुटी ❌</p>`;
  }

  // Back button event
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      window.location.href = "upload.html";
    });
  }
});
