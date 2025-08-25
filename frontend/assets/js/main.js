// frontend/assets/js/main.js
// common small helpers used by pages

function showMessage(msg, type="info") {
  const el = document.getElementById("message");
  if (!el) return;
  el.textContent = msg;
  el.className = "message " + type;
  setTimeout(()=>{ el.textContent=""; el.className="message"; }, 5000);
}

document.addEventListener("DOMContentLoaded", () => {
  // default hide chips on risk page
  const chipRisky = document.getElementById("chipRisky");
  const chipSafe = document.getElementById("chipSafe");
  if (chipRisky) chipRisky.style.display = "none";
  if (chipSafe) chipSafe.style.display = "none";
});

// ✅ Backend API URL fixed (5000 instead of 5500)
const API_PREDICT = "http://127.0.0.1:5000/api/predict"; 

document.addEventListener("DOMContentLoaded", () => {
  const fileInput = document.getElementById("imageUpload");
  const predictBtn = document.getElementById("predictBtn");
  const resultDiv = document.getElementById("result");
  const loader = document.getElementById("loader");

  if (predictBtn) {
    predictBtn.addEventListener("click", async () => {
      const file = fileInput.files[0];
      if (!file) {
        alert("कृपया एक image निवडा!");
        return;
      }

      loader.style.display = "block";
      resultDiv.innerHTML = "";

      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch(API_PREDICT, {
          method: "POST",
          body: formData,
          mode: "cors" // ✅ CORS explicitly enable
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          // Store prediction for risk page
          localStorage.setItem("PREDICTION", JSON.stringify({
            disease: data.disease,
            confidence: data.confidence,
            risk_level: data.risk_level,
            risky: data.risk_level && data.risk_level.toLowerCase() !== "low"
          }));

          resultDiv.innerHTML = `
            <h3>Prediction Result:</h3>
            <p><strong>Disease:</strong> ${data.disease}</p>
            <p><strong>Confidence:</strong> ${(data.confidence * 100).toFixed(2)}%</p>
            <p><strong>Risk Level:</strong> ${data.risk_level}</p>
          `;

          // Redirect to risk page after 2 sec
          setTimeout(() => {
            window.location.href = "risk.html";
          }, 2000);
        } else {
          resultDiv.innerHTML = `<p style="color:red;">Prediction failed: ${data.error || "Unknown error"}</p>`;
        }
      } catch (error) {
        console.error("Error:", error);
        resultDiv.innerHTML = `<p style="color:red;">Serverशी कनेक्ट करण्यात त्रुटी: ${error.message}</p>`;
      } finally {
        loader.style.display = "none";
      }
    });
  }
});
