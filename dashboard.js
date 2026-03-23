function loadDashboard() {
  let identity = JSON.parse(localStorage.getItem("identityRisk"));
  let location = JSON.parse(localStorage.getItem("locationRisk"));
  let metadata = JSON.parse(localStorage.getItem("metadataRisk"));

  let score = 100;

  if (identity) score -= identity.scoreImpact;
  if (location) score -= location.scoreImpact;
  if (metadata) score -= metadata.scoreImpact;

  document.getElementById("score").innerText = score + "%";

  document.getElementById("summary").innerHTML = `
    <strong>Identity Risk:</strong> ${identity?.risk.toUpperCase() || "N/A"}<br>
    <strong>Location Risk:</strong> ${location?.risk.toUpperCase() || "N/A"}<br>
    <strong>Metadata Risk:</strong> ${metadata?.risk.toUpperCase() || "N/A"}
  `;
}

// Added the optional reset button logic you mentioned!
document.getElementById("resetBtn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "identity.html"; // send back to start
});

window.onload = loadDashboard;