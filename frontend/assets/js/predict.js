const API_BASE = "http://127.0.0.1:5000";

document.addEventListener("DOMContentLoaded", () => {
  const predictForm = document.getElementById("predictForm");
  const resultBox = document.getElementById("resultBox");
  const loader = document.getElementById("loader");

  if (!predictForm) return;

  predictForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];
    if (!file) {
      alert("कृपया एक image निवडा!");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);

    loader.style.display = "block";
    resultBox.innerHTML = "";

    try {
      const res = await fetch(`${API_BASE}/api/predict`, {
        method: "POST",
        body: fd
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();

      if (data.success) {
        // Store prediction in localStorage
        localStorage.setItem("PREDICTION", JSON.stringify(data));

        resultBox.innerHTML = `
          <h3>Prediction Result</h3>
          <p><b>Disease:</b> ${data.disease}</p>
          <p><b>Confidence:</b> ${(data.confidence * 100).toFixed(2)}%</p>
        `;

      } else {
        resultBox.innerHTML = `<p style="color:red;">Prediction failed: ${data.error || "Unknown error"}</p>`;
      }

    } catch (err) {
      console.error("❌ Frontend Error:", err);
      resultBox.innerHTML = `<p style="color:red;">Serverशी कनेक्ट करण्यात त्रुटी: ${err.message}</p>`;
    } finally {
      loader.style.display = "none";
    }
  });
});
