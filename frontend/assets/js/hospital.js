// frontend/assets/js/hospital.js
// District-based hospital search and display
const HOSP_API = "http://localhost:5000/api/hospitals";

async function searchHospitals(district) {
  const qs = new URLSearchParams({ district });
  const res = await fetch(`${HOSP_API}?${qs.toString()}`);
  if (!res.ok) throw new Error("Hospital API error");
  return await res.json();
}

// Example usage on hospitals.html page (if exists):
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("btnSearchHosp");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const district = document.getElementById("inputDistrict").value.trim();
    const resultsEl = document.getElementById("hospitalResults");
    resultsEl.innerHTML = "<p>Searching...</p>";
    try {
      const list = await searchHospitals(district.toLowerCase());
      if (!list || list.length === 0) {
        resultsEl.innerHTML = "<p>No hospitals found.</p>";
        return;
      }
      resultsEl.innerHTML = list.map(h => `
        <div class="item">
          <h3>${h.name}</h3>
          <p>${h.address}</p>
          <p><b>District:</b> ${h.district} | <b>State:</b> ${h.state}</p>
          <p><b>Phone:</b> ${h.phone || "-"}</p>
          <a class="btn outline" target="_blank" href="${h.map}">Open Map</a>
        </div>
      `).join("");
    } catch (e) {
      resultsEl.innerHTML = "<p>Error fetching hospitals.</p>";
      console.error(e);
    }
  });
});