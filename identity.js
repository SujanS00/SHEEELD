function runIdentityScan() {
  let risk = "high"; // simulated
  let scoreImpact = 30;

  let result = {
    risk: risk,
    scoreImpact: scoreImpact
  };

  // SAVE RESULT
  localStorage.setItem("identityRisk", JSON.stringify(result));

  // DISPLAY RESULT
  document.getElementById("identityResult").innerText = 
    "Risk Level: " + risk.toUpperCase();
}

document.getElementById("scanBtn").addEventListener("click", runIdentityScan);