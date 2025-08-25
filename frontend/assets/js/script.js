const fileInput = document.getElementById("file");
const btnPredict = document.getElementById("btnPredict");
const preview = document.getElementById("preview");

const API_BASE = "http://127.0.0.1:5000";

fileInput.addEventListener("change", () => {
  const f = fileInput.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = e => preview.innerHTML = `<img src="${e.target.result}" style="max-width:300px;border-radius:8px;" />`;
  reader.readAsDataURL(f);
});

btnPredict.addEventListener("click", async () => {
  const f = fileInput.files[0];
  if (!f) { alert("Please select an image"); return; }

  const fd = new FormData();
  fd.append("file", f);

  try {
    const res = await fetch(`${API_BASE}/api/predict`, {
  method: "POST",
  body: fd
});
const data = await res.json(); // <-- Error येतोय कारण response HTML आहे

    console.log(data);

    if (data.success) {
      localStorage.setItem("PREDICTION", JSON.stringify(data));
      window.location.href = "result.html";
    } else {
      alert("Prediction failed");
    }
  } catch(e) {
    console.error(e);
    alert("Error connecting to server");
  }
});
